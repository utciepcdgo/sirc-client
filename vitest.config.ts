import { fileURLToPath, URL } from 'node:url'

import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '#': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    clearMocks: true,
    environment: 'node',
    env: {
      VITE_APP_URL: 'https://sirc.example.invalid',
      VITE_API_URL: 'https://api.example.invalid',
      VITE_APP_TITLE: 'SIRC',
      VITE_XSRF_COOKIE_NAME: 'SIRC-XSRF-TOKEN',
    },
    exclude: [...configDefaults.exclude, '**/.codex-build/**'],
  },
})
