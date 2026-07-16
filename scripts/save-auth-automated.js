require('dotenv').config();
const path = require('path');
const { chromium } = require('playwright');
const { performLogin } = require('../tests/helpers/login');

(async () => {
  const url = process.argv[2] || process.env.TARGET_URL || 'https://bolder-dev.crm17.dynamics.com/';
  const userDataDirArg = process.argv.find(a => a.startsWith('--user-data-dir='));
  const userDataDir = userDataDirArg ? userDataDirArg.split('=')[1] : path.resolve(process.cwd(), 'playwright-data');
  const storagePath = path.resolve(process.cwd(), 'tests', 'storageState.json');

  console.log(`Launching Edge persistent context at: ${userDataDir}`);
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'msedge',
    headless: false,
    viewport: { width: 1280, height: 800 }
  });

  const page = await context.newPage();
  await page.goto(url);

  const email = process.env.DYN_EMAIL;
  const password = process.env.DYN_PASSWORD;

  if (!email || !password) {
    console.error('Please set DYN_EMAIL and DYN_PASSWORD in your environment or .env file');
    console.error('Falling back to manual save: log in in the opened browser and then press ENTER here.');
    process.stdin.setEncoding('utf8');
    await new Promise((resolve) => process.stdin.once('data', resolve));
    await context.storageState({ path: storagePath });
    console.log(`Saved storage state to ${storagePath}`);
    await context.close();
    process.exit(0);
  }

  try {
    await performLogin(page, { email, password, waitForMfa: true });
    await context.storageState({ path: storagePath });
    console.log(`Saved storage state to ${storagePath}`);
  } catch (e) {
    console.error('Automated login failed:', e);
  } finally {
    await context.close();
    process.exit(0);
  }
})();
