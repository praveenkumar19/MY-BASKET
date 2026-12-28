
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import './index.css';

const RELOAD_GUARD_KEY = 'my_basket_sw_reload_ts';
const RELOAD_COOLDOWN_MS = 60_000;
const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;

let swInitialized = false;
let lastUpdateCheck = 0;
let isReloading = false;

// Prevent repeated automatic reloads
function safeReloadOnce(): void {
  if (isReloading) return;

  try {
    const now = Date.now();

    const last = Number(
      sessionStorage.getItem(RELOAD_GUARD_KEY) || '0'
    );

    if (now - last < RELOAD_COOLDOWN_MS) {
      console.warn('Repeated reload prevented.');
      return;
    }

    sessionStorage.setItem(
      RELOAD_GUARD_KEY,
      String(now)
    );

    isReloading = true;

    window.location.reload();
  } catch (error) {
    console.warn('Automatic reload skipped:', error);
  }
}

// Recover outdated Vite assets after deployment
window.addEventListener('vite:preloadError', (event) => {
  console.error('Vite preload error:', event);

  event.preventDefault();

  safeReloadOnce();
});

// Log unexpected runtime errors
window.addEventListener('error', (event) => {
  console.error('My Basket runtime error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Initialize Service Worker after app startup
function initServiceWorker(): void {
  if (
    swInitialized ||
    !import.meta.env.PROD ||
    !window.isSecureContext ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }

  swInitialized = true;

  try {
    registerSW({
      immediate: true,

      onNeedReload() {
        // Avoid automatic reload during app launch
        console.info(
          'My Basket update available. Restart the app to load the update.'
        );
      },

      onOfflineReady() {
        console.info('My Basket is ready for offline use.');
      },

      onRegisteredSW(swUrl, registration) {
        console.info('Service Worker registered:', swUrl);

        if (!registration) return;

        lastUpdateCheck = Date.now();

        document.addEventListener(
          'visibilitychange',
          () => {
            if (
              document.visibilityState !== 'visible' ||
              !navigator.onLine
            ) {
              return;
            }

            const now = Date.now();

            if (
              now - lastUpdateCheck <
              UPDATE_CHECK_INTERVAL_MS
            ) {
              return;
            }

            lastUpdateCheck = now;

            registration.update().catch((error) => {
              console.warn('PWA update check failed:', error);
            });
          }
        );
      },

      onRegisterError(error) {
        console.error(
          'Service Worker registration failed:',
          error
        );
      },
    });
  } catch (error) {
    console.error('Service Worker unavailable:', error);
  }
}

// Render React application first
const rootEl = document.getElementById('root');

if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );

  // Initialize PWA after the initial render is scheduled
  window.setTimeout(initServiceWorker, 1000);
} else {
  console.error('My Basket root element not found.');
}
