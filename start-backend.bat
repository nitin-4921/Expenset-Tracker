@echo off
echo ========================================
echo Starting Expense Tracker Backend
echo ========================================
echo.

cd backend

if not exist .env (
    echo [ERROR] .env file not found in backend directory!
    echo.
    echo Please create backend/.env with:
    echo   MONGO_URI=your_mongodb_connection_string
    echo   JWT_SECRET=your_secret_key_at_least_32_characters
    echo   PORT=5000
    echo.
    pause
    exit /b 1
)

if not exist node_modules (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting backend server on port 5000...
echo.
call npm run dev

