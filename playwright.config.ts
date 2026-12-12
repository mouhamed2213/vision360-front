import { defineConfig, devices } from '@playwright/test';

const FRONT_PORT = Number.parseInt(process.env.E2E_FRONT_PORT ?? '5174', 10);
const FRONT_URL = process.env.E2E_BASE_URL ?? `http://localhost:${FRONT_PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: FRONT_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    locale: 'fr-FR',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${FRONT_PORT} --strictPort`,
    url: FRONT_URL,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ...(process.env.E2E_API_URL ? { VITE_API_URL: process.env.E2E_API_URL } : {}),
    },
  },
});
