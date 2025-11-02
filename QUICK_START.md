# Quick Start Guide

## 🚀 Start the Backend Server (IMPORTANT!)

The error "Cannot connect to server" means the backend is not running. Follow these steps:

### Option 1: Using Command Line (Recommended)

1. Open PowerShell or Command Prompt
2. Navigate to backend folder:
   ```bash
   cd backend
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

4. You should see:
   ```
   ✅ MongoDB Connected Successfully
   ✅ Server running on port 5000
   ```

**Keep this window open!** The backend must stay running.

### Option 2: Using the Batch File

1. Double-click `start-backend.bat` in the root directory
2. Or navigate to `backend` folder and double-click `start.bat`

## 🌐 Start the Frontend Server

1. Open a **NEW** PowerShell/Command Prompt window
2. Navigate to frontend folder:
   ```bash
   cd frontend
   ```

3. Start the frontend:
   ```bash
   npm run dev
   ```

4. You should see:
   ```
   ➜  Local:   http://localhost:3000/
   ```

## ✅ Verify Everything is Working

1. Backend terminal should show:
   - ✅ MongoDB Connected Successfully
   - ✅ Server running on port 5000

2. Frontend terminal should show:
   - ➜ Local: http://localhost:3000/

3. Open browser: http://localhost:3000

4. Try registering a new user - it should work now!

## 🔧 Troubleshooting

### Backend won't start?

1. Check if port 5000 is already in use:
   ```powershell
   netstat -ano | findstr :5000
   ```

2. Make sure MongoDB connection string is correct in `.env`

3. Check the error messages in the backend terminal

### Still getting "Cannot connect to server"?

1. **Make sure backend is running** - Check the backend terminal window
2. Try accessing: http://localhost:5000 in your browser
   - You should see: "Expense Tracker API is Running 🚀"
3. If that works, the frontend should be able to connect too

### MongoDB Connection Failed?

- Check your MONGO_URI in `backend/.env`
- Make sure your MongoDB Atlas cluster is running
- Verify network access and IP whitelist in MongoDB Atlas

