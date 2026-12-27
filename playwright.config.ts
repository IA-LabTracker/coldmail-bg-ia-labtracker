import { defineConfig, devices } from "@playwright/test";
import { APP_ENV, APP_URL } from "./tests/e2e/env";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: APP_URL,
    timezoneId: "America/Sao_Paulo",
    actionTimeout: 10_000,
    // On your computer, the Chrome you already have. In CI, the one Playwright installs.
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Phones have their own version of every screen. See `components/ByDevice.tsx`.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${new URL(APP_URL).port}`,
    url: `${APP_URL}/terms`,
    env: APP_ENV,
    timeout: 240_000,
    reuseExistingServer: false,
  },
});
