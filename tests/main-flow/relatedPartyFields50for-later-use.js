
const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');

// Full URL so navigation works even when Playwright is launched from a
// subfolder (where the config's baseURL isn't loaded).
const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class relatedPartyFields {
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
  async openCorporateArea() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.openSiteMapIfNeeded();

    const corporateLocator = this.page.locator("//span[text()='Corporate']");
    await corporateLocator.click();


  }
  async openCorporatesSubarea() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.page.waitForTimeout(1000);


        try {
      const subCorporateLocator = this.page.locator('[role="treeitem"]').filter({ hasText: 'Corporate' }).nth(1); // child Corporate
      await subCorporateLocator.click({ force: true });
      console.log("✅ Click on child Corporate executed successfully");
    } catch (error) {
      console.error("❌ Click on child Corporate failed:", error);
    }
    await this.page.waitForTimeout(5000); // pause to observe

      }
      
  async waitForContent() {
    await ensureLoggedIn(this.page);
    await this.page.waitForURL(/pagetype=entitylist/i, { timeout: 60000 }).catch(() => {});
    const content = this.page
      .locator(
        '[role="grid"], input[aria-label*="Filter by keyword"], input[placeholder*="Filter by keyword"], [data-id="entity_control-container"], [data-id="grid-container"], [data-id="GridRoot"]'
      )
      .first();
    await expect(content).toBeVisible({ timeout: 60000 });
  }



   async openRecord(name) {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    const recordLocators = this.page.locator('text=' + name);
    await recordLocators.first().waitFor({ state: 'visible' });
    await recordLocators.first().click({ force: true });

   }

   async clickOnRelatedPartiesTab() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    const relatedPartiesTab = this.page.getByRole('tab', { name: 'Related Parties' });
    await relatedPartiesTab.click();
    // await this.page.getByRole('tab', { name: 'Related Parties' }).click();

} 


async openRelatedPartiesTab(name) {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    // this.waitForContent();
    await this.page.getByRole('link', { name: `${name}` }).click();
}


}

module.exports = { relatedPartyFields };










