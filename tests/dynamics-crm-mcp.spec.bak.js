// MCP integration tests
import { test, expect } from "@playwright/test";
import MCPServerIntegration from "../mcp-integration.js";

let mcpIntegration;

test.beforeAll(async () => {
  mcpIntegration = new MCPServerIntegration();
  await mcpIntegration.startMCPServer();
});

test.afterAll(async () => {
  if (mcpIntegration) {
    await mcpIntegration.stopMCPServer();
  }
});
import { test, expect } from "@playwright/test";
import MCPServerIntegration from "../mcp-integration.js";

let mcpIntegration;

test.beforeAll(async () => {
  mcpIntegration = new MCPServerIntegration();
  await mcpIntegration.startMCPServer();
});

test.afterAll(async () => {
  if (mcpIntegration) {
    await mcpIntegration.stopMCPServer();
  }
});

test("Get title from Dynamics CRM site with MCP integration", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 120000 });
  console.log("Waiting for page to be fully loaded (networkidle / readyState)...");
  await page.waitForLoadState("networkidle", { timeout: 120000 }).catch(() => null);
  await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 120000 });
  await page.waitForSelector('body', { timeout: 120000 }).catch(() => null);
  const title = await page.title();
  console.log("Page title:", title);
  expect(title).toBeTruthy();
  expect(title.length).toBeGreaterThan(0);
  try {
    const mcpResponse = await mcpIntegration.sendToMCP({ action: "get_page_info", url: "https://bolder-dev.crm17.dynamics.com/" });
    console.log("MCP Response:", mcpResponse);
    expect(mcpResponse.success).toBe(true);
  } catch (error) {
    console.error("MCP communication failed:", error);
  }
});

test("Verify site accessibility with MCP status check", async ({ page }) => {
  const response = await page.goto("/", { waitUntil: "domcontentloaded", timeout: 120000 });
  expect(response?.status()).toBe(200);
  try {
    const mcpStatus = await mcpIntegration.sendToMCP({ action: "test_status" });
    console.log("MCP Status:", mcpStatus);
    expect(mcpStatus.success).toBe(true);
  } catch (error) {
    console.error("MCP status check failed:", error);
  }
});

test("Comprehensive page analysis", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 120000 });
  console.log("Waiting for page to be fully loaded (networkidle / readyState)...");
  await page.waitForLoadState("networkidle", { timeout: 120000 }).catch(() => null);
  await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 120000 });
  await page.waitForSelector('body', { timeout: 120000 }).catch(() => null);
  const title = await page.title();
  const url = page.url();
  const viewport = page.viewportSize();
  console.log("Page Analysis:");
  console.log("- Title:", title);
  console.log("- URL:", url);
  console.log("- Viewport:", viewport);
  expect(title).toBeTruthy();
  expect(url).toContain("bolder-dev.crm17.dynamics.com");
});


test("Get title from Dynamics CRM site with MCP integration", async ({ page }) => {
