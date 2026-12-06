@echo off
echo ========================================
echo   ShikshaPulse Backend - Starting
echo ========================================
echo.

cd "%~dp0backend"

echo Starting FastAPI server...
echo Backend will be available at: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

uvicorn app.main:app --reload --port 8000

pause
