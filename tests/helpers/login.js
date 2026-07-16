async function performLogin(page, { email, password, waitForMfa = true } = {}) {
  // Use same selectors & flow as existing test; caller should navigate to base URL first.
  await page.waitForTimeout(4000);

  const emailSelectors = [
    'input[type="email"]',
    'input[name="loginfmt"]',
    'input[id*="email"]',
    'input[placeholder*="email"]',
    'input[type="text"]'
  ];

  let emailField = null;
  for (const selector of emailSelectors) {
    try {
      const field = page.locator(selector).first();
      await field.waitFor({ timeout: 2000 });
      if (await field.isVisible()) {
        emailField = field;
        break;
      }
    } catch {}
  }

  if (emailField && email) {
    await emailField.fill(email);
    await page.keyboard.press('Enter');
  }

  await page.waitForTimeout(3000);

  const passwordSelectors = [
    'input[type="password"]',
    'input[name="passwd"]',
    'input[id*="password"]'
  ];

  let passwordField = null;
  for (const selector of passwordSelectors) {
    try {
      const field = page.locator(selector).first();
      await field.waitFor({ timeout: 2000 });
      if (await field.isVisible()) {
        passwordField = field;
        break;
      }
    } catch {}
  }

  if (passwordField && password) {
    await passwordField.fill(password);
  }

  // Click sign-in
  const signInButton = page.locator('#idSIButton9');
  try {
    await signInButton.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(() => {
      const btn = document.querySelector('#idSIButton9');
      return btn && !btn.disabled;
    }, { timeout: 15000 });
    await signInButton.scrollIntoViewIfNeeded();
    await signInButton.click({ force: true });

    const mfaPrompt = page.locator('div[data-bind="text: display"]', { hasText: 'Approve a request on my Microsoft Authenticator app' });
    try {
      await mfaPrompt.waitFor({ state: 'visible', timeout: 15000 });
      await mfaPrompt.click({ force: true });
    } catch (e) {
      // ignore
    }

    if (waitForMfa) {
      // Wait (up to 10 min) for MFA approval. The "Stay signed in?" (KMSI)
      // page appears afterwards and reuses the #idSIButton9 button.
      await page.locator('#idSIButton9')
        .waitFor({ state: 'visible', timeout: 600000 })
        .catch(() => null);
    }
  } catch (clickError) {
    await page.evaluate(() => {
      const btn = document.querySelector('#idSIButton9');
      if (btn) btn.click();
    });
  }

  // Accept "Stay signed in?" (KMSI) so Azure AD issues a long-lived persistent
  // cookie. Without this you only get a session cookie that expires almost
  // immediately, forcing a manual re-login on every test run.
  await acceptStaySignedIn(page);

  // Wait a bit for navigation
  await Promise.race([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 20000 }).catch(() => null),
    page.waitForTimeout(8000)
  ]);
  await page.waitForTimeout(15000);
}

async function acceptStaySignedIn(page) {
  const kmsiHeading = page.getByText(/Stay signed in\?/i).first();
  if (!(await kmsiHeading.isVisible({ timeout: 8000 }).catch(() => false))) return;

  // Tick "Don't show this again" so the prompt stops reappearing.
  const dontShowAgain = page.locator('#KmsiCheckboxField');
  if (await dontShowAgain.isVisible({ timeout: 1000 }).catch(() => false)) {
    await dontShowAgain.check({ force: true }).catch(() => null);
  }

  const yesButton = page.locator('#idSIButton9').first();
  if (await yesButton.isVisible({ timeout: 2000 }).catch(() => false)) {
    await yesButton.click({ force: true }).catch(() => null);
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => null);
  }
}

module.exports = { performLogin };
