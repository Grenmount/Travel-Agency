@echo off
echo ========================================
echo Restarting Savari Backend Server
echo ========================================
echo.

echo Step 1: Stopping existing Node processes...
taskkill /F /IM node.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul

echo Step 2: Starting backend server...
cd backend
start cmd /k "npm run dev"

echo.
echo ========================================
echo Backend server is restarting...
echo Check the new window for server logs
echo ========================================
echo.
pause

