require('dotenv').config();
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { performLogin } = require('../tests/helpers/login');

(async () => {
  const url = process.env.TARGET_URL || 'https://bolder-dev.crm17.dynamics.com/';
  const storagePath = path.resolve(process.cwd(), 'tests', 'storageState.json');

  const userDataDir = path.resolve(process.cwd(), 'playwright-data', 'refresh');
  if (!fs.existsSync(path.dirname(storagePath))) fs.mkdirSync(path.dirname(storagePath), { recursive: true });

  console.log(`Launching Edge persistent context at: ${userDataDir}`);
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'msedge',
    headless: false,
    viewport: { width: 1280, height: 800 }
  });

  const page = await context.newPage();
  try {
    // If we have an existing storageState, apply by opening the site and letting cookies be used from the profile.
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // Detect whether we got redirected to a login page
    const current = page.url();
    console.log('Opened URL, current:', current);

    const needsLogin = /login.microsoftonline.com|signin|login/.test(current);

    if (needsLogin) {
      const email = process.env.DYN_EMAIL || process.env.AUTH_EMAIL;
      const password = process.env.DYN_PASSWORD || process.env.AUTH_PASSWORD;
      if (!email || !password) {
        console.log('Login required but no credentials provided. Please set DYN_EMAIL/DYN_PASSWORD or AUTH_EMAIL/AUTH_PASSWORD.');
      } else {
        console.log('Performing automated login to refresh session...');
        await performLogin(page, { email, password, waitForMfa: false });
      }
    } else {
      console.log('Session appears active; refreshing by navigating to base URL');
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    }

    // Save storage state after possible login/refresh
    await context.storageState({ path: storagePath });
    console.log(`Saved refreshed storage state to ${storagePath}`);
  } catch (e) {
    console.error('Error while refreshing storage state:', e);
  } finally {
    await context.close();
    process.exit(0);
  }
})();
