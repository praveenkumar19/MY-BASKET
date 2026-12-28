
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
        strategies: 'generateSW',
        registerType: 'autoUpdate',
        injectRegister: null,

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
            'Smart mobile-first grocery shopping checklist with English and Thanglish search.',

          lang: 'en',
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
          globPatterns: [
            '**/*.{js,css,html,ico,woff,woff2,webmanifest}',
          ],

          cleanupOutdatedCaches: true,

          clientsClaim: true,
          skipWaiting: true,

          navigateFallback: '/index.html',

          // Prevent SPA fallback for actual files
          navigateFallbackDenylist: [
            /^\/api(?:\/|$)/,
            /^\/assets(?:\/|$)/,
            /^\/src\/assets(?:\/|$)/,
            /\/[^/?]+\.[^/]+$/,
          ],

          maximumFileSizeToCacheInBytes:
            5 * 1024 * 1024,

          runtimeCaching: [
            // Google Fonts stylesheets
            {
              urlPattern:
                /^https:\/\/fonts\.googleapis\.com\/.*/i,

              handler: 'StaleWhileRevalidate',

              options: {
                cacheName: 'google-fonts-cache',

                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },

                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },

            // Google Fonts files
            {
              urlPattern:
                /^https:\/\/fonts\.gstatic\.com\/.*/i,

              handler: 'CacheFirst',

              options: {
                cacheName: 'gstatic-fonts-cache',

                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },

                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },

            // Product images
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

        devOptions: {
          enabled: false,
        },
      }),

      // Preserve existing product image assets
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

    server: {
      hmr: process.env.DISABLE_HMR !== 'true',

      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {},
    },
  };
});
