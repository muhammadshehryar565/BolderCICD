const { spawn } = require("child_process");
const readline = require("readline");

class PlaywrightMCPClient {
    constructor() {
        this.serverProcess = null;
        this.isConnected = false;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    async startServer() {
        try {
            console.log("Starting Playwright MCP Server...");
            this.serverProcess = spawn(".\\nodejs\\node.exe", ["playwright-mcp-server.js"], {
                stdio: ["pipe", "pipe", "pipe"]
            });

            this.serverProcess.stdout.on("data", (data) => {
                const response = data.toString().trim();
                if (response) {
                    try {
                        const parsed = JSON.parse(response);
                        console.log("Server Response:", JSON.stringify(parsed, null, 2));
                    } catch (e) {
                        console.log("Server Output:", response);
                    }
                }
            });

            this.serverProcess.stderr.on("data", (data) => {
                console.error("Server Error:", data.toString());
            });

            this.serverProcess.on("close", (code) => {
                console.log("Server exited with code:", code);
                this.isConnected = false;
            });

            this.isConnected = true;
            console.log("Playwright MCP Server started successfully");
            await this.delay(2000);
        } catch (error) {
            console.error("Failed to start server:", error);
            throw error;
        }
    }

    async sendCommand(action, data = {}) {
        if (!this.isConnected) {
            throw new Error("Server is not connected");
        }
        const command = { action, ...data };
        console.log("Sending command:", JSON.stringify(command, null, 2));
        this.serverProcess.stdin.write(JSON.stringify(command) + "\n");
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async testDynamicsCRM() {
        try {
            console.log("\n=== Testing Dynamics CRM with Playwright MCP Server ===");
            await this.startServer();

            console.log("\n1. Launching browser...");
            await this.sendCommand("launch_browser");
            await this.delay(3000);

            console.log("\n2. Navigating to Dynamics CRM site...");
            await this.sendCommand("navigate", {url: "https://bolder-dev.crm17.dynamics.com/"});
            await this.delay(5000);

            console.log("\n3. Getting page title...");
            await this.sendCommand("get_title");
            await this.delay(2000);

            console.log("\n4. Getting page info...");
            await this.sendCommand("get_page_info");
            await this.delay(2000);

            console.log("\n5. Taking screenshot before login...");
            await this.sendCommand("take_screenshot");
            await this.delay(2000);

            console.log("\n6. Attempting login automation...");
            await this.sendCommand("login", {
                email: "rayan.ahmad@boldergroup.com",
                password: "Hoh12345$$"
            });
            await this.delay(5000);

            console.log("\n7. Getting page title after login...");
            await this.sendCommand("get_title");
            await this.delay(2000);

            console.log("\n8. Getting page info after login...");
            await this.sendCommand("get_page_info");
            await this.delay(2000);

            console.log("\n9. Taking screenshot after login...");
            await this.sendCommand("take_screenshot");
            await this.delay(3000);

            console.log("\n10. Closing browser...");
            await this.sendCommand("close_browser");
            await this.delay(2000);

            console.log("\n=== Test completed successfully ===");
        } catch (error) {
            console.error("Test failed:", error);
        } finally {
            if (this.serverProcess) {
                this.serverProcess.kill();
            }
        }
    }
}

const client = new PlaywrightMCPClient();
client.testDynamicsCRM().then(() => {
    console.log("Test finished. Press Ctrl+C to exit.");
}).catch(console.error);