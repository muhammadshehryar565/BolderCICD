import { test } from "@playwright/test";
const path = require('path');
const { relatedPartyFields } = require('../main-flow/relatedPartyFields50for-later-use');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

// Skipped intentionally: kept for later use, not part of the active suite.
test.skip("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(120000);
    const flow = new relatedPartyFields(page);
    await flow.navigateAndLogin();
    await flow.openCorporateArea();
    await flow.openCorporatesSubarea();
    await flow.waitForContent();
    await flow.openRecord('Duinsand B.V.');
    await flow.clickOnRelatedPartiesTab();
    await flow.openRelatedPartiesTab("Callpa Limited");
    // await flow.verifySharesVisible();
    await page.waitForTimeout(10000);
});