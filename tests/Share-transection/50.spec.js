import { test } from "@playwright/test";
const path = require('path');
const { RelatedPartyFieldsForEntityClassPersonal } = require('../main-flow/Related-Party-Fields-for-Entity-Class-Personal');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(180000);
    const flow = new RelatedPartyFieldsForEntityClassPersonal(page);
    await flow.navigateAndLogin();
    await flow.changeArea();
    await flow.openDataManagement();
    await flow.openOtherTab();

    await flow.relatedPartiesTab();
    await flow.openRelatedPartiesTab("Aarav Bansal");
    await flow.verifyFeilds();
    
    await page.waitForTimeout(10000);
});




