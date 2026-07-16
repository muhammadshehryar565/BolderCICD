const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('Refresh authentication state', async ({ page, context }) => {
  // Increase timeout for manual login
  test.setTimeout(120000); 

  console.log('Opening login page...');
  await page.goto('https://bolder-dev.crm17.dynamics.com');

  console.log('Please sign in manually in the browser window.');
  console.log('The script will wait for you to reach the Dynamics 365 dashboard.');

  // Wait for the main app element that indicates a successful login
  // This is a common selector for Dynamics 365 main container
  await page.waitForSelector('#mainContent', { timeout: 120000 }).catch(() => {
    console.log('Timeout waiting for #mainContent. You might still be on the login page or MFA screen.');
  });

  // Additional wait to ensure all cookies and local storage are set
  await page.waitForTimeout(5000);

  const storagePath = path.join(__dirname, '../../tests/storageState.json');
  await context.storageState({ path: storagePath });
  
  console.log(`Authentication state saved successfully to: ${storagePath}`);
});
