const fs = require('fs')
const { defineConfig, devices } = require('playwright/test')

const chromePath = process.env.PLAYWRIGHT_CHROME_PATH || 'C:\\Users\\admin\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'
const launchOptions = fs.existsSync(chromePath) ? { executablePath: chromePath } : {}

module.exports = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    launchOptions,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `"${process.execPath}" node_modules/vite/bin/vite.js --port 4173 --strictPort`,
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
