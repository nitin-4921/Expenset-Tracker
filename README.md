# Expense Tracker AI

A full-stack expense tracking application with user authentication and expense management.

## Project Structure

```
expense-tracker-ai/
├── backend/          # Node.js/Express API server
├── frontend/         # Next.js frontend application
└── README.md         # This file
```

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
PORT=5000
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Features

### Backend
- ✅ User Registration & Authentication
- ✅ JWT Token-based Auth
- ✅ Expense CRUD Operations
- ✅ MongoDB Database
- ✅ Secure Password Hashing

### Frontend
- ✅ User Login/Register Pages
- ✅ Expense Dashboard
- ✅ Add/View/Delete Expenses
- ✅ Expense Statistics
- ✅ Modern, Responsive UI

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Expenses
- `GET /api/expenses` - Get all expenses (Protected)
- `POST /api/expenses` - Add new expense (Protected)
- `DELETE /api/expenses/:id` - Delete expense (Protected)

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT
- bcryptjs

### Frontend
- Next.js
- React
- Axios
- HTML/CSS/JavaScript

## License

ISC

