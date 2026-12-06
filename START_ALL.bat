@echo off
echo ========================================
echo   ShikshaPulse - Complete System
echo ========================================
echo.
echo Starting both Backend and Frontend...
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo ========================================
echo.

cd "%~dp0"

echo Starting Backend Server...
start "ShikshaPulse Backend" cmd /k "cd backend && uvicorn app.main:app --reload --port 8000"

timeout /t 5 /nobreak >nul

echo Starting Frontend Server...
start "ShikshaPulse Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Both servers are starting in separate windows
echo Close those windows to stop the servers
echo ========================================
echo.

pause
