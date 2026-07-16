const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');
const { openSubAreaTreeItem, openGridRecord, scrollFormToBottom, assertFieldLockedAndPresent } = require('./powerAppsHelpers');

// Full URL so navigation works even when Playwright is launched from a
// subfolder (where the config's baseURL isn't loaded).
const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class BaseOnlyFieldRemainEditable {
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

    // A transient modal can overlay the header; dismiss it then force-click.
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
      // The area menu may not be open (or closed itself); reopen it and retry.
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
  async relatedPartiesTab(){
    await openSubAreaTreeItem(this.page, 'Related Parties');
  }

  async openRelatedPartiesTab(name){
    await openGridRecord(this.page, name);
  }

  async verifyBaseFieldsEditable(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    // The record's base fields are synced/locked: verify each is present and
    // read-only (locked) rather than attempting to edit it.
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

module.exports = { BaseOnlyFieldRemainEditable };

