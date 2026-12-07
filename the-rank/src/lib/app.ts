import { readString, writeString } from './storage';
import { getSaved, SAVED_EVENT } from './saved';

function initTheme() {
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      writeString('rank-theme', next);
      document
        .querySelectorAll('meta[name="theme-color"]')
        .forEach((m) => m.setAttribute('content', next === 'light' ? '#f5f3ee' : '#121417'));
    });
  });
  if (readString('rank-theme')) {
    const t = document.documentElement.dataset.theme;
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute('content', t === 'light' ? '#f5f3ee' : '#121417'));
  }
}

function updateSavedCount() {
  const n = getSaved().length;
  document.querySelectorAll<HTMLElement>('[data-saved-count]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
}

function initServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.hostname === 'localhost' && location.port === '4321') return; // skip in `astro dev`
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      /* offline support is a bonus, never a blocker */
    });
  });
}

/** Capture the browser's install prompt so our own button can trigger it. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
declare global {
  interface Window {
    __rankInstall?: BeforeInstallPromptEvent | null;
  }
}

function initInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__rankInstall = e as BeforeInstallPromptEvent;
    document.dispatchEvent(new CustomEvent('rank:installable'));
  });
  window.addEventListener('appinstalled', () => {
    window.__rankInstall = null;
    writeString('rank-installed', '1');
    document.dispatchEvent(new CustomEvent('rank:installed'));
  });
}

export function initApp() {
  initTheme();
  updateSavedCount();
  window.addEventListener(SAVED_EVENT, updateSavedCount);
  window.addEventListener('storage', updateSavedCount);
  initServiceWorker();
  initInstall();
}
