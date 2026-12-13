import { defineConfig, devices } from "@playwright/test";

/**
 * `npm test` runs both projects:
 * - unit: plain TypeScript checks of lib/ (no browser, no server)
 * - e2e: a browser smoke test against a production build with NO API key,
 *   so it never calls Gemini and needs no secrets.
 */
const PORT = 3150;

export default defineConfig({
  testDir: "tests",
  reporter: "list",
  use: { trace: "off" },
  projects: [
    { name: "unit", testDir: "tests/unit" },
    {
      name: "e2e",
      testDir: "tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: `http://localhost:${PORT}`,
        // Use a preinstalled Chromium when one is provided (e.g. in CI images).
        launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
      },
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/germany`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: { GOOGLE_GENERATIVE_AI_API_KEY: "" },
  },
});
