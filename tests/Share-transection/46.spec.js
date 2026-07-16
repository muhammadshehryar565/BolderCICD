import { test } from "@playwright/test";
const path = require('path');
const { PartialSyncBeneficialOwnerFields46 } = require('../main-flow/PartialSyncBeneficialOwnerFields46.js');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(180000);
    const flow = new PartialSyncBeneficialOwnerFields46(page);          
    await flow.navigateAndLogin();
    await flow.changeArea();
    await flow.openDataManagement();
    await flow.openOtherTab();
    await flow.openConnectionsAndClickOnBeneficialOwnersTab();
    await flow.verifyPartialSyncBeneficialOwnerFields();
    // await flow.verifyBeneficialOwnerFieldsEditable();

    await page.waitForTimeout(10000);
});


