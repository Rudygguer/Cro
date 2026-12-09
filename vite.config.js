import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: la página funciona en cualquier hosting (GitHub Pages, Netlify, Vercel…).
  base: './',
})
