import { defineConfig } from "@playwright/test";

const baseURL = new URL(process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000");
if (
  baseURL.protocol !== "http:" ||
  !["localhost", "127.0.0.1"].includes(baseURL.hostname)
)
  throw new Error("Browser tests require a local HTTP origin");

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: baseURL.origin },
  webServer: {
    command: `"${process.execPath}" node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${baseURL.port || "3000"}`,
    url: baseURL.origin,
    reuseExistingServer: !process.env.CI,
  },
});
