const path = require('path');

const defaultStoragePath = path.resolve(__dirname, '../storageState.json');

async function handlePopups(page) {
  const welcomeDialog = page.getByRole('dialog', { name: /Welcome to BASE/i });
  if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
    const dontShowAgain = welcomeDialog.getByRole('checkbox', { name: /Don't show again/i }).first();
    if (await dontShowAgain.isVisible({ timeout: 500 }).catch(() => false)) {
      await dontShowAgain.check({ force: true }).catch(() => null);
    }
    await welcomeDialog.locator('button[id^="defaultDialogChromeCloseIconButton"]').first()
      .click({ force: true }).catch(() => null);
    await page.waitForTimeout(500);
  }

  const selectors = [
    'button[data-id="dialogCloseIconButton"]',
    'button[id^="defaultDialogChromeCloseIconButton"]',
    'button[id="defaultDialogChromeCloseIconButton-1"]',
    'button[aria-label="Close dialog"]',
    'button[title="Close"]',
    'button[data-id="ignore_and_save_button"]',
    'button:has-text("OK")',
    'button:has-text("Discard changes")',
    'button[aria-label="Close"]'
  ];

  for (let i = 0; i < 3; i++) {
    for (const selector of selectors) {
      try {
        const locators = await page.locator(selector).all();
        for (const loc of locators) {
          if (await loc.isVisible()) {
            await loc.click({ force: true }).catch(() => null);
            await page.waitForTimeout(500);
          }
        }
      } catch {}
    }
  }
}

async function persistStorageState(context, storagePath = defaultStoragePath) {
  await context.storageState({ path: storagePath });
}

function isLoginUrl(url) {
  return /login\.microsoftonline\.com|signin|login/i.test(url);
}

async function ensureLoggedIn(page, { storagePath = defaultStoragePath } = {}) {
  const url = page.url();

  if (isLoginUrl(url)) {
    const candidates = [
      'div[role="listitem"]',
      '#idSIButton9',
      'button:has-text("Sign in")',
      'input[type="submit"][value="Sign in"]',
      '[role="button"]:has-text("Sign in")',
      'text=Use another account',
    ];

    for (const selector of candidates) {
      const loc = page.locator(selector).first();
      if (await loc.isVisible({ timeout: 2000 }).catch(() => false)) {
        await loc.click({ force: true }).catch(() => null);
        await page.waitForTimeout(1000);
      }
    }

    // "Stay signed in?" (KMSI): tick "Don't show again" and click Yes so Azure AD
    // issues a long-lived persistent cookie instead of a short session cookie.
    const kmsiHeading = page.getByText(/Stay signed in\?/i).first();
    if (await kmsiHeading.isVisible({ timeout: 2000 }).catch(() => false)) {
      const kmsiDontShow = page.locator('#KmsiCheckboxField');
      if (await kmsiDontShow.isVisible({ timeout: 500 }).catch(() => false)) {
        await kmsiDontShow.check({ force: true }).catch(() => null);
      }
    }

    const staySignedIn = page
      .locator('#idSIButton9, input[type="submit"][value="Yes"], button:has-text("Yes")')
      .first();
    if (await staySignedIn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await staySignedIn.click({ force: true }).catch(() => null);
      await page.waitForTimeout(1000);
    }
  }

  const signInAgainDialog = page.getByRole('dialog', { name: /Please sign in again/i });
  if (await signInAgainDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
    const dontShowAgain = signInAgainDialog.getByRole('checkbox', { name: /Don't show again/i }).first();
    const signInButton = signInAgainDialog.getByRole('button', { name: /Sign In/i }).first();
    if (await dontShowAgain.isVisible({ timeout: 500 }).catch(() => false)) {
      await dontShowAgain.check({ force: true }).catch(() => null);
    }
    await signInButton.click({ force: true }).catch(() => null);
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => null);
  }

  await handlePopups(page);

  // If we are no longer on a login URL, assume successful login and persist state
  if (!isLoginUrl(page.url())) {
    await persistStorageState(page.context(), storagePath).catch(() => null);
  }
}

module.exports = { ensureLoggedIn, handlePopups, persistStorageState };

