import { useState, useRef, useEffect } from 'react'
import { expenseAPI, insightsAPI, budgetAPI } from '../lib/api'

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hello! I\'m your AI Financial Advisor. I can help you with:\n• Viewing your expenses\n• Setting budgets\n• Getting saving tips\n• Analyzing your spending\n\nHow can I help you today?'
    }
  ])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const processMessage = async (userMessage) => {
    const lowerMessage = userMessage.toLowerCase()

    // Add user message
    setMessages(prev => [...prev, { role: 'user', text: userMessage }])

    let botResponse = ''

    // Intent detection and responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      botResponse = 'Hello! How can I help you with your finances today?'
    } else if (lowerMessage.includes('expense') || lowerMessage.includes('spend') || lowerMessage.includes('spending')) {
      try {
        const expenses = await expenseAPI.getExpenses()
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0)
        botResponse = `You have ${expenses.length} expenses totaling ₹${total.toFixed(2)}. Your top categories are: ${[...new Set(expenses.map(e => e.category))].slice(0, 3).join(', ')}.`
      } catch (error) {
        botResponse = 'I couldn\'t fetch your expenses. Please try again later.'
      }
    } else if (lowerMessage.includes('budget') || lowerMessage.includes('limit')) {
      try {
        const { budget } = await budgetAPI.getBudget()
        if (budget) {
          // Get current spending
          const expenses = await expenseAPI.getExpenses()
          const now = new Date()
          const currentMonth = now.getMonth() + 1
          const currentYear = now.getFullYear()
          const currentMonthExpenses = expenses.filter(exp => {
            const expDate = new Date(exp.date)
            return expDate.getMonth() + 1 === currentMonth && expDate.getFullYear() === currentYear
          })
          const spent = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0)
          const percentage = (spent / budget.amount) * 100
          botResponse = `Your monthly budget is ₹${budget.amount.toLocaleString()}. You've spent ₹${spent.toFixed(2)} (${percentage.toFixed(1)}% of your budget). ${percentage >= 90 ? '⚠️ You\'re close to your limit!' : percentage >= 75 ? 'Be careful, you\'re approaching your limit.' : 'You\'re doing well!'}`
        } else {
          botResponse = 'You haven\'t set a budget yet. You can set one from the Budget Planning section!'
        }
      } catch (error) {
        botResponse = 'I couldn\'t fetch your budget information. Please try again.'
      }
    } else if (lowerMessage.includes('tip') || lowerMessage.includes('save') || lowerMessage.includes('saving')) {
      try {
        const { tips } = await insightsAPI.getSavingTips()
        const randomTip = tips[Math.floor(Math.random() * tips.length)]
        botResponse = `💡 Saving Tip: ${randomTip.tip}`
      } catch (error) {
        botResponse = 'Here\'s a tip: Review your subscriptions monthly and cancel unused services to save money!'
      }
    } else if (lowerMessage.includes('insight') || lowerMessage.includes('analyze') || lowerMessage.includes('analysis')) {
      try {
        const data = await insightsAPI.getInsights()
        if (data.insights && data.insights.length > 0) {
          botResponse = `📊 Smart Insights:\n${data.insights.slice(0, 3).map(insight => `• ${insight.icon} ${insight.message}`).join('\n')}`
        } else {
          botResponse = 'You don\'t have enough expense data yet to generate insights. Keep tracking your expenses!'
        }
      } catch (error) {
        botResponse = 'I couldn\'t generate insights right now. Please try again later.'
      }
    } else if (lowerMessage.includes('help')) {
      botResponse = 'I can help you with:\n• Checking your expenses - Ask "show my expenses"\n• Budget information - Ask "what\'s my budget"\n• Saving tips - Ask "give me saving tips"\n• Spending analysis - Ask "analyze my spending"\n\nJust ask me anything about your finances!'
    } else {
      botResponse = 'I\'m not sure how to help with that. Try asking me about:\n• Your expenses\n• Your budget\n• Saving tips\n• Spending analysis\n\nOr type "help" for more options!'
    }

    // Add bot response
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: botResponse }])
    }, 500)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    await processMessage(input)
    setInput('')
  }

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <span>🤖 AI Financial Advisor</span>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chatbot-message ${msg.role}`}>
                <div className={`message-bubble ${msg.role}`}>
                  {msg.text.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSend} className="chatbot-input-container">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about your finances..."
              className="chatbot-input"
            />
            <button type="submit" className="chatbot-send">
              Send
            </button>
          </form>
        </div>
      )}
      <button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="AI Financial Advisor"
      >
        🤖
      </button>
    </div>
  )
}

