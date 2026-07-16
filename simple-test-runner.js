const { exec } = require('child_process');
const fs = require('fs');

// Create screenshots directory
if (!fs.existsSync('screenshots')) {
    fs.mkdirSync('screenshots', { recursive: true });
    console.log('Created screenshots directory');
}

const command = process.argv[2] || 'help';

function runTest(testFile, description) {
    return new Promise((resolve, reject) => {
        console.log(`\n=== ${description} ===`);
        const command = `.\\nodejs\\node.exe .\\node_modules\\playwright\\cli.js test ${testFile} --headed --project=chromium`;
        console.log(`Running: ${command}`);
        
        const childProcess = exec(command, { 
            cwd: process.cwd()
        });
        
        childProcess.stdout.on('data', (data) => {
            console.log(data.toString());
        });
        
        childProcess.stderr.on('data', (data) => {
            console.error(data.toString());
        });
        
        childProcess.on('close', (code) => {
            if (code === 0) {
                console.log(`✅ ${description} completed successfully`);
                resolve();
            } else {
                console.log(`❌ ${description} failed with exit code ${code}`);
                reject(new Error(`Test failed with exit code ${code}`));
            }
        });
    });
}

async function main() {
    try {
        switch (command.toLowerCase()) {
            case 'login':
                console.log('🔐 Running login tests...');
                await runTest('tests/dynamics-crm-login.spec.js', 'Login Tests');
                break;
                
            case 'navigation':
                console.log('🧭 Running navigation tests...');
                await runTest('tests/dynamics-crm-navigation.spec.js', 'Navigation Tests');
                break;
                
            case 'all':
                console.log('🎯 Running all tests...');
                await runTest('tests/', 'All Tests');
                break;
                
            case 'help':
            default:
                console.log(`
🎭 Simple Playwright Test Runner
================================

Available commands:
  node simple-test-runner.js login      - Run login tests only
  node simple-test-runner.js navigation - Run navigation tests only  
  node simple-test-runner.js all        - Run all tests
  node simple-test-runner.js help       - Show this help

Test files:
  - tests/dynamics-crm-login.spec.js      - Login automation tests
  - tests/dynamics-crm-navigation.spec.js - Navigation and interaction tests

Screenshots will be saved to: ./screenshots/

Examples:
  node simple-test-runner.js login
  node simple-test-runner.js all
                `);
                break;
        }
    } catch (error) {
        console.error('❌ Test runner failed:', error.message);
        process.exit(1);
    }
}

main();
