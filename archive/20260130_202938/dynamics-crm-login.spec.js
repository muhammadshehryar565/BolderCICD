





// login.spec.js
const { test, expect } = require('@playwright/test');
const { performLogin } = require('./helpers/login');

test.use({
  browserName: 'chromium',
  channel: 'msedge',
});

test.describe('Dynamics CRM Login Tests', () => {
  test.beforeEach(async ({ page }) => {
    console.log('Navigating to Dynamics CRM login page...');
    await page.goto('https://bolder-dev.crm17.dynamics.com/');
    await page.waitForLoadState('networkidle');
  });

  test('should successfully log in to Dynamics CRM', async ({ page }) => {
    test.setTimeout(400000);
    const email = process.env.DYN_EMAIL || 'admin_nn_ra@amcin365.com';
    const password = process.env.DYN_PASSWORD || 'Hoh12345$$';

    try {
      await performLogin(page, { email, password, waitForMfa: true });

      const currentUrl = page.url();
      const title = await page.title();
      console.log(`🌐 After login -> URL: ${currentUrl}`);
      console.log(`📄 Page title: ${title}`);

      await page.waitForTimeout(15000);
      expect(currentUrl).toContain('dynamics.com');
      console.log('🎉 Login test completed successfully.');
    } catch (error) {
      console.error('❌ Login attempt failed:', error);
      await page.screenshot({ path: 'screenshots/login-failure.png', fullPage: true });
      throw error;
    }
  });
});



