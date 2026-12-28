
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: '/',

    plugins: [
      react(),
      tailwindcss(),

      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',

        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],

        manifest: {
          id: '/',
          name: 'My Basket',
          short_name: 'My Basket',
          description:
            'Smart mobile-first fruits and vegetables shopping checklist with English and Thanglish search.',

          theme_color: '#171717',
          background_color: '#171717',

          display: 'standalone',
          orientation: 'portrait',

          start_url: '/',
          scope: '/',

          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },

        workbox: {
          // Precache essential application files only
          globPatterns: [
            '**/*.{js,css,html,ico,woff,woff2}',
          ],

          // Remove outdated precaches
          cleanupOutdatedCaches: true,

          // Activate updated service worker
          clientsClaim: true,
          skipWaiting: true,

          // SPA navigation fallback
          navigateFallback: '/index.html',

          maximumFileSizeToCacheInBytes:
            5 * 1024 * 1024,

          runtimeCaching: [
            // Cache Google Fonts stylesheets
            {
              urlPattern:
                /^https:\/\/fonts\.googleapis\.com\/.*/i,

              handler: 'CacheFirst',

              options: {
                cacheName: 'google-fonts-cache',

                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },

                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },

            // Cache Google Fonts files
            {
              urlPattern:
                /^https:\/\/fonts\.gstatic\.com\/.*/i,

              handler: 'CacheFirst',

              options: {
                cacheName: 'gstatic-fonts-cache',

                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },

                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },

            // Cache product images when requested
            {
              urlPattern: ({ request, sameOrigin }) =>
                sameOrigin &&
                request.destination === 'image',

              handler: 'StaleWhileRevalidate',

              options: {
                cacheName: 'my-basket-images-cache',

                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                  purgeOnQuotaError: true,
                },

                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
          ],
        },

        // Enable PWA only in production builds
        devOptions: {
          enabled: false,
        },
      }),

      // Preserve unbundled product image assets
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',

        closeBundle(error?: Error): void {
          if (error) {
            return;
          }

          const distDir = path.resolve(
            __dirname,
            'dist'
          );

          const srcAssets = path.resolve(
            __dirname,
            'src/assets'
          );

          const distAssets = path.resolve(
            distDir,
            'src/assets'
          );

          if (
            fs.existsSync(distDir) &&
            fs.existsSync(srcAssets)
          ) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    // Preserve React dependency optimization
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'lucide-react',
      ],
    },

    resolve: {
      dedupe: ['react', 'react-dom'],

      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    // Preserve AI Studio server configuration
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',

      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {},
    },
  };
});
