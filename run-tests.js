const { exec } = require('child_process');
const path = require('path');

class TestRunner {
    constructor() {
        this.nodePath = '.\\nodejs\\node.exe';
        this.npxPath = '.\\nodejs\\node_modules\\npm\\bin\\npx-cli.js';
        this.screenshotsDir = 'screenshots';
    }

    async createScreenshotsDir() {
        const fs = require('fs');
        if (!fs.existsSync(this.screenshotsDir)) {
            fs.mkdirSync(this.screenshotsDir, { recursive: true });
            console.log(`Created screenshots directory: ${this.screenshotsDir}`);
        }
    }

    async runCommand(command, description) {
        return new Promise((resolve, reject) => {
            console.log(`\n=== ${description} ===`);
            console.log(`Running: ${command}`);
            
            const childProcess = exec(command, { 
                cwd: process.cwd(),
                stdio: 'inherit'
            });
            
            childProcess.stdout?.on('data', (data) => {
                console.log(data.toString());
            });
            
            childProcess.stderr?.on('data', (data) => {
                console.error(data.toString());
            });
            
            childProcess.on('close', (code) => {
                if (code === 0) {
                    console.log(`✅ ${description} completed successfully`);
                    resolve();
                } else {
                    console.log(`❌ ${description} failed with exit code ${code}`);
                    reject(new Error(`Command failed with exit code ${code}`));
                }
            });
        });
    }

    async installDependencies() {
        try {
            await this.runCommand(
                `${this.nodePath} ${this.npxPath} install`,
                'Installing dependencies'
            );
        } catch (error) {
            console.log('Dependencies installation failed, continuing...');
        }
    }

    async installPlaywright() {
        try {
            await this.runCommand(
                `${this.nodePath} ${this.npxPath} install playwright`,
                'Installing Playwright'
            );
        } catch (error) {
            console.log('Playwright installation failed, continuing...');
        }
    }

    async installBrowsers() {
        try {
            await this.runCommand(
                `${this.nodePath} .\\node_modules\\playwright\\cli.js install chromium`,
                'Installing Playwright browsers'
            );
        } catch (error) {
            console.log('Browser installation failed, continuing...');
        }
    }

    async runLoginTests() {
        await this.runCommand(
            `${this.nodePath} .\\node_modules\\playwright\\cli.js test tests/dynamics-crm-login.spec.js --headed`,
            'Running Login Tests'
        );
    }

    async runNavigationTests() {
        await this.runCommand(
            `${this.nodePath} .\\node_modules\\playwright\\cli.js test tests/dynamics-crm-navigation.spec.js --headed`,
            'Running Navigation Tests'
        );
    }

    async runAllTests() {
        await this.runCommand(
            `${this.nodePath} .\\node_modules\\playwright\\cli.js test --headed`,
            'Running All Tests'
        );
    }

    async runTestsInDebugMode() {
        await this.runCommand(
            `${this.nodePath} .\\node_modules\\playwright\\cli.js test --debug`,
            'Running Tests in Debug Mode'
        );
    }

    async generateReport() {
        try {
            await this.runCommand(
                `${this.nodePath} .\\node_modules\\playwright\\cli.js show-report`,
                'Opening Test Report'
            );
        } catch (error) {
            console.log('Report generation failed');
        }
    }

    async showHelp() {
        console.log(`
🎭 Playwright Test Automation Runner
=====================================

Available commands:
  node run-tests.js setup          - Install dependencies and browsers
  node run-tests.js login          - Run login tests only
  node run-tests.js navigation     - Run navigation tests only
  node run-tests.js all            - Run all tests
  node run-tests.js debug          - Run tests in debug mode
  node run-tests.js report         - Open test report
  node run-tests.js help           - Show this help

Test files:
  - tests/dynamics-crm-login.spec.js      - Login automation tests
  - tests/dynamics-crm-navigation.spec.js - Navigation and interaction tests

Screenshots will be saved to: ./screenshots/

Examples:
  node run-tests.js setup
  node run-tests.js login
  node run-tests.js all
        `);
    }

    async run() {
        const command = process.argv[2] || 'help';
        
        await this.createScreenshotsDir();
        
        switch (command.toLowerCase()) {
            case 'setup':
                console.log('🚀 Setting up Playwright test environment...');
                await this.installDependencies();
                await this.installPlaywright();
                await this.installBrowsers();
                console.log('✅ Setup completed!');
                break;
                
            case 'login':
                console.log('🔐 Running login tests...');
                await this.runLoginTests();
                break;
                
            case 'navigation':
                console.log('🧭 Running navigation tests...');
                await this.runNavigationTests();
                break;
                
            case 'all':
                console.log('🎯 Running all tests...');
                await this.runAllTests();
                break;
                
            case 'debug':
                console.log('🐛 Running tests in debug mode...');
                await this.runTestsInDebugMode();
                break;
                
            case 'report':
                console.log('📊 Opening test report...');
                await this.generateReport();
                break;
                
            case 'help':
            default:
                await this.showHelp();
                break;
        }
    }
}

// Run the test runner
const runner = new TestRunner();
runner.run().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
});
