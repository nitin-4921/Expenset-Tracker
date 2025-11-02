# Expense Tracker Frontend

A modern expense tracking application built with Next.js, HTML, CSS, and JavaScript.

## Features

- 🔐 User Authentication (Login/Register)
- 💰 Add, View, and Delete Expenses
- 📊 Expense Statistics Dashboard
- 🎨 Modern, Responsive UI
- 🔒 Secure API Integration

## Getting Started

### Prerequisites

- Node.js 16+ installed
- Backend server running on port 5000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file (optional):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
frontend/
├── pages/
│   ├── _app.js          # App wrapper with global styles
│   ├── index.js         # Home/redirect page
│   ├── login.js         # Login page
│   ├── register.js      # Registration page
│   └── dashboard.js     # Main dashboard
├── styles/
│   └── globals.css      # Global styles
├── lib/
│   └── api.js           # API service layer
└── package.json         # Dependencies
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Tech Stack

- **Next.js** - React framework with SSR
- **HTML/CSS/JavaScript** - Frontend technologies
- **Axios** - HTTP client for API calls

