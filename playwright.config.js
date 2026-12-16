const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: { command: 'node e2e/server.js', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'safari', use: devices['Desktop Safari'] },
  ],
});
