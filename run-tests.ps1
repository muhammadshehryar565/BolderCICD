# Playwright Test Automation Runner
# PowerShell version

param(
    [string]$Command = "help"
)

Write-Host "🎭 Playwright Test Automation Runner" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Create screenshots directory
if (!(Test-Path "screenshots")) {
    New-Item -ItemType Directory -Path "screenshots" -Force | Out-Null
    Write-Host "Created screenshots directory" -ForegroundColor Green
}

function Run-Command {
    param(
        [string]$Command,
        [string]$Description
    )
    
    Write-Host "`n=== $Description ===" -ForegroundColor Yellow
    Write-Host "Running: $Command" -ForegroundColor Gray
    
    try {
        Invoke-Expression $Command
        Write-Host "✅ $Description completed successfully" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "❌ $Description failed: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

switch ($Command.ToLower()) {
    "setup" {
        Write-Host "🚀 Setting up Playwright test environment..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\nodejs\node_modules\npm\bin\npm-cli.js install" "Installing dependencies"
        Run-Command ".\nodejs\node.exe .\nodejs\node_modules\npm\bin\npm-cli.js install playwright" "Installing Playwright"
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js install chromium" "Installing Playwright browsers"
        Write-Host "✅ Setup completed!" -ForegroundColor Green
    }
    
    "login" {
        Write-Host "🔐 Running login tests..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js test tests/dynamics-crm-login.spec.js --headed" "Running Login Tests"
    }
    
    "navigation" {
        Write-Host "🧭 Running navigation tests..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js test tests/dynamics-crm-navigation.spec.js --headed" "Running Navigation Tests"
    }
    
    "all" {
        Write-Host "🎯 Running all tests..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js test --headed" "Running All Tests"
    }
    
    "debug" {
        Write-Host "🐛 Running tests in debug mode..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js test --debug" "Running Tests in Debug Mode"
    }
    
    "report" {
        Write-Host "📊 Opening test report..." -ForegroundColor Cyan
        Run-Command ".\nodejs\node.exe .\node_modules\playwright\cli.js show-report" "Opening Test Report"
    }
    
    "help" {
        Write-Host @"
🎭 Playwright Test Automation Runner
=====================================

Available commands:
  .\run-tests.ps1 setup          - Install dependencies and browsers
  .\run-tests.ps1 login          - Run login tests only
  .\run-tests.ps1 navigation     - Run navigation tests only
  .\run-tests.ps1 all            - Run all tests
  .\run-tests.ps1 debug          - Run tests in debug mode
  .\run-tests.ps1 report         - Open test report
  .\run-tests.ps1 help           - Show this help

Test files:
  - tests/dynamics-crm-login.spec.js      - Login automation tests
  - tests/dynamics-crm-navigation.spec.js - Navigation and interaction tests

Screenshots will be saved to: ./screenshots/

Examples:
  .\run-tests.ps1 setup
  .\run-tests.ps1 login
  .\run-tests.ps1 all
"@ -ForegroundColor White
    }
    
    default {
        Write-Host "❌ Unknown command: $Command" -ForegroundColor Red
        Write-Host "Use '.\run-tests.ps1 help' to see available commands" -ForegroundColor Yellow
    }
}

Write-Host "`nPress any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
