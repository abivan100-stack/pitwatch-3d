import { defineConfig, devices } from '@playwright/test'

const CI = !!process.env.CI
const PORT = 4173
const URL = `http://127.0.0.1:${PORT}`

// Specs run against the production build, so a shader or chunk that only breaks after
// minification still fails the suite.
export default defineConfig({
  testDir: './e2e',
  // The 641 x 641 survey and its two aerial images take about 30 s to build in software WebGL, so
  // the readiness waits in the specs, and this budget, are set at 120 s (they were 60 s at 513 x 513).
  timeout: 120_000,
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 1 : 3, // software WebGL starves under more parallel browsers
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: URL,
    reuseExistingServer: !CI,
    timeout: 120_000,
  },
})
