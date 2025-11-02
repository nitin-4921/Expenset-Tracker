# Environment Variables Setup Guide

## Required Environment Variables

Your `.env` file in the `backend` directory should contain the following variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
PORT=5000
```

## Detailed Configuration

### 1. MONGO_URI
Your MongoDB connection string. Examples:

**Local MongoDB:**
```
MONGO_URI=mongodb://localhost:27017/expense-tracker
```

**MongoDB Atlas (Cloud):**
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker?retryWrites=true&w=majority
```

**Important:** 
- Replace `username` and `password` with your actual credentials
- Replace `cluster` with your actual cluster name
- Make sure there are no spaces around the `=` sign

### 2. JWT_SECRET
A secret key used to sign and verify JWT tokens. Should be:
- At least 32 characters long
- Random and secure
- Never shared or committed to git

**Generate a secure secret:**
- Online: Use a password generator (at least 32 characters)
- Command line: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**Example:**
```
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

### 3. PORT (Optional)
The port your backend server will run on. Defaults to 5000 if not specified.

```
PORT=5000
```

## Common Issues

### Issue 1: Missing Variables
**Error:** `JWT_SECRET is not defined` or `MONGO_URI is undefined`

**Solution:** Make sure all required variables are in your `.env` file

### Issue 2: Spaces in Values
**Wrong:**
```
MONGO_URI = mongodb://localhost:27017/expense-tracker
```

**Correct:**
```
MONGO_URI=mongodb://localhost:27017/expense-tracker
```

### Issue 3: Quotes in Values
**Usually not needed:**
```
JWT_SECRET="your_secret_here"
```

**Better:**
```
JWT_SECRET=your_secret_here
```

### Issue 4: Wrong File Location
- The `.env` file must be in the `backend` directory (same level as `server.js`)
- Not in the root directory
- Not in any subdirectory

## Verify Your Setup

After creating/updating your `.env` file:

1. **Restart your backend server** (if it's running)
2. Check the console for:
   - `✅ MongoDB Connected Successfully`
   - `✅ Server running on port 5000`
   - The JWT_SECRET should be logged (without showing the actual value)

## Example Complete .env File

```env
MONGO_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=my_super_secret_jwt_key_that_is_at_least_32_characters_long_12345
PORT=5000
```

## Security Note

⚠️ **Never commit your `.env` file to git!** It contains sensitive information.

Make sure your `.gitignore` includes:
```
.env
.env.local
.env*.local
```

