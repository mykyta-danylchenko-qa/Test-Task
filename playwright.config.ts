import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { env } from './utils/env';
import { adminStorageState, allureResultsDir } from './utils/paths';

const chromium = { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } };

export default defineConfig({
  testDir: './tests',
  globalSetup: './global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }], ['allure-playwright', { resultsDir: allureResultsDir }]],
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: chromium,
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: { ...chromium, storageState: adminStorageState },
    },
  ],
});
