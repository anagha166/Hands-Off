import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { recipeProxy } from './scripts/recipe-proxy.mjs'

export default defineConfig({
  plugins: [react(), recipeProxy()],
  optimizeDeps: {
    exclude: ['@mediapipe/tasks-vision'],
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
