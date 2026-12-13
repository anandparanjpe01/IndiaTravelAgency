import { defineConfig } from "@playwright/test";

/** `npm run test:unit`: only the fast lib/ checks, no browser or server. */
export default defineConfig({
  testDir: "tests/unit",
  reporter: "list",
});
