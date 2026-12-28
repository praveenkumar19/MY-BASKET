import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';

const RELOAD_GUARD_KEY = 'my_basket_sw_reload_ts';
const RELOAD_COOLDOWN_MS = 15_000;
const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;

let swInitialized = false;
let lastUpdateCheck = 0;

function safeReloadOnce(): void {
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
    if (now - last < RELOAD_COOLDOWN_MS) {
      return;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
  } catch {
    // sessionStorage unavailable (e.g. restricted WebView); avoid blind reload loop
    return;
  }
  window.location.reload();
}

// Recover cleanly if a cached index.html references an outdated hashed chunk after a Vercel deploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  safeReloadOnce();
});

function initServiceWorker(): void {
  if (swInitialized || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  swInitialized = true;

  try {
    registerSW({
      immediate: true,
      onNeedReload: safeReloadOnce,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        lastUpdateCheck = Date.now();

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return;
          const now = Date.now();
          if (now - lastUpdateCheck < UPDATE_CHECK_INTERVAL_MS) return;
          lastUpdateCheck = now;
          registration.update().catch(() => {
            // ignore offline update check failures
          });
        });
      },
      onRegisterError(error) {
        console.warn('Service worker registration skipped:', error);
      },
    });
  } catch (error) {
    console.warn('Service worker unavailable:', error);
  }
}

initServiceWorker();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
