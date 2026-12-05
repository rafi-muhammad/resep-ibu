import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Dev/preview meneruskan request API relatif ke backend Laravel lokal agar
// aplikasi langsung berjalan tanpa file .env tambahan.
const backendProxy = {
  '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
  '/sanctum': { target: 'http://127.0.0.1:8000', changeOrigin: true },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: backendProxy },
  preview: { proxy: backendProxy },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    // Unit/component test memakai fixture mock; runtime aplikasi memakai backend.
    env: { VITE_USE_MOCK: 'true' },
    setupFiles: './src/test/setup.ts',
    // Hanya test Vitest di src; folder e2e dijalankan oleh Playwright.
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    css: true,
    // Suite penuh memuat banyak route lazy. Membatasi worker dan menaikkan
    // timeout menjaga test tetap deterministik di mesin lambat maupun CI.
    maxWorkers: 4,
    testTimeout: 30_000,
    retry: 0,
  },
})
