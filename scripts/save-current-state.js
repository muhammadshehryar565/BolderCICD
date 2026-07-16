const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const userDataDir = path.resolve(process.cwd(), 'playwright-data');
  const storagePath = path.resolve(process.cwd(), 'tests', 'storageState.json');

  if (!fs.existsSync(userDataDir)) {
    console.error(`User data dir not found: ${userDataDir}`);
    process.exit(1);
  }

  console.log(`Launching Edge persistent context at: ${userDataDir}`);
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'msedge',
    headless: false,
  });

  // Use an existing page or create one
  const page = context.pages()[0] || await context.newPage();
  try {
    await page.waitForLoadState('load', { timeout: 10000 }).catch(() => null);
  } catch {}

  await context.storageState({ path: storagePath });
  console.log(`Saved storage state to ${storagePath}`);
  console.log('Waiting up to 15 seconds before closing the browser (press ENTER to close immediately)...');
  // Wait for either Enter keypress or 15 seconds, whichever comes first
  const stdinPromise = new Promise((resolve) => {
    try {
      process.stdin.setEncoding('utf8');
      process.stdin.resume();
      process.stdin.once('data', () => resolve('enter'));
    } catch (e) {
      resolve('stdin-failed');
    }
  });
  const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve('timeout'), 15000));
  const result = await Promise.race([stdinPromise, timeoutPromise]);
  if (result === 'enter') console.log('ENTER received — closing now');
  else console.log('Timeout reached — closing now');
  try { await context.close(); } catch (e) { /* ignore close errors */ }
})();
