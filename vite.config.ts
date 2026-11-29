import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // three.js lives in its own lazy-loaded chunk
    chunkSizeWarningLimit: 1100, // three.js and the map are lazy chunks
  },
})
