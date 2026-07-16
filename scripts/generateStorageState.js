const { chromium } = require('@playwright/test');
const path = require('path');

async function generateStorageState() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log('Please log in to your application in the opened browser window.');
  console.log('Once logged in, close the browser window to save the storage state.');

  // Navigate to your application's login page or a page that requires authentication
  // You might need to change this URL to your actual application URL
  await page.goto('YOUR_APPLICATION_LOGIN_URL_HERE'); 

  // Wait for the user to close the browser window after logging in
  await new Promise(resolve => browser.once('disconnected', resolve));

  const storagePath = path.resolve(__dirname, '../storageState.json');
  await page.context().storageState({ path: storagePath });
  console.log(`Storage state saved to ${storagePath}`);

  await browser.close();
}

generateStorageState();