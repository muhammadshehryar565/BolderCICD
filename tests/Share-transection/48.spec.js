import { test } from "@playwright/test";
const path = require('path');
const { BeneficialOwnerFields48 } = require('../main-flow/BeneficialOwnerFields48.js');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(240000);
    const flow = new BeneficialOwnerFields48(page);         
    await flow.navigateAndLogin();
    await flow.changeArea();
    await flow.openDataManagement();
    await flow.openOtherTab();
    await flow.openConnectionsAndClickOnRelatedPartiesTab();
    await flow.verifyBeneficialOwnerFieldsEditable();
    
    
    await page.waitForTimeout(10000);
});