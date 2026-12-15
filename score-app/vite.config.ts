/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { contentSecurityPolicy } from './plugins/csp'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')

  return {
    plugins: [
      react(),
      contentSecurityPolicy(),
      // Application installable et utilisable hors ligne.
      VitePWA({
        // La nouvelle version attend un clic : pas de rechargement en pleine saisie.
        registerType: 'prompt',
        includeAssets: ['logo/icon-180.png', 'logo/icon-192.png'],
        // Les grandes icônes sont gardées par le téléphone à l'installation.
        includeManifestIcons: false,
        manifest: {
          name: 'Score App',
          short_name: 'Score App',
          description: 'Compteur de points pour les jeux de société.',
          lang: 'fr',
          display: 'standalone',
          theme_color: '#0d0d1a',
          background_color: '#0d0d1a',
          icons: [
            { src: 'logo/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'logo/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'logo/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html}'],
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    // Chemin sous lequel le site est servi.
    base: env.VITE_BASE || '/ScoreApp/',
    test: {
      environment: 'node',
      include: ['{src,plugins}/**/*.test.ts'],
    },
  }
})
