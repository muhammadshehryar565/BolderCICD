const { chromium } = require("playwright");
const readline = require("readline");

class PlaywrightMCPServer {
    constructor() {
        this.browser = null;
        this.context = null;
        this.page = null;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            terminal: false
        });
        this.setupHandlers();
    }

    async setupHandlers() {
        this.rl.on("line", async (input) => {
            try {
                const data = JSON.parse(input);
                await this.handleRequest(data);
            } catch (error) {
                this.sendResponse({error: "Invalid JSON input", message: error.message});
            }
        });
    }

    async handleRequest(data) {
        try {
            switch (data.action) {
                case "launch_browser":
                    const result = await this.launchBrowser();
                    this.sendResponse({success: true, data: result});
                    break;
                case "navigate":
                    const navResult = await this.navigate(data.url);
                    this.sendResponse({success: true, data: navResult});
                    break;
                case "get_page_info":
                    const pageInfo = await this.getPageInfo();
                    this.sendResponse({success: true, data: pageInfo});
                    break;
                case "take_screenshot":
                    const screenshot = await this.takeScreenshot();
                    this.sendResponse({success: true, data: screenshot});
                    break;
                case "get_title":
                    const title = await this.getTitle();
                    this.sendResponse({success: true, data: {title}});
                    break;
                case "close_browser":
                    await this.closeBrowser();
                    this.sendResponse({success: true, message: "Browser closed"});
                    break;
                case "login":
                    const loginResult = await this.login(data.email, data.password);
                    this.sendResponse({success: true, data: loginResult});
                    break;
                case "fill_form":
                    const fillResult = await this.fillForm(data.selector, data.value);
                    this.sendResponse({success: true, data: fillResult});
                    break;
                case "click_element":
                    const clickResult = await this.clickElement(data.selector);
                    this.sendResponse({success: true, data: clickResult});
                    break;
                case "wait_for_element":
                    const waitResult = await this.waitForElement(data.selector, data.timeout);
                    this.sendResponse({success: true, data: waitResult});
                    break;
                case "test_status":
                    this.sendResponse({success: true, status: "Playwright MCP Server is running"});
                    break;
                default:
                    this.sendResponse({error: "Unknown action", availableActions: ["launch_browser", "navigate", "get_page_info", "take_screenshot", "get_title", "close_browser", "login", "fill_form", "click_element", "wait_for_element", "test_status"]});
            }
        } catch (error) {
            this.sendResponse({error: "Request failed", message: error.message});
        }
    }

    async launchBrowser() {
        try {
            this.browser = await chromium.launch({
                headless: false,
                slowMo: 1000
            });
            this.context = await this.browser.newContext();
            this.page = await this.context.newPage();
            return {message: "Browser launched successfully", url: this.page.url()};
        } catch (error) {
            throw new Error("Failed to launch browser: " + error.message);
        }
    }

    async navigate(url) {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            await this.page.goto(url);
            await this.page.waitForLoadState("networkidle");
            return {url: this.page.url(), title: await this.page.title()};
        } catch (error) {
            throw new Error("Failed to navigate: " + error.message);
        }
    }

    async getPageInfo() {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            const title = await this.page.title();
            const url = this.page.url();
            const viewport = this.page.viewportSize();
            return {title, url, viewport};
        } catch (error) {
            throw new Error("Failed to get page info: " + error.message);
        }
    }

    async takeScreenshot() {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            const screenshot = await this.page.screenshot({fullPage: true});
            return {screenshot: screenshot.toString("base64"), message: "Screenshot taken"};
        } catch (error) {
            throw new Error("Failed to take screenshot: " + error.message);
        }
    }

    async getTitle() {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            return await this.page.title();
        } catch (error) {
            throw new Error("Failed to get title: " + error.message);
        }
    }

    async closeBrowser() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.context = null;
            this.page = null;
        }
    }

    async login(email, password) {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            // Wait a bit for the page to load
            await this.page.waitForLoadState("networkidle", {timeout: 10000});
            
            // Try multiple selectors for email/username field
            const emailSelectors = [
                'input[type="email"]',
                'input[name="email"]',
                'input[id*="email"]',
                'input[placeholder*="email"]',
                'input[placeholder*="Email"]',
                'input[placeholder*="username"]',
                'input[placeholder*="Username"]',
                'input[name="username"]',
                'input[id*="username"]',
                'input[type="text"]'
            ];
            
            let emailField = null;
            for (const selector of emailSelectors) {
                try {
                    emailField = await this.page.waitForSelector(selector, {timeout: 2000});
                    if (emailField) break;
                } catch (e) {
                    continue;
                }
            }
            
            if (!emailField) {
                // Take a screenshot to see what's on the page
                const screenshot = await this.page.screenshot({fullPage: true});
                return {message: "Could not find email field. Check screenshot for page content.", screenshot: screenshot.toString("base64")};
            }
            
            // Fill email field
            await emailField.fill(email);
            
            // Try multiple selectors for password field
            const passwordSelectors = [
                'input[type="password"]',
                'input[name="password"]',
                'input[id*="password"]',
                'input[placeholder*="password"]',
                'input[placeholder*="Password"]'
            ];
            
            let passwordField = null;
            for (const selector of passwordSelectors) {
                try {
                    passwordField = await this.page.waitForSelector(selector, {timeout: 2000});
                    if (passwordField) break;
                } catch (e) {
                    continue;
                }
            }
            
            if (!passwordField) {
                return {message: "Could not find password field"};
            }
            
            // Fill password field
            await passwordField.fill(password);
            
            // Try multiple selectors for login button
            const loginButtonSelectors = [
                'button[type="submit"]',
                'input[type="submit"]',
                'button:has-text("Sign in")',
                'button:has-text("Login")',
                'button:has-text("Log in")',
                'button:has-text("Sign In")',
                'button:has-text("LOGIN")',
                'button:has-text("SIGN IN")',
                '[data-testid*="login"]',
                '[data-testid*="signin"]',
                'button[class*="login"]',
                'button[class*="signin"]'
            ];
            
            let loginButton = null;
            for (const selector of loginButtonSelectors) {
                try {
                    loginButton = await this.page.waitForSelector(selector, {timeout: 2000});
                    if (loginButton) break;
                } catch (e) {
                    continue;
                }
            }
            
            if (!loginButton) {
                return {message: "Could not find login button"};
            }
            
            // Click login button
            await loginButton.click();
            
            // Wait for navigation or success indicator
            await this.page.waitForLoadState("networkidle", {timeout: 15000});
            
            return {message: "Login completed successfully", url: this.page.url()};
        } catch (error) {
            // Take a screenshot on error to help debug
            const screenshot = await this.page.screenshot({fullPage: true});
            return {message: "Login failed: " + error.message, screenshot: screenshot.toString("base64")};
        }
    }

    async fillForm(selector, value) {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            await this.page.fill(selector, value);
            return {message: `Form field filled successfully: ${selector}`};
        } catch (error) {
            throw new Error("Failed to fill form: " + error.message);
        }
    }

    async clickElement(selector) {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            await this.page.click(selector);
            return {message: `Element clicked successfully: ${selector}`};
        } catch (error) {
            throw new Error("Failed to click element: " + error.message);
        }
    }

    async waitForElement(selector, timeout = 10000) {
        if (!this.page) {
            throw new Error("Browser not launched. Call launch_browser first.");
        }
        try {
            await this.page.waitForSelector(selector, {timeout});
            return {message: `Element found: ${selector}`};
        } catch (error) {
            throw new Error("Element not found: " + error.message);
        }
    }

    sendResponse(response) {
        console.log(JSON.stringify(response));
    }
}

const server = new PlaywrightMCPServer();
console.log("Playwright MCP Server started and ready to receive requests");
