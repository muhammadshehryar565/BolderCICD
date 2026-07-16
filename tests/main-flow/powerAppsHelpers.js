const { expect } = require('@playwright/test');
const { ensureLoggedIn, handlePopups } = require('../login/session');

// Shared helpers for Dynamics 365 / Power Apps model-driven apps.
// These handle the virtualized 5000+ row grids and lazy-rendered record forms
// that require scrolling specific inner containers (not the window).

async function waitForGrid(page) {
  const content = page
    .locator(
      '[role="treegrid"], [role="grid"], [data-id="grid-container"], [data-id="GridRoot"], [data-id="entity_control-container"]'
    )
    .first();

  for (let retry = 0; retry < 5; retry++) {
    const errorText = page.getByText(/An error has occurred/i);
    if (await errorText.isVisible({ timeout: 2000 }).catch(() => false)) {
      const refreshClicked = await page.getByRole('menuitem', { name: 'Refresh' }).first()
        .click({ force: true, timeout: 4000 })
        .then(() => true)
        .catch(() => false);

      if (!refreshClicked) {
        await page.reload({ waitUntil: 'load', timeout: 60000 }).catch(() => null);
        await ensureLoggedIn(page);
        await handlePopups(page);
      }
      await page.waitForTimeout(5000);
      continue;
    }

    if (await content.isVisible({ timeout: 15000 }).catch(() => false)) {
      return;
    }

    await page.waitForTimeout(2000);
  }

  throw new Error('Grid did not load. Try refreshing the environment and re-run the test.');
}

// Uses the grid Quick find box to filter to a single record (avoids scrolling
// through thousands of virtualized rows).
async function filterGridByName(page, name) {
  const quickFindSelectors = [
    () => page.getByRole('searchbox', { name: /Apply begins with filter/i }),
    () => page.locator('input[placeholder="Quick find"]'),
    () => page.getByRole('main').getByRole('searchbox').last(),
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
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => null);
  await page.waitForTimeout(2000);
  return true;
}

