import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
    },
  ],
  globalSetup: "./e2e/global-setup.ts",
  globalTeardown: "./e2e/global-teardown.ts",
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "pnpm build && pnpm start",
        url: `${baseURL}/api/health`,
        reuseExistingServer: process.env.PLAYWRIGHT_REUSE_SERVER === "true",
        timeout: 120_000,
        env: {
          ...process.env,
          NODE_ENV: "production",
          DEV_LOG_OTP: "false",
          DATABASE_URL:
            process.env.DATABASE_URL ??
            "postgresql://postgres:postgres@localhost:5432/bubuild",
          AUTH_SECRET: "e2e-test-secret-not-for-production",
          E2E_TEST_MODE: "true",
          NEXT_PUBLIC_APP_URL: baseURL,
          ALLOWED_EMAIL_DOMAIN: "bu.ac.th",
          STORAGE_DRIVER: "disk",
        },
      },
});
