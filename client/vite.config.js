import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwind()],
  // En desarrollo, las peticiones a /api se reenvían a la API de Express: así no hace falta CORS
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
