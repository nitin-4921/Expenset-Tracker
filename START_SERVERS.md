# How to Start the Application

## Step 1: Start the Backend Server

1. Open a terminal/command prompt
2. Navigate to the backend directory:
```bash
cd backend
```

3. Install dependencies (if not already done):
```bash
npm install
```

4. Make sure you have a `.env` file in the `backend` directory with:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_at_least_32_characters
PORT=5000
```

5. Start the backend server:
```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully
✅ Server running on port 5000
```

**Keep this terminal open** - the backend must be running!

## Step 2: Start the Frontend Server

1. Open a **NEW** terminal/command prompt (keep the backend running)
2. Navigate to the frontend directory:
```bash
cd frontend
```

3. Install dependencies (if not already done):
```bash
npm install
```

4. Start the frontend server:
```bash
npm run dev
```

You should see:
```
  ➜  Local:   http://localhost:3000/
```

## Step 3: Access the Application

Open your browser and go to: **http://localhost:3000**

## Troubleshooting

### "Cannot connect to server" Error

1. **Check if backend is running:**
   - You should see "✅ Server running on port 5000" in the backend terminal
   - If not, start it with `npm run dev` in the backend directory

2. **Check the port:**
   - Backend should be on port 5000
   - Frontend should be on port 3000
   - Make sure nothing else is using these ports

3. **Check MongoDB connection:**
   - Make sure your MongoDB is running
   - Check your MONGO_URI in the `.env` file

4. **Check environment variables:**
   - Backend should show error messages if MONGO_URI or JWT_SECRET are missing
   - Fix any errors before the server starts

### Port Already in Use

If port 5000 is already in use:
1. Find what's using it: `netstat -ano | findstr :5000` (Windows)
2. Change PORT in backend/.env to a different port (e.g., 5001)
3. Update frontend/lib/api.js to match: `http://localhost:5001/api`

### MongoDB Connection Failed

1. Check if MongoDB is installed and running
2. Verify your MONGO_URI in the `.env` file
3. For MongoDB Atlas, check your IP whitelist and credentials

