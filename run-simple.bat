@echo off
echo 🎭 Simple Playwright Test Runner
echo ================================
echo.

if "%1"=="" (
    echo Usage: run-simple.bat [command]
    echo.
    echo Available commands:
    echo   login          - Run login tests only
    echo   navigation     - Run navigation tests only
    echo   all            - Run all tests
    echo   help           - Show this help
    echo.
    echo Examples:
    echo   run-simple.bat login
    echo   run-simple.bat all
    goto :eof
)

echo Running command: %1
echo.

.\nodejs\node.exe simple-test-runner.js %1

if %ERRORLEVEL% neq 0 (
    echo.
    echo ❌ Command failed with error code %ERRORLEVEL%
    pause
) else (
    echo.
    echo ✅ Command completed successfully
)

pause
