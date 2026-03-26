import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Other']

const CATEGORY_ICONS = {
  Food: '🍜',
  Transport: '🚌',
  Entertainment: '🎬',
  Other: '📦',
}

function Dashboard() {
  const [expenses, setExpenses] = useState([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [salary, setSalary] = useState(Number(localStorage.getItem('salary')) || 0)
  const [salaryInput, setSalaryInput] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const fetchExpenses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/expenses', {
        headers: { 'x-auth-token': token },
      })
      setExpenses(res.data)
    } catch (err) {
      console.log('Error fetching expenses')
    }
  }

  useEffect(() => {
    fetchExpenses()
  }, [])

  const saveSalary = () => {
    if (!salaryInput) return alert('Please enter your salary!')
    const parsed = Number(salaryInput)
    if (isNaN(parsed) || parsed <= 0) return alert('Please enter a valid salary amount!')
    localStorage.setItem('salary', parsed)
    setSalary(parsed)
    setSalaryInput('')
  }

  const addExpense = async () => {
    if (!title || !amount) return alert('Please fill all fields!')
    setLoading(true)
    try {
      await axios.post(
        'http://localhost:5000/api/expenses',
        { title, amount: Number(amount), category },
        { headers: { 'x-auth-token': token } }
      )
      setTitle('')
      setAmount('')
      fetchExpenses()
    } catch (err) {
      console.log('Error adding expense', err)
      alert('Error adding expense')
    } finally {
      setLoading(false)
    }
  }

  const deleteExpense = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${id}`, {
        headers: { 'x-auth-token': token },
      })
      fetchExpenses()
    } catch (err) {
      console.log('Error deleting expense', err)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('salary')
    navigate('/login')
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  const remaining = salary - total
  const percentage = salary > 0 ? Math.min(Math.round((total / salary) * 100), 100) : 0

  const getStatus = () => {
    if (percentage >= 90) return { color: '#ef4444', label: 'Critical', bg: '#fef2f2' }
    if (percentage >= 70) return { color: '#f97316', label: 'Warning', bg: '#fff7ed' }
    return { color: '#22c55e', label: 'Healthy', bg: '#f0fdf4' }
  }

  const status = getStatus()

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #0f0f13;
          min-height: 100vh;
          font-family: 'Sora', sans-serif;
        }

        .tracker-root {
          min-height: 100vh;
          background: #0f0f13;
          background-image:
            radial-gradient(ellipse 80% 50% at 20% 10%, rgba(99,102,241,0.12) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(236,72,153,0.08) 0%, transparent 60%);
          padding: 32px 16px 60px;
        }

        .card {
          max-width: 560px;
          margin: 0 auto;
        }

        /* Header */
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
        }

        .header-title {
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.5px;
        }

        .header-title span {
          color: #818cf8;
        }

        .logout-btn {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 500;
          padding: 8px 16px;
          background: transparent;
          color: #94a3b8;
          border: 1px solid #1e1e2e;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .logout-btn:hover {
          background: #ef4444;
          color: #fff;
          border-color: #ef4444;
        }

        /* Salary setup */
        .salary-setup {
          background: #16161f;
          border: 1px solid #1e1e2e;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 20px;
        }

        .salary-setup h3 {
          font-size: 15px;
          font-weight: 600;
          color: #e2e8f0;
          margin-bottom: 16px;
        }

        .input-field {
          width: 100%;
          background: #0f0f13;
          border: 1px solid #2a2a3d;
          border-radius: 10px;
          padding: 12px 16px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 15px;
          color: #e2e8f0;
          outline: none;
          margin-bottom: 12px;
          transition: border-color 0.2s;
        }

        .input-field:focus { border-color: #6366f1; }
        .input-field::placeholder { color: #3f3f5a; }

        .primary-btn {
          width: 100%;
          padding: 13px;
          background: #6366f1;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          letter-spacing: 0.3px;
        }

        .primary-btn:hover { background: #4f46e5; }
        .primary-btn:active { transform: scale(0.98); }
        .primary-btn:disabled { background: #2a2a3d; color: #4a4a6a; cursor: not-allowed; }

        /* Budget panel */
        .budget-panel {
          background: #16161f;
          border: 1px solid #1e1e2e;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
        }

        .budget-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }

        .budget-label {
          font-size: 12px;
          color: #64748b;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .change-btn {
          font-family: 'Sora', sans-serif;
          font-size: 11px;
          color: #6366f1;
          background: none;
          border: none;
          cursor: pointer;
          padding: 2px 6px;
          border-radius: 4px;
          transition: background 0.2s;
        }

        .change-btn:hover { background: rgba(99,102,241,0.12); }

        .budget-stats {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
          margin-bottom: 18px;
        }

        .stat-box {
          background: #0f0f13;
          border: 1px solid #1e1e2e;
          border-radius: 10px;
          padding: 12px;
          text-align: center;
        }

        .stat-value {
          font-family: 'JetBrains Mono', monospace;
          font-size: 16px;
          font-weight: 500;
          color: #e2e8f0;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 10px;
          color: #4a4a6a;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .stat-value.spent { color: #f87171; }
        .stat-value.remaining { color: v-bind(status.color); }

        .progress-track {
          background: #1e1e2e;
          border-radius: 99px;
          height: 8px;
          overflow: hidden;
          margin-bottom: 10px;
        }

        .progress-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 0.5s cubic-bezier(0.4,0,0.2,1);
          background: linear-gradient(90deg, #6366f1, #ec4899);
        }

        .progress-fill.warning { background: linear-gradient(90deg, #f97316, #ef4444); }
        .progress-fill.critical { background: #ef4444; }

        .budget-message {
          font-size: 12px;
          color: #64748b;
          text-align: center;
        }

        /* Add expense form */
        .add-form {
          background: #16161f;
          border: 1px solid #1e1e2e;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
        }

        .form-title {
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 16px;
        }

        .input-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }

        .select-field {
          width: 100%;
          background: #0f0f13;
          border: 1px solid #2a2a3d;
          border-radius: 10px;
          padding: 12px 16px;
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          color: #e2e8f0;
          outline: none;
          margin-bottom: 12px;
          cursor: pointer;
          transition: border-color 0.2s;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
        }

        .select-field:focus { border-color: #6366f1; }

        /* Expense list */
        .section-title {
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 12px;
        }

        .expense-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #16161f;
          border: 1px solid #1e1e2e;
          border-radius: 12px;
          padding: 14px 16px;
          margin-bottom: 8px;
          transition: border-color 0.2s;
        }

        .expense-item:hover { border-color: #2a2a3d; }

        .expense-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .expense-icon {
          width: 36px;
          height: 36px;
          background: #0f0f13;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
        }

        .expense-title {
          font-size: 14px;
          font-weight: 600;
          color: #e2e8f0;
          margin-bottom: 2px;
        }

        .expense-meta {
          font-size: 11px;
          color: #4a4a6a;
        }

        .expense-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .expense-amount {
          font-family: 'JetBrains Mono', monospace;
          font-size: 15px;
          font-weight: 500;
          color: #f87171;
        }

        .delete-btn {
          font-family: 'Sora', sans-serif;
          font-size: 11px;
          font-weight: 500;
          padding: 5px 10px;
          background: transparent;
          color: #64748b;
          border: 1px solid #1e1e2e;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .delete-btn:hover {
          background: #ef4444;
          color: #fff;
          border-color: #ef4444;
        }

        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #3f3f5a;
          font-size: 14px;
        }
      `}</style>

      <div className="tracker-root">
        <div className="card">
          {/* Header */}
          <div className="header">
            <div className="header-title">Expense <span>Tracker</span></div>
            <button className="logout-btn" onClick={logout}>Logout</button>
          </div>

          {/* Salary Setup */}
          {salary === 0 ? (
            <div className="salary-setup">
              <h3>Set your monthly salary</h3>
              <input
                className="input-field"
                placeholder="e.g. 50000"
                type="number"
                value={salaryInput}
                onChange={e => setSalaryInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveSalary()}
              />
              <button className="primary-btn" onClick={saveSalary}>Save Salary</button>
            </div>
          ) : (
            <div className="budget-panel">
              <div className="budget-top">
                <span className="budget-label">Monthly Budget</span>
                <button
                  className="change-btn"
                  onClick={() => { localStorage.removeItem('salary'); setSalary(0) }}
                >
                  Change
                </button>
              </div>

              <div className="budget-stats">
                <div className="stat-box">
                  <div className="stat-value">₹{salary.toLocaleString()}</div>
                  <div className="stat-label">Salary</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value spent">₹{total.toLocaleString()}</div>
                  <div className="stat-label">Spent</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value" style={{ color: remaining < 0 ? '#ef4444' : '#22c55e' }}>
                    ₹{remaining.toLocaleString()}
                  </div>
                  <div className="stat-label">Left</div>
                </div>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${percentage >= 90 ? 'critical' : percentage >= 70 ? 'warning' : ''}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="budget-message">
                {percentage >= 90
                  ? `⚠️ ${percentage}% used — almost out of budget!`
                  : percentage >= 70
                  ? `🔶 ${percentage}% used — spend carefully`
                  : `✅ ${percentage}% used — you're doing well`}
              </div>
            </div>
          )}

          {/* Add Expense Form */}
          <div className="add-form">
            <div className="form-title">Add Expense</div>
            <div className="input-row">
              <input
                className="input-field"
                style={{ margin: 0 }}
                placeholder="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
              <input
                className="input-field"
                style={{ margin: 0 }}
                placeholder="Amount"
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addExpense()}
              />
            </div>
            <select
              className="select-field"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
              ))}
            </select>
            <button className="primary-btn" onClick={addExpense} disabled={loading}>
              {loading ? 'Adding...' : '+ Add Expense'}
            </button>
          </div>

          {/* Expense List */}
          {expenses.length > 0 && (
            <>
              <div className="section-title">Recent Expenses</div>
              {expenses.map(e => (
                <div key={e._id} className="expense-item">
                  <div className="expense-left">
                    <div className="expense-icon">{CATEGORY_ICONS[e.category] || '📦'}</div>
                    <div>
                      <div className="expense-title">{e.title}</div>
                      <div className="expense-meta">
                        {e.category} · {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                  </div>
                  <div className="expense-right">
                    <div className="expense-amount">−₹{e.amount.toLocaleString()}</div>
                    <button className="delete-btn" onClick={() => deleteExpense(e._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </>
          )}

          {expenses.length === 0 && (
            <div className="empty-state">No expenses yet. Add your first one above ↑</div>
          )}
        </div>
      </div>
    </>
  )
}

export default Dashboard
