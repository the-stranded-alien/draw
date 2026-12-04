import { defineConfig, devices } from "@playwright/test";

// Smoke tests run against the static export, the same files GitHub Pages serves.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4319", trace: "retain-on-failure", viewport: { width: 1440, height: 900 } },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: { command: "node scripts/serve-static.mjs 4319", url: "http://localhost:4319", reuseExistingServer: !process.env.CI },
});
