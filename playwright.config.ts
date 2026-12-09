import { defineConfig, devices } from '@playwright/test';

import { env } from './src/config/env';
import type { ScreenplayOptions } from './src/fixtures/test';

const SIGNED_IN_SPECS = '**/signed-in/**';

export default defineConfig<ScreenplayOptions>({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: env.isCi,

  // The suite runs against a live site: keep the load low.
  workers: env.isCi ? 2 : 3,
  retries: 1,

  timeout: 45_000,
  expect: { timeout: 7_500 },

  reporter: env.isCi
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseUrl,
    locale: 'en-US',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      testIgnore: SIGNED_IN_SPECS,
      grepInvert: /@mobile-only/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Runs the scenarios tagged @mobile or @mobile-only on a phone-sized Chromium.
      name: 'mobile',
      testIgnore: SIGNED_IN_SPECS,
      grep: /@mobile/,
      use: { ...devices['Pixel 7'] },
    },
    {
      // Signs in once and saves the session. Skips itself without credentials.
      name: 'setup',
      testMatch: '**/signed-in/*.setup.ts',
      use: { ...devices['Desktop Chrome'], readOnlyGuard: false },
    },
    {
      name: 'chromium-signed-in',
      testMatch: '**/signed-in/*.spec.ts',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: env.authStorageState,
        readOnlyGuard: false,
      },
    },
  ],
});
