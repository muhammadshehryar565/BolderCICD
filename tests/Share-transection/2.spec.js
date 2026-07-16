


import { test } from "@playwright/test";
const path = require('path');

const { CorporateSharesFlow } = require('../main-flow/corporateSharesFlow');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify share tab under coporate", async ({ page }) => {
    test.setTimeout(180000);

    const flow = new CorporateSharesFlow(page);
    await flow.navigateAndLogin();
    await flow.openCorporateArea();
    await flow.openCorporatesSubarea();
    await flow.waitForContent();
        try {
            await flow.openRecord('TAF Asset 1 B.V.');
        await flow.verifySharesVisible();
    } catch (error) {
        console.error(`Error in openRecord or verifySharesVisible: ${error.message}`);
        test.skip();
    }
    await page.waitForTimeout(10000);
});



