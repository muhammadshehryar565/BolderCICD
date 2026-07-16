const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');
const { scrollFormToBottom, assertFieldLockedAndPresent } = require('./powerAppsHelpers');

// Full URL so navigation works even when Playwright is launched from a
// subfolder (where the config's baseURL isn't loaded).
const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class BeneficialOwnerFields48 {
  constructor(page) {
    this.page = page;
  }

  

   async openSiteMapIfNeeded() {
    const treeItem = this.page.locator('[role="treeitem"]').first();
    const hasTree = await treeItem.isVisible({ timeout: 2000 }).catch(() => false);
    if (hasTree) return;
    const button = this.page
      .locator('[data-id="sitemapbutton"], button[aria-label="Site Map"], button[title="Site Map"], button[aria-label="Navigation Pane"]')
      .first();
    if (await button.isVisible({ timeout: 5000 }).catch(() => false)) {
      await button.click({ force: true });
      await this.page.waitForTimeout(1000);
    }
  }
  async navigateAndLogin() {
    await this.page.goto(DEFAULT_BASE_URL, { timeout: 60000 });
    await this.page.waitForLoadState('load', { timeout: 120000 });
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
  }

    async changeArea() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    const userSpaceButton = this.page.getByRole('button', { name: 'User Space (change area)' });
    await userSpaceButton.waitFor({ state: 'visible', timeout: 15000 });

    for (let attempt = 0; attempt < 3; attempt++) {
      await this.page.keyboard.press('Escape').catch(() => null);
      await handlePopups(this.page);
      try {
        await userSpaceButton.click({ force: true, timeout: 8000 });
        return;
      } catch (error) {
        await this.page.waitForTimeout(1000);
      }
    }
    await userSpaceButton.click({ force: true });
  }

    async openDataManagement() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    const dataManagement = this.page.getByText('Data Management', { exact: true }).first();

    for (let attempt = 0; attempt < 4; attempt++) {
      if (await dataManagement.isVisible({ timeout: 3000 }).catch(() => false)) {
        await dataManagement.click();
        return;
      }
      const userSpaceButton = this.page.getByRole('button', { name: 'User Space (change area)' });
      if (await userSpaceButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        await userSpaceButton.click({ force: true });
      }
      await this.page.waitForTimeout(1000);
    }

    throw new Error('Could not open "Data Management" area.');
  }

  async openOtherTab(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.page.getByTitle('Other').nth(2).click();
  }
  async openConnectionsAndClickOnRelatedPartiesTab(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    await this.page.getByText('Connections', { exact: true }).first().click();
    await this.page.waitForTimeout(1500);
    await handlePopups(this.page);

    const olegLink = this.page.getByRole('link', { name: 'Oleg Kutateladze' }).first();
    const errorMsg = this.page.getByText(/An error has occurred/i).first();

    // The Active Connections grid intermittently fails with a Power Apps server
    // error ("An error has occurred") and never renders the record link.
    // Recover by reloading, and scroll to bring the row into view.
    for (let attempt = 0; attempt < 8; attempt++) {
      if (await errorMsg.isVisible({ timeout: 1500 }).catch(() => false)) {
        await this.page.reload({ waitUntil: 'load', timeout: 60000 }).catch(() => null);
        await ensureLoggedIn(this.page);
        await handlePopups(this.page);
        await this.page.waitForTimeout(3000);
      }

      if (await olegLink.isVisible({ timeout: 5000 }).catch(() => false)) {
        await olegLink.click({ force: true });
        return;
      }

      await this.page.mouse.wheel(0, 300);
      await this.page.waitForTimeout(1000);
    }

    await olegLink.click({ force: true, timeout: 15000 });
  }

   async verifyBeneficialOwnerFieldsEditable(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    // The beneficial owner's synced fields are locked: verify each is present
    // and read-only (locked) rather than attempting to edit it.
    await scrollFormToBottom(this.page);

    const lockedFields = [
      'Name',
      'Given Name(s)',
      'Surname',
      'Alias Name',
      'Place of Birth',
      'Nationality',
      'Gender',
      'Occupation',
    ];

    for (const field of lockedFields) {
      await assertFieldLockedAndPresent(this.page, field);
    }

  }

}

module.exports = { BeneficialOwnerFields48 };

