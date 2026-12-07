/* The Rank — service worker.
 * Offline: the calculator, This Week and the last 20 guides opened (plus any guide you save).
 * __BUILD_ID__ and __PRECACHE__ are filled in by scripts/sw-manifest.mjs after `astro build`.
 */
const BUILD_ID = '__BUILD_ID__';
const PRECACHE_URLS = __PRECACHE__;

const CORE = `rank-core-${BUILD_ID}`;
const ASSETS = 'rank-assets-v1';
const PAGES = 'rank-pages-v1';
const GUIDES = 'rank-guides-v1';
const SAVED = 'rank-saved-v1';
const GUIDE_LIMIT = 20;
const PAGE_LIMIT = 30;
const OFFLINE_URL = '/offline/';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CORE)
      .then((c) => c.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([CORE, ASSETS, PAGES, GUIDES, SAVED]);
      for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

const isGuide = (url) => /^\/guides\/[^/]+\/$/.test(url.pathname) && url.pathname !== '/guides/rss.xml';

/** Put a page in its cache, moving it to the "most recent" end for LRU trimming. */
async function remember(request, response, url) {
  const name = isGuide(url) ? GUIDES : PAGES;
  const cache = await caches.open(name);
  await cache.delete(request, { ignoreSearch: true });
  await cache.put(url.pathname, response);
  await trim(name, name === GUIDES ? GUIDE_LIMIT : PAGE_LIMIT);
}

async function fromAnyCache(path) {
  for (const name of [SAVED, CORE, GUIDES, PAGES]) {
    const hit = await (await caches.open(name)).match(path, { ignoreSearch: true });
    if (hit) return hit;
  }
  return undefined;
}

async function handleNavigation(event) {
  const url = new URL(event.request.url);
  try {
    const preload = await event.preloadResponse;
    const network =
      preload ||
      (await Promise.race([
        fetch(event.request),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
      ]));
    if (network && network.ok && network.type === 'basic') {
      event.waitUntil(remember(event.request, network.clone(), url));
    }
    return network;
  } catch {
    const cached = await fromAnyCache(url.pathname);
    if (cached) return cached;
    return (await caches.match(OFFLINE_URL)) || new Response('Offline', { status: 503 });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  const net = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/go/')) return; // affiliate redirects: always live

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(event));
    return;
  }
  if (url.pathname.startsWith('/_astro/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (/\.(png|svg|ico|webp|jpg|jpeg|woff2?|webmanifest)$/.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(staleWhileRevalidate(request));
  }
});

/* Saved guides: kept for offline reading until unsaved. */
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (!data.url) return;
  const path = new URL(data.url, self.location.origin).pathname;
  if (data.type === 'save-page') {
    event.waitUntil(
      caches.open(SAVED).then(async (c) => {
        try {
          const res = await fetch(path, { credentials: 'same-origin' });
          if (res.ok) await c.put(path, res);
        } catch {
          const existing = await fromAnyCache(path);
          if (existing) await c.put(path, existing);
        }
      }),
    );
  }
  if (data.type === 'unsave-page') {
    event.waitUntil(caches.open(SAVED).then((c) => c.delete(path)));
  }
});