async function scrollGridViewport(page, step = 400) {
  await page.evaluate((scrollStep) => {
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

// Clicks a record link in a virtualized grid, scrolling until it renders.
async function clickGridRecord(page, name, { maxAttempts = 100 } = {}) {
  const link = page.getByRole('link', { name, exact: true }).first();
  const grid = page.getByRole('treegrid').or(page.getByRole('grid')).first();

  await grid.waitFor({ state: 'visible', timeout: 30000 });
  await grid.click({ position: { x: 300, y: 300 } }).catch(() => null);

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

    await scrollGridViewport(page, 400);
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(200);
  }

  throw new Error(`Could not find and click "${name}" in grid after ${maxAttempts} scroll attempts`);
}

// Filter + click a grid record by name (robust path for huge lists).
async function openGridRecord(page, name) {
  await ensureLoggedIn(page);
  await handlePopups(page);
  await waitForGrid(page);

  const link = page.getByRole('link', { name, exact: true }).first();

  // Try filtering a couple of times; the list can be slow to re-render.
  for (let attempt = 0; attempt < 2; attempt++) {
    await filterGridByName(page, name);
    if (await link.isVisible({ timeout: 12000 }).catch(() => false)) {
      await link.click({ force: true });
      return;
    }
  }

  await clickGridRecord(page, name);
}

async function scrollSidebarItem(page, name) {
  const item = page.getByRole('treeitem', { name, exact: true }).first();
  const navTree = page.getByRole('navigation', { name: /Navigate Dynamics 365/i });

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

    await page.waitForTimeout(150);
  }

  return item;
}

// Navigates the sitemap to a sub-area treeitem, confirming the list loaded.
async function openSubAreaTreeItem(page, name, landedName) {
  await ensureLoggedIn(page);
  await handlePopups(page);

  const target = landedName || name;
  const landed = page.getByRole('heading', { name: new RegExp(target, 'i') })
    .or(page.getByRole('treegrid', { name: new RegExp(target, 'i') }));

  for (let attempt = 0; attempt < 5; attempt++) {
    // If a prior click already navigated, we're done.
    if (await landed.first().isVisible({ timeout: 3000 }).catch(() => false)) {
      return;
    }

    const otherSection = page.getByRole('treeitem', { name: 'Other' }).first();
    if (await otherSection.isVisible({ timeout: 3000 }).catch(() => false)) {
      const expanded = await otherSection.getAttribute('aria-expanded');
      if (expanded !== 'true') {
        await otherSection.click({ force: true });
        await page.waitForTimeout(500);
      }
    }

    const item = await scrollSidebarItem(page, name);
    await handlePopups(page);
    await item.click({ force: true });

    if (await landed.first().isVisible({ timeout: 12000 }).catch(() => false)) {
      return;
    }

    await page.waitForTimeout(1500);
  }

  throw new Error(`Could not navigate to "${name}" list after multiple attempts.`);
}

// Scrolls every scrollable container to the bottom (in passes) so a Power Apps
// record form lazy-renders all its fields, then returns to the top.
async function scrollFormToBottom(page, passes = 12, step = 600) {
  await page.waitForTimeout(1000);

  for (let i = 0; i < passes; i++) {
    const done = await page.evaluate((scrollStep) => {
      const scrollables = Array.from(document.querySelectorAll('*')).filter((el) => {
        const style = window.getComputedStyle(el);
        return el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY);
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

    await page.waitForTimeout(400);
    if (done) break;
  }

  await page.evaluate(() => {
    document.querySelectorAll('*').forEach((el) => {
      const style = window.getComputedStyle(el);
      if (el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY)) {
        el.scrollTop = 0;
      }
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
}

// Scrolls all scrollable containers until the target locator is visible.
async function scrollUntilVisible(page, locator, { maxAttempts = 80, scrollStep = 250 } = {}) {
  const element = locator.first();

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if ((await element.count()) > 0) {
      await element.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => null);
      if (await element.isVisible().catch(() => false)) {
        return element;
      }
    }

    const reachedBottom = await page.evaluate((step) => {
      const scrollables = Array.from(document.querySelectorAll('*')).filter((el) => {
        const style = window.getComputedStyle(el);
        return el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY);
      });

      let allAtBottom = scrollables.length > 0;
      for (const el of scrollables) {
        const before = el.scrollTop;
        el.scrollTop += step;
        if (el.scrollTop > before) allAtBottom = false;
      }
      window.scrollBy(0, step);
      return allAtBottom;
    }, scrollStep);

    await page.waitForTimeout(150);

    if (reachedBottom) {
      await page.evaluate(() => {
        document.querySelectorAll('*').forEach((el) => {
          const style = window.getComputedStyle(el);
          if (el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY)) {
            el.scrollTop = 0;
          }
        });
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(150);
    }
  }

  throw new Error(`Element not visible after ${maxAttempts} scroll attempts`);
}

// Verifies a record-form field is present (label visible) and locked
// (read-only). In Dynamics a locked field renders a "Locked <FieldName>" icon.
async function assertFieldLockedAndPresent(page, fieldName) {
  const label = page.getByText(fieldName, { exact: true }).first();
  await scrollUntilVisible(page, label);
  await expect(label).toBeVisible({ timeout: 5000 });

  const lockIcon = page.getByRole('img', { name: `Locked ${fieldName}`, exact: true }).first();
  await scrollUntilVisible(page, lockIcon);
  await expect(lockIcon).toBeVisible({ timeout: 5000 });

  console.log(`✅ Present and locked: ${fieldName}`);
}

module.exports = {
  waitForGrid,
  filterGridByName,
  scrollGridViewport,
  clickGridRecord,
  openGridRecord,
  scrollSidebarItem,
  openSubAreaTreeItem,
  scrollFormToBottom,
  scrollUntilVisible,
  assertFieldLockedAndPresent,
};
