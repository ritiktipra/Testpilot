import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const MODE = process.env.FORMGUARD_MODE === 'buggy' ? 'buggy' : 'fixed';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // the demo app keeps state in memory, so tests reset it first
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node app/server.js',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: !process.env.CI,
    env: { FORMGUARD_MODE: MODE, PORT: String(PORT) },
  },
  projects: [
    { name: 'api', testMatch: /tests\/(api|security)\/.*\.spec\.ts/ },
    { name: 'chromium', testMatch: /tests\/ui\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testMatch: /tests\/ui\/.*\.spec\.ts/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: /tests\/ui\/.*\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', testMatch: /tests\/ui\/.*\.spec\.ts/, use: { ...devices['Pixel 5'] } },
  ],
});
