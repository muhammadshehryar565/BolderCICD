import { test } from "@playwright/test";
const path = require('path');
const { BaseOnlyFieldRemainEditable } = require('../main-flow/Base-only-field-remain-editable.js');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(180000);
    const flow = new BaseOnlyFieldRemainEditable(page);
    await flow.navigateAndLogin();
    await flow.changeArea();
    await flow.openDataManagement();
    await flow.openOtherTab();

    await flow.relatedPartiesTab();
    await flow.openRelatedPartiesTab("Aarav Bansal");
    await flow.verifyBaseFieldsEditable();
    
    await page.waitForTimeout(10000);
});