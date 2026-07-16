const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const args = process.argv.slice(2);
  const url = args[0] || process.env.TARGET_URL || 'https://bolder-dev.crm17.dynamics.com';
  const userDataDirArg = args.find(a => a.startsWith('--user-data-dir='));
  const userDataDir = userDataDirArg
    ? userDataDirArg.split('=')[1]
    : path.resolve(process.cwd(), 'playwright-data');
  const storagePath = path.resolve(process.cwd(), 'tests', 'storageState.json');

  if (!fs.existsSync(path.dirname(storagePath))) fs.mkdirSync(path.dirname(storagePath), { recursive: true });

  console.log(`Launching Edge with userDataDir: ${userDataDir}`);
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'msedge',
    headless: false,
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();
  await page.goto(url);
  console.log('Page opened. Please log in manually in the opened Edge window.');
  console.log('When login is finished, press ENTER here to save auth state to tests/storageState.json');

  process.stdin.setEncoding('utf8');
  await new Promise((resolve) => process.stdin.once('data', resolve));

  await context.storageState({ path: storagePath });
  console.log(`Saved storage state to ${storagePath}`);
  await context.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
