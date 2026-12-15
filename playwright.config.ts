import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
  },
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    viewport: { width: 960, height: 540 },
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  workers: 1,
  timeout: 90000,
  expect: { timeout: 15000 },
})
