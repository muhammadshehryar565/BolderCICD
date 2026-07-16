const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');

// Full URL so navigation works even when Playwright is launched from a
// subfolder (where the config's baseURL isn't loaded).
const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class PartialSyncBeneficialOwnerFields46 {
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
  async openConnectionsAndClickOnBeneficialOwnersTab(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.page.getByText('Connections').click();
    await this.page.getByRole('link', { name: 'Go to record' }).nth(3).click();
    

  }

  async verifyPartialSyncBeneficialOwnerFields(){
   
  let sourceEntity = await this.page.getByText('Source Entity*Source Entity');
  let lockediconLocator = sourceEntity.getByLabel('Locked Source Entity').getByText('');
  await expect(lockediconLocator).toBeVisible();
  await lockediconLocator.click();

  let destinationEntity = await this.page.getByText('Destination Entity*Destination Entity, Lookup, Readonly, RequiredArya S.A.+');
  let lockedicon2 = await destinationEntity.getByLabel('Locked Destination Entity').getByText('');
  await expect(lockedicon2).toBeVisible();

  let type = await this.page.getByText('TypeType, Lookup,');
  let lock3 = await type.getByLabel('Locked Type').getByText('');
  await expect(lock3).toBeVisible();


  // Locate the lock icon directly by its accessible label
const lock4 = this.page.getByLabel('Locked Appointed On');

// Assert visibility
await expect(lock4).toBeVisible();


  // let appointedOn = await this.page.locator('//label[normalize-space(text())="Appointed On"]/following::input[@aria-label="Date of Appointed On"][1]');
  // let lock4 = await appointedOn.getByLabel('Locked Appointed On').getByText('');
  // await expect(lock4).toBeVisible();

  // let EndOn = await this.page.locator('//input[@aria-label="Date of End On"]').click();
  // let lock5 = await EndOn.getByLabel('Locked End On').getByText('');
  // await expect(lock5).toBeVisible();
  
  }

}

module.exports = { PartialSyncBeneficialOwnerFields46 };    

