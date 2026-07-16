
const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');
const { openGridRecord } = require('./powerAppsHelpers');

// Full URL so navigation works even when Playwright is launched from a
// subfolder (where the config's baseURL isn't loaded).
const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class CorporateSharesFlow {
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
        '[role="grid"], [role="treegrid"], input[aria-label*="Filter by keyword"], input[placeholder*="Filter by keyword"], [data-id="entity_control-container"], [data-id="grid-container"], [data-id="GridRoot"]'
      )
      .first();

    // The corporate list grid can intermittently fail to render under load;
    // retry and reload before giving up.
    for (let attempt = 0; attempt < 3; attempt++) {
      await handlePopups(this.page);
      if (await content.isVisible({ timeout: 30000 }).catch(() => false)) {
        return;
      }
      await this.page.reload({ waitUntil: 'load', timeout: 60000 }).catch(() => null);
      await ensureLoggedIn(this.page);
      await this.page.waitForTimeout(2000);
    }

    await expect(content).toBeVisible({ timeout: 30000 });
  }



   async openRecord(name) {
    await openGridRecord(this.page, name);
   }

   async verifySharesVisible() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    const moreTab= this.page.locator("//li[@role='tab' and @aria-label='More Tabs']//div[@data-id='more_button']"
);
    await moreTab.click({ force: true });
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    const sharesTab = this.page.locator('[role="menuitem"]').filter({ hasText: 'Shares' }).first();
    await expect(sharesTab).toBeVisible({ timeout: 30000 });
    await sharesTab.click();

}


}

module.exports = { CorporateSharesFlow };
