/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // The backend's default port; lets the app call /api without CORS in development
    proxy: { '/api': 'http://localhost:8000' },
  },
  build: {
    outDir: 'build',
    // scripts/check-size.mjs reads this to find the chunks /login loads
    manifest: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
})
