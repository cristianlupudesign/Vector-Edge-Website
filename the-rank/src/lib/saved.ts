import { readJSON, writeJSON } from './storage';

export interface SavedGuide {
  slug: string;
  title: string;
  category: string;
  url: string;
  savedAt: number;
}

const KEY = 'rank-saved-guides';
export const SAVED_EVENT = 'rank:saved-changed';

export const getSaved = (): SavedGuide[] => readJSON<SavedGuide[]>(KEY, []);

export const isSaved = (slug: string) => getSaved().some((g) => g.slug === slug);

function notify() {
  window.dispatchEvent(new CustomEvent(SAVED_EVENT));
}

/** Ask the service worker to keep a copy for offline reading. */
function cacheForOffline(url: string, keep: boolean) {
  navigator.serviceWorker?.controller?.postMessage({ type: keep ? 'save-page' : 'unsave-page', url });
}

export function toggleSaved(guide: Omit<SavedGuide, 'savedAt'>): boolean {
  const list = getSaved();
  const i = list.findIndex((g) => g.slug === guide.slug);
  if (i >= 0) {
    list.splice(i, 1);
    writeJSON(KEY, list);
    cacheForOffline(guide.url, false);
    notify();
    return false;
  }
  list.unshift({ ...guide, savedAt: Date.now() });
  writeJSON(KEY, list);
  cacheForOffline(guide.url, true);
  notify();
  return true;
}

export function removeSaved(slug: string) {
  const list = getSaved();
  const g = list.find((x) => x.slug === slug);
  writeJSON(
    KEY,
    list.filter((x) => x.slug !== slug),
  );
  if (g) cacheForOffline(g.url, false);
  notify();
}
