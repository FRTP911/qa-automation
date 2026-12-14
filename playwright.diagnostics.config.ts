import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './diagnostics',
  testMatch: '**/*.spec.ts',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  retries: 0,
  outputDir: 'test-results-diagnostics',
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report-diagnostics' }],
    ['list'],
  ],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
