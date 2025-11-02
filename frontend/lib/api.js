import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
if (typeof window !== 'undefined') {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // Add response interceptor for error handling
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error('API Error:', error)
      return Promise.reject(error)
    }
  )
}

// Auth API
export const authAPI = {
  register: async (name, email, password) => {
    try {
      console.log('Registering user:', { name, email })
      const response = await api.post('/auth/register', { name, email, password })
      console.log('Register response:', response.data)
      return response.data
    } catch (error) {
      console.error('Register error:', error.response?.data || error.message)
      throw error
    }
  },

  login: async (email, password) => {
    try {
      console.log('Logging in user:', { email })
      const response = await api.post('/auth/login', { email, password })
      console.log('Login response:', response.data)
      return response.data
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message)
      throw error
    }
  },
}

// Expense API
export const expenseAPI = {
  getExpenses: async () => {
    const response = await api.get('/expenses')
    return response.data
  },

  addExpense: async (title, amount, category) => {
    const response = await api.post('/expenses', { title, amount, category })
    return response.data
  },

  deleteExpense: async (id) => {
    const response = await api.delete(`/expenses/${id}`)
    return response.data
  },
}

// Insights API
export const insightsAPI = {
  getInsights: async () => {
    const response = await api.get('/insights')
    return response.data
  },

  getSavingTips: async () => {
    const response = await api.get('/insights/tips')
    return response.data
  },
}

// Budget API
export const budgetAPI = {
  getBudget: async () => {
    const response = await api.get('/budget')
    return response.data
  },

  setBudget: async (amount) => {
    const response = await api.post('/budget', { amount })
    return response.data
  },
}

// Download API
export const downloadAPI = {
  downloadCSV: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/download/csv`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    
    if (!response.ok) {
      throw new Error('Failed to download CSV')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },

  downloadPDF: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/download/pdf`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    
    if (!response.ok) {
      throw new Error('Failed to download PDF')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.pdf`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },
}

export default api

