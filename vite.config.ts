import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Chemins relatifs : le site marche aussi dans un sous-dossier (GitHub Pages, Live Server…)
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Bibliothèques séparées : elles restent en cache quand seul le code du site change
        manualChunks: {
          react: ['react', 'react-dom', 'react/jsx-runtime'],
          motion: ['framer-motion'],
        },
      },
    },
  },
})
