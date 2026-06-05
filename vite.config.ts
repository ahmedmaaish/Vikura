import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// App is served from https://ahmedmaaish.github.io/Vikura/ in production,
// and from / in local dev so the preview tooling can reach it at the root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Vikura/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180.png', 'favicon-32.png'],
      manifest: {
        name: 'Vikura — Finance Tracker',
        short_name: 'Vikura',
        description: 'Track income & expenses across your companies.',
        id: '/Vikura/',
        start_url: '/Vikura/',
        scope: '/Vikura/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0F1620',
        background_color: '#0F1620',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/__/],
      },
      devOptions: { enabled: false },
    }),
  ],
}))
