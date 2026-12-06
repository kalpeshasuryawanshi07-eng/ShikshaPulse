@echo off
echo ========================================
echo   ShikshaPulse Frontend - Starting
echo ========================================
echo.

cd "%~dp0frontend"

echo Checking if node_modules exists...
if not exist "node_modules\" (
    echo node_modules not found. Installing dependencies...
    call npm install
    echo.
)

echo Clearing Vite cache...
if exist "node_modules\.vite\" (
    rmdir /s /q "node_modules\.vite"
)

echo.
echo Starting development server...
echo Frontend will be available at: http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

call npm run dev

pause
