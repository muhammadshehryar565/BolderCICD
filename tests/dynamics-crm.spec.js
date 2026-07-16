import { test, expect } from "@playwright/test";

test("Get page title for site", async ({ page }) => {
	test.setTimeout(120000);
	await page.goto('/');
	// Wait for the page to reach a stable loaded state; some sites never reach 'networkidle'.
	await page.waitForLoadState('load', { timeout: 120000 });
	await page.waitForTimeout(2000);
	const title = await page.title();
	console.log('Page title:', title);
	expect(title).toBeTruthy();
});
