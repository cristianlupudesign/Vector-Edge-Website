import type { APIRoute } from 'astro';
import { SITE } from '../config';

const sizes = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512];

export const GET: APIRoute = () => {
  const manifest = {
    id: '/',
    name: SITE.name,
    short_name: 'The Rank',
    description: SITE.description,
    lang: 'en-GB',
    dir: 'ltr',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    background_color: '#121417',
    theme_color: '#121417',
    categories: ['business', 'navigation', 'finance', 'news'],
    icons: [
      ...sizes.map((s) => ({ src: `/icons/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' })),
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
    shortcuts: [
      { name: 'This Week', url: '/this-week/', icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }] },
      { name: 'Earnings calculator', short_name: 'Calculator', url: '/tools/earnings-calculator/', icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }] },
      { name: 'Saved guides', short_name: 'Saved', url: '/saved/', icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }] },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
