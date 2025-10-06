// playwright.config.js (CJS)

const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  retries: 3,
  timeout: 0,
  use: {
    browserName: 'chromium',
    channel: 'chrome', // forces Playwright to use installed Chrome
    headless: false,
    screenshot: "only-on-failure",
  },
  reporter: [["html", { open: "never" }]],
});
