import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { expenseAPI, insightsAPI, budgetAPI, downloadAPI } from '../lib/api'
import Chatbot from '../components/Chatbot'

export default function Dashboard() {
  const router = useRouter()
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState([])
  const [savingTips, setSavingTips] = useState([])
  const [budget, setBudget] = useState(null)
  const [budgetAmount, setBudgetAmount] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }
    }
    fetchAllData()
  }, [router])

  const fetchAllData = async () => {
    try {
      await Promise.all([
        fetchExpenses(),
        fetchInsights(),
        fetchSavingTips(),
        fetchBudget()
      ])
    } catch (err) {
      console.error('Error fetching data:', err)
    }
  }

  const fetchExpenses = async () => {
    try {
      const data = await expenseAPI.getExpenses()
      setExpenses(data)
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
      }
      setError('Failed to fetch expenses')
    } finally {
      setLoading(false)
    }
  }

  const fetchInsights = async () => {
    try {
      const data = await insightsAPI.getInsights()
      setInsights(data.insights || [])
    } catch (err) {
      console.error('Failed to fetch insights:', err)
    }
  }

  const fetchSavingTips = async () => {
    try {
      const data = await insightsAPI.getSavingTips()
      setSavingTips(data.tips || [])
    } catch (err) {
      console.error('Failed to fetch saving tips:', err)
    }
  }

  const fetchBudget = async () => {
    try {
      const data = await budgetAPI.getBudget()
      setBudget(data.budget)
    } catch (err) {
      console.error('Failed to fetch budget:', err)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.title || !formData.amount || !formData.category) {
      setError('Please fill in all fields')
      return
    }

    try {
      await expenseAPI.addExpense(
        formData.title,
        parseFloat(formData.amount),
        formData.category
      )
      setSuccess('Expense added successfully!')
      setFormData({ title: '', amount: '', category: '' })
      await fetchAllData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this expense?')) {
      return
    }

    try {
      await expenseAPI.deleteExpense(id)
      setSuccess('Expense deleted successfully!')
      await fetchAllData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete expense')
    }
  }

  const handleSetBudget = async (e) => {
    e.preventDefault()
    if (!budgetAmount || parseFloat(budgetAmount) <= 0) {
      setError('Please enter a valid budget amount')
      return
    }

    try {
      await budgetAPI.setBudget(parseFloat(budgetAmount))
      setSuccess('Budget set successfully!')
      setBudgetAmount('')
      await fetchBudget()
      await fetchInsights()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set budget')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    router.push('/login')
  }

  const handleDownloadCSV = async () => {
    setDownloading(true)
    setError('')
    try {
      await downloadAPI.downloadCSV()
      setSuccess('CSV file downloaded successfully!')
    } catch (err) {
      setError('Failed to download CSV. Please try again.')
      console.error('CSV download error:', err)
    } finally {
      setDownloading(false)
    }
  }

  const handleDownloadPDF = async () => {
    setDownloading(true)
    setError('')
    try {
      await downloadAPI.downloadPDF()
      setSuccess('PDF file downloaded successfully!')
    } catch (err) {
      setError('Failed to download PDF. Please try again.')
      console.error('PDF download error:', err)
    } finally {
      setDownloading(false)
    }
  }

  // Calculate statistics
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const categoryCount = new Set(expenses.map((exp) => exp.category)).size

  // Calculate current month spending for budget
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const currentMonthExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date)
    return expDate.getMonth() + 1 === currentMonth && expDate.getFullYear() === currentYear
  })
  const currentMonthSpent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0)
  const budgetPercentage = budget ? (currentMonthSpent / budget.amount) * 100 : 0

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header fade-in">
          <div>
            <h1>💰 BudgetBuddy</h1>
            <p style={{ color: 'var(--gray)', marginTop: '8px', fontSize: '1.1rem' }}>
              ✨ Smart expense management with AI insights 
            </p>
          </div>
          <div className="user-info" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button
              onClick={handleDownloadCSV}
              disabled={downloading || expenses.length === 0}
              className="btn-download-csv"
              title="Download as CSV"
            >
              {downloading ? '⏳' : '📊'} CSV
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={downloading || expenses.length === 0}
              className="btn-download-pdf"
              title="Download as PDF"
            >
              {downloading ? '⏳' : '📄'} PDF
            </button>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="stats-grid">
          <div className="stat-card total scale-in">
            <div className="stat-label">Total Expenses</div>
            <div className="stat-value">₹{totalExpenses.toFixed(2)}</div>
          </div>
          <div className="stat-card expense scale-in">
            <div className="stat-label">Number of Expenses</div>
            <div className="stat-value">{expenses.length}</div>
          </div>
          <div className="stat-card income scale-in">
            <div className="stat-label">Categories</div>
            <div className="stat-value">{categoryCount}</div>
          </div>
        </div>

        {/* Smart Insights */}
        {insights.length > 0 && (
          <div className="insights-card fade-in">
            <h2>📊 Smart Insights</h2>
            {insights.map((insight, idx) => (
              <div key={idx} className={`insight-item ${insight.type}`}>
                <span className="insight-icon">{insight.icon}</span>
                <span className="insight-message">{insight.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Budget Planning */}
        <div className="budget-card fade-in">
          <h2>💼 Budget Planning</h2>
          {budget ? (
            <div>
              <div className="progress-text">
                <span>Monthly Budget: ₹{budget.amount.toLocaleString()}</span>
                <span>Spent: ₹{currentMonthSpent.toFixed(2)}</span>
              </div>
              <div className="budget-progress">
                <div className="progress-bar-container">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${Math.min(budgetPercentage, 100)}%`,
                      background: budgetPercentage >= 90
                        ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                        : budgetPercentage >= 75
                        ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                        : 'linear-gradient(90deg, #10b981, #059669)'
                    }}
                  />
                </div>
                <div className="progress-text">
                  <span>{budgetPercentage.toFixed(1)}% Used</span>
                  <span>
                    ₹{(budget.amount - currentMonthSpent).toFixed(2)} Remaining
                  </span>
                </div>
              </div>
              {budgetPercentage >= 90 && (
                <div className="error-message" style={{ marginTop: '12px' }}>
                  🚨 Warning: You're very close to your budget limit!
                </div>
              )}
              {budgetPercentage >= 75 && budgetPercentage < 90 && (
                <div className="error-message" style={{ marginTop: '12px', background: '#fef3c7', color: '#92400e', borderColor: '#f59e0b' }}>
                  ⚠️ You're approaching your budget limit. Spend carefully!
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: 'var(--gray)', marginBottom: '16px' }}>
              Set a monthly budget to track your spending goals
            </p>
          )}
          <form onSubmit={handleSetBudget} className="budget-input-group">
            <input
              type="number"
              value={budgetAmount}
              onChange={(e) => setBudgetAmount(e.target.value)}
              placeholder="Enter monthly budget (₹)"
              min="0"
              step="0.01"
              required
            />
            <button type="submit" className="btn btn-primary" style={{ width: 'auto', minWidth: '120px' }}>
              {budget ? 'Update Budget' : 'Set Budget'}
            </button>
          </form>
        </div>

        {/* Saving Tips */}
        {savingTips.length > 0 && (
          <div className="insights-card fade-in">
            <h2>💡 Saving Tips</h2>
            <div className="tips-list">
              {savingTips.map((tip, idx) => (
                <div key={idx} className="tip-item">
                  <div className="tip-category">{tip.category}</div>
                  <div className="tip-text">{tip.tip}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Expense Form */}
        <div className="expense-form-card fade-in">
          <h2>Add New Expense</h2>
          
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Groceries"
                />
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount (₹)</label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <input
                  type="text"
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Food"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-submit">
              Add Expense
            </button>
          </form>
        </div>

        {/* Expense List */}
        <div className="expense-list-card fade-in">
          <h2>Your Expenses</h2>

          {loading ? (
            <div className="text-center" style={{ padding: '40px' }}>
              <p>Loading expenses...</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <h3>No expenses yet</h3>
              <p>Start by adding your first expense above!</p>
            </div>
          ) : (
            <div>
              {expenses.map((expense) => (
                <div key={expense._id} className="expense-item">
                  <div className="expense-info">
                    <div className="expense-title">{expense.title}</div>
                    <div className="expense-date">{formatDate(expense.date)}</div>
                    <span className="expense-category">{expense.category}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div className="expense-amount">₹{expense.amount.toFixed(2)}</div>
                    <div className="expense-actions">
                      <button
                        onClick={() => handleDelete(expense._id)}
                        className="btn-small btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI Chatbot */}
      <Chatbot />
    </div>
  )
}
