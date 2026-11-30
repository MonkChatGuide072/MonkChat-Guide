/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      strategies: 'generateSW',
      manifest: {
        name: 'MonkChat Guide',
        short_name: 'MonkChat',
        description: 'คู่มือและสื่อการปฏิบัติสมาธิสำหรับผู้มาเยือนและทีมงาน Monk Chat',
        lang: 'th',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F7F7F4',
        theme_color: '#11223C',
        icons: [
          {
            src: '/pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,ico,png,svg,json}'],
        // Exclude large on-demand story illustrations (~65 MB) and social OG cards from eager SW precache
        // so first-visit hero banners on /visit are not network-starved during SW install.
        globIgnores: ['**/*.{mp3,wav,m4a,ogg,flac}', '**/audio/**', '**/images/nisit-stories/**', '**/images/og/**'],
        cleanupOutdatedCaches: true,
        importScripts: ['/app-release-refresh.js'],
        // Online document requests must reach the current release, not precached index.html.
        navigateFallback: null,
        runtimeCaching: [{
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'monkchat-pages-online-first-v1',
            fetchOptions: { cache: 'no-store' },
            cacheableResponse: { statuses: [200] },
            expiration: { maxEntries: 30, maxAgeSeconds: 7 * 24 * 60 * 60 },
          },
        }],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    exclude: ['**/node_modules/**', '**/dist/**', 'MonkChat-Guide-Anti-start-20261103/**'],
  },
})
