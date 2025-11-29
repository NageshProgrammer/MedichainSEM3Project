import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 8080,   // dev server runs on http://localhost:8080
  },
  preview: {
    port: 8080,   // production preview also runs on 8080
  },
})
