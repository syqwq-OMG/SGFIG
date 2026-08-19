import {defineConfig} from '@playwright/test'

const serverCommand = process.env.E2E_PREVIEW ? 'npm run preview -- --host 127.0.0.1 --port 4173' : 'npm run dev -- --host 127.0.0.1 --port 4173'

export default defineConfig({
  testDir: './src/test/e2e',
  timeout: 10 * 60_000,
  use: {baseURL: 'http://127.0.0.1:4173', headless: true},
  webServer: {command: serverCommand, url: 'http://127.0.0.1:4173', reuseExistingServer: true},
  reporter: 'line',
})
