const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  // Run tests one after another: the shared Dynamics/Power Apps environment
  // cannot handle multiple simultaneous sessions and fails under parallel load.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }]
  ],
  use: {
    baseURL: 'https://bolder-dev.crm17.dynamics.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Video recording needs the Playwright ffmpeg binary, which the sandboxed
    // browser cache does not always retain. Keep it off so runs never fail on a
    // missing ffmpeg; screenshots + traces still capture failures.
    video: 'off',
    actionTimeout: 30000,
    navigationTimeout: 30000,
    viewport: { width: 1920, height: 1080 },
  },
  
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'edge',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'msedge',
        storageState: 'tests/storageState.json',
      },
    },
    {
      name: 'edge-fullscreen',
      use: {
        channel: 'msedge',
        storageState: 'tests/storageState.json',
        viewport: null,
        launchOptions: {
          args: ['--start-maximized'],
        },
      },
    },
    // Portable project for CI: bundled Chromium (no Edge install needed) with a
    // fixed headless viewport. Cookies in storageState.json are browser-agnostic,
    // so the Edge-captured session works here too.
    {
      name: 'ci',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'tests/storageState.json',
        viewport: { width: 1920, height: 1080 },
      },
    },
  ],
});
