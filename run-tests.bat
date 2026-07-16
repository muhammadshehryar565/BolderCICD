@echo off
echo 🎭 Playwright Test Automation Runner
echo =====================================
echo.

if "%1"=="" (
    echo Usage: run-tests.bat [command]
    echo.
    echo Available commands:
    echo   setup          - Install dependencies and browsers
    echo   login          - Run login tests only
    echo   navigation     - Run navigation tests only
    echo   all            - Run all tests
    echo   debug          - Run tests in debug mode
    echo   report         - Open test report
    echo   help           - Show this help
    echo.
    echo Examples:
    echo   run-tests.bat setup
    echo   run-tests.bat login
    echo   run-tests.bat all
    goto :eof
)

echo Running command: %1
echo.

.\nodejs\node.exe run-tests.js %1

if %ERRORLEVEL% neq 0 (
    echo.
    echo ❌ Command failed with error code %ERRORLEVEL%
    pause
) else (
    echo.
    echo ✅ Command completed successfully
)

pause
