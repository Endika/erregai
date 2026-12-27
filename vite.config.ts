import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

// Surfaced in the UI (Settings → About). release-please bumps package.json, so
// this stays in sync with the released version without a second source of truth.
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as {
  version: string
}

export default defineConfig({
  base: '/erregai/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.d.ts'],
      reporter: ['text'],
      thresholds: {
        autoUpdate: (value: number) => Math.floor(value),
        lines: 96,
        branches: 91,
        functions: 93,
        statements: 96,
      },
    },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Erregai',
        short_name: 'Erregai',
        // The splash and status bar match the light shell (--color-bg and the
        // raised header) so launching doesn't flash teal before the app paints.
        theme_color: '#f7f7f8',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/erregai/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // IndexedDB (src/adapters/cache.ts) is the primary data store; these
        // rules are the offline fallback for the service-worker cache only.
        runtimeCaching: [
          {
            // Official Ministerio province-prices API: prefer a fresh network
            // response, but fall back to the last cached one when offline.
            urlPattern: /^https:\/\/energia\.serviciosmin\.gob\.es\/.*/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'erregai-api-cache',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // OSM map tiles: static imagery, safe to serve from cache first.
            urlPattern: /^https:\/\/[a-z]\.tile\.openstreetmap\.org\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'erregai-tile-cache',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
