const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');
const { openSubAreaTreeItem } = require('./powerAppsHelpers');

const DEFAULT_BASE_URL = process.env.BASE_URL || 'https://bolder-dev.crm17.dynamics.com';

class RelatedPartyFieldsForEntityClassPersonal {
  constructor(page) {
    this.page = page;
  }

  // Power Apps model-driven forms lazy-render fields and use an inner scroll
  // container (not the window). This scrolls EVERY scrollable container a step
  // at a time so the target field renders/comes into view, then lets Playwright
  // bring it fully into view.
  async scrollUntilVisible(locator, { maxAttempts = 80, scrollStep = 250 } = {}) {
    const element = locator.first();

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if ((await element.count()) > 0) {
        await element.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => null);
        if (await element.isVisible().catch(() => false)) {
          return element;
        }
      }

      const reachedBottom = await this.page.evaluate((step) => {
        const scrollables = Array.from(document.querySelectorAll('*')).filter((el) => {
          const style = window.getComputedStyle(el);
          return (
            el.scrollHeight > el.clientHeight + 20 &&
            /(auto|scroll)/.test(style.overflowY)
          );
        });

        let allAtBottom = scrollables.length > 0;
        for (const el of scrollables) {
          const before = el.scrollTop;
          el.scrollTop += step;
          if (el.scrollTop > before) {
            allAtBottom = false;
          }
        }

        window.scrollBy(0, step);
        return allAtBottom;
      }, scrollStep);

      await this.page.waitForTimeout(150);

