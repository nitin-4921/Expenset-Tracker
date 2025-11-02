@echo off
echo Starting Expense Tracker Backend Server...
echo.

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found!
    echo Please create a .env file with MONGO_URI, JWT_SECRET, and PORT
    echo.
    pause
    exit /b 1
)

echo Checking dependencies...
if not exist node_modules (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting server...
call npm run dev

