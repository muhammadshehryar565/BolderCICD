
const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');

class DifferentShareTab {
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
    await this.page.goto('/', { timeout: 60000 });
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



  //  async openRecord(name) {
  //   await ensureLoggedIn(this.page);
  //   await handlePopups(this.page);
  //   const recordLocators = this.page.locator(`//span[text()='${name}']`);
  //   await recordLocators.first().click({ force: true });

  //  }





























async openRecord(name) {
  await ensureLoggedIn(this.page);
  await handlePopups(this.page);

  const target = this.page.locator(`//span[text()="${name}"]`);

  // Active dataset root
  const root = this.page.locator('section[data-id^="dataSetRoot_"]').first();

  // Scrollable container
  const scrollContainer = root.locator(
    'div[ref="eContainer"], .ag-center-cols-viewport, .ag-body-vertical-scroll-viewport'
  ).first();

  if (!(await target.count()) || !(await target.first().isVisible())) {
    throw new Error(`Record "${name}" not found after scrolling`);
  }

  await target.first().scrollIntoViewIfNeeded();
  await target.first().click({ force: true });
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

module.exports = { DifferentShareTab };
