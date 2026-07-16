import { test } from "@playwright/test";
const path = require('path');
const { BeneficialOwnerFields48 } = require('../main-flow/BeneficialOwnerFields48.js');
const { BaseOnlyFieldRemainEditable } = require('../main-flow/Base-only-field-remain-editable.js');

test.use({ storageState: path.resolve(__dirname, '../storageState.json') });

test("verify beneficial owner and base fields are editable", async ({ page }) => {
    test.setTimeout(300000);

    // Initialize both flow classes
    const beneficialOwnerFlow = new BeneficialOwnerFields48(page);
    const baseFieldsFlow = new BaseOnlyFieldRemainEditable(page);

    // Common setup steps
    await beneficialOwnerFlow.navigateAndLogin();
    await beneficialOwnerFlow.changeArea();
    await beneficialOwnerFlow.openDataManagement();
    await beneficialOwnerFlow.openOtherTab();

    // --- Test flow from 48.spec.js ---
    await beneficialOwnerFlow.openConnectionsAndClickOnRelatedPartiesTab();
    await beneficialOwnerFlow.verifyBeneficialOwnerFieldsEditable();

    // --- Test flow from 49.spec.js ---
    // Re-perform common steps if necessary, or ensure the state is correct for the second flow
    // For simplicity, assuming the page state is maintained after the first flow's verifications
    // If not, you might need to navigate back or re-open tabs.
    // For now, let's assume the context is sufficient to proceed with the second flow.
    await baseFieldsFlow.relatedPartiesTab(); // This might need adjustment if the previous flow changes the active tab
    await baseFieldsFlow.openRelatedPartiesTab("Aarav Bansal"); // Assuming "Aarav Bansal" is still the target
    await baseFieldsFlow.verifyBaseFieldsEditable();
    
    await page.waitForTimeout(10000);
});