      // If everything is fully scrolled, jump back to the top once so a field
      // that lazy-rendered above the current position can also be located.
      if (reachedBottom) {
        await this.page.evaluate(() => {
          document.querySelectorAll('*').forEach((el) => {
            const style = window.getComputedStyle(el);
            if (el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY)) {
              el.scrollTop = 0;
            }
          });
          window.scrollTo(0, 0);
        });
        await this.page.waitForTimeout(150);
      }
    }

    throw new Error(`Element not visible after ${maxAttempts} scroll attempts`);
  }

  async filterGridByName(name) {
    const quickFindSelectors = [
      () => this.page.getByRole('searchbox', { name: /Apply begins with filter/i }),
      () => this.page.locator('input[placeholder="Quick find"]'),
      () => this.page.getByRole('main').getByRole('searchbox').last(),
    ];

    let quickFind = null;
    for (const selector of quickFindSelectors) {
      const candidate = selector();
      if (await candidate.isVisible({ timeout: 2000 }).catch(() => false)) {
        quickFind = candidate;
        break;
      }
    }

    if (!quickFind) {
      return false;
    }

    await quickFind.click({ force: true });
    await quickFind.press('Control+A');
    await quickFind.press('Backspace');
    await quickFind.pressSequentially(name, { delay: 30 });
    await quickFind.press('Enter');
    await this.page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => null);
    await this.page.waitForTimeout(2000);
    return true;
  }

  async scrollSidebarItem(name) {
    const item = this.page.getByRole('treeitem', { name, exact: true }).first();
    const navTree = this.page.getByRole('navigation', { name: /Navigate Dynamics 365/i });

    for (let attempt = 0; attempt < 30; attempt++) {
      if (await item.isVisible().catch(() => false)) {
        await item.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
        return item;
      }

      await navTree.evaluate((el) => {
        const nodes = [el, ...el.querySelectorAll('*')];
        for (const node of nodes) {
          if (node.scrollHeight > node.clientHeight + 5) {
            node.scrollTop += 150;
            return;
          }
        }
      }).catch(() => null);

      await this.page.waitForTimeout(150);
    }

    return item;
  }

  async scrollGridViewport(step = 400) {
    await this.page.evaluate((scrollStep) => {
      const grid = document.querySelector('[role="treegrid"]');
      if (!grid) return;

      let el = grid.parentElement;
      while (el) {
        const style = window.getComputedStyle(el);
        const canScroll = el.scrollHeight > el.clientHeight
          && (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflow === 'auto');
        if (canScroll) {
          el.scrollTop += scrollStep;
          return;
        }
        el = el.parentElement;
      }
    }, step);
  }

  async clickGridRecord(name, { maxAttempts = 100 } = {}) {
    const link = this.page.getByRole('link', { name, exact: true }).first();
    const grid = this.page.getByRole('treegrid').first();

    await grid.waitFor({ state: 'visible', timeout: 30000 });
    await grid.click({ position: { x: 300, y: 300 } });

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (await link.isVisible().catch(() => false)) {
        try {
          await link.click({ force: true, timeout: 5000 });
          return;
        } catch (error) {
          const msg = String(error);
          if (!/not attached|not stable|detached|Target closed/i.test(msg)) {
            throw error;
          }
        }
      }

      await this.scrollGridViewport(400);
      await this.page.keyboard.press('PageDown');
      await this.page.waitForTimeout(200);
    }

    throw new Error(`Could not find and click "${name}" in grid after ${maxAttempts} scroll attempts`);
  }

  async waitForGrid() {
    const content = this.page
      .locator(
        '[role="treegrid"], [role="grid"], [data-id="grid-container"], [data-id="GridRoot"], [data-id="entity_control-container"]'
      )
      .first();

    for (let retry = 0; retry < 5; retry++) {
      const errorText = this.page.getByText(/An error has occurred/i);
      if (await errorText.isVisible({ timeout: 2000 }).catch(() => false)) {
        const refreshClicked = await this.page.getByRole('menuitem', { name: 'Refresh' }).first()
          .click({ force: true, timeout: 4000 })
          .then(() => true)
          .catch(() => false);

        // If the in-app Refresh isn't available, reload the whole page.
        if (!refreshClicked) {
          await this.page.reload({ waitUntil: 'load', timeout: 60000 }).catch(() => null);
          await ensureLoggedIn(this.page);
          await handlePopups(this.page);
        }
        await this.page.waitForTimeout(5000);
        continue;
      }

      if (await content.isVisible({ timeout: 15000 }).catch(() => false)) {
        return;
      }

      await this.page.waitForTimeout(2000);
    }

    throw new Error('Related Parties grid did not load. Try refreshing the environment and re-run the test.');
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
    const targetUrl = DEFAULT_BASE_URL;
    await this.page.goto(targetUrl, { timeout: 60000 });
    await this.page.waitForLoadState('load', { timeout: 120000 });
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
  }

    async changeArea() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    
    // Check if user was logged out
    const signedOutMsg = await this.page.locator('text=/signed out|log in|unauthorized/i').isVisible({ timeout: 2000 }).catch(() => false);
    if (signedOutMsg) {
      throw new Error('User has been signed out. Session expired. Run: npm run save-auth to refresh');
    }
    
    // Try multiple selectors for header mode compatibility
    const selectors = [
      () => this.page.getByRole('button', { name: 'User Space (change area)' }),
      () => this.page.locator('button:has-text("User Space")'),
      () => this.page.locator('[aria-label*="User Space"]').first(),
      () => this.page.locator('button').filter({ hasText: 'change area' }).first(),
      () => this.page.locator('header button, [role="banner"] button').filter({ hasText: /User Space|change area/ }).first(),
    ];

    // Retry across rounds: the header may still be loading or briefly covered
    // by a transient modal. Dismiss overlays and force-click to be safe.
    for (let round = 0; round < 4; round++) {
      await this.page.keyboard.press('Escape').catch(() => null);
      await handlePopups(this.page);

      for (const selector of selectors) {
        const element = selector();
        try {
          if (await element.isVisible({ timeout: 4000 }).catch(() => false)) {
            await element.click({ force: true, timeout: 8000 });
            return;
          }
        } catch (e) {
          continue;
        }
      }

      await this.page.waitForTimeout(1500);
    }

    throw new Error('Could not find "User Space (change area)" button in any header mode. User might be logged out - run: npm run save-auth');
  }

    async openDataManagement() {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    // await this.openSiteMapIfNeeded();
    await this.page.getByText('Data Management').click();

  }

  async openOtherTab(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.page.getByTitle('Other').nth(2).click();
  }
  async relatedPartiesTab(){
    await openSubAreaTreeItem(this.page, 'Related Parties');
  }

  async openRelatedPartiesTab(name) {
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);
    await this.waitForGrid();

    await this.filterGridByName(name);

    const link = this.page.getByRole('link', { name, exact: true }).first();
    if (await link.isVisible({ timeout: 10000 }).catch(() => false)) {
      await link.click({ force: true });
      return;
    }

    await this.clickGridRecord(name);
  }

  // Power Apps record forms lazy-render fields as their scroll container moves.
  // Scroll every scrollable container to the bottom (in passes) to force all
  // fields to render, then return to the top so verification starts cleanly.
  async scrollFormToBottom(passes = 12, step = 600) {
    await this.page.waitForTimeout(1000);

    for (let i = 0; i < passes; i++) {
      const done = await this.page.evaluate((scrollStep) => {
        const scrollables = Array.from(document.querySelectorAll('*')).filter((el) => {
          const style = window.getComputedStyle(el);
          return (
            el.scrollHeight > el.clientHeight + 20 &&
            /(auto|scroll)/.test(style.overflowY)
          );
        });

        let allAtBottom = scrollables.length > 0;
        for (const el of scrollables) {
          const before = el.scrollTop;
          el.scrollTop = el.scrollHeight;
          if (el.scrollTop > before) allAtBottom = false;
        }
        window.scrollTo(0, document.body.scrollHeight);
        return allAtBottom;
      }, step);

      await this.page.waitForTimeout(400);
      if (done) break;
    }

    // Back to the top so labels above the fold are found first.
    await this.page.evaluate(() => {
      document.querySelectorAll('*').forEach((el) => {
        const style = window.getComputedStyle(el);
        if (el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY)) {
          el.scrollTop = 0;
        }
      });
      window.scrollTo(0, 0);
    });
    await this.page.waitForTimeout(500);
  }

  async verifyFeilds(){
    await ensureLoggedIn(this.page);
    await handlePopups(this.page);

    // Force the whole record form to load by scrolling to the bottom first.
    await this.scrollFormToBottom();

    const generalFields = [
      'Alias Name',
      'Former Given Name(s)',
      'Former Surname',
      'Place of Birth',
      'Gender',
      'Nationality',
      'Occupation',
    ];

    const addressFields = [
      'City',
      'ZIP / Postal Code',
      'Country',
    ];

    for (const text of generalFields) {
      await this.assertFieldVisible(text);
    }

    const addressesTab = this.page.getByRole('tab', { name: 'Addresses' });
    if (await addressesTab.isVisible({ timeout: 5000 }).catch(() => false)) {
      await addressesTab.click();
      await this.page.waitForTimeout(1000);
    }

    await this.verifyAddressGridColumns(addressFields);
  }

  async verifyAddressGridColumns(columns) {
    const grid = this.page.getByRole('treegrid', { name: /Active Addresses/i });
    await expect(grid).toBeVisible({ timeout: 15000 });

    for (const column of columns) {
      const header = grid.getByRole('columnheader', { name: column });
      try {
        // Column headers are always rendered in the grid DOM; bring into view
        // (horizontal scroll) but don't hard-fail if scroll momentarily races.
        await header.first().waitFor({ state: 'attached', timeout: 10000 });
        await header.first().scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => null);
        await expect(header.first()).toBeVisible({ timeout: 8000 });
        console.log(`✅ Found and visible: ${column}`);
      } catch (error) {
        console.error(`❌ Failed to locate: ${column}`);
        throw error;
      }
    }
  }

  async assertFieldVisible(text) {
    // On a locked/read-only record these fields render as plain text labels
    // (not editable controls), so match the visible field label text. The new
    // record form scroll container is brought into view by scrollUntilVisible.
    const locator = this.page.getByText(text, { exact: true });
    try {
      await this.scrollUntilVisible(locator);
      await expect(locator.first()).toBeVisible({ timeout: 5000 });
      console.log(`✅ Found and visible: ${text}`);
    } catch (error) {
      console.error(`❌ Failed to locate: ${text}`);
      throw error;
    }
  }




}

module.exports = { RelatedPartyFieldsForEntityClassPersonal };

