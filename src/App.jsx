import { useEffect, useState } from 'react'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import CategorySummary from './components/CategorySummary'

const STORAGE_KEY = 'expenses'

function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses)
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [monthFilter, setMonthFilter] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  }, [expenses])

  function handleAdd(expense) {
    const newExpense = { ...expense, id: crypto.randomUUID() }
    setExpenses([newExpense, ...expenses])
  }

  function handleDelete(id) {
    setExpenses(expenses.filter((expense) => expense.id !== id))
  }

  function handleClearAll() {
    if (window.confirm('Delete all expenses? This cannot be undone.')) {
      setExpenses([])
    }
  }

  const categories = [...new Set(expenses.map((expense) => expense.category))].sort()
  const isFiltered = categoryFilter !== 'All' || monthFilter !== ''
  const visibleExpenses = expenses.filter((expense) => {
    const matchesCategory = categoryFilter === 'All' || expense.category === categoryFilter
    const matchesMonth = monthFilter === '' || expense.date.slice(0, 7) === monthFilter
    return matchesCategory && matchesMonth
  })
  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <main>
      <h1>Expense Tracker</h1>
      <section className="card">
        <h2>New expense</h2>
        <ExpenseForm onAdd={handleAdd} />
      </section>
      <section className="card">
        <h2>Your expenses</h2>
        <div className="expense-filter">
          <label htmlFor="category-filter">Filter by category</label>
          <select id="category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="All">All categories</option>
            {[...new Set([...categories, ...(categoryFilter === 'All' ? [] : [categoryFilter])])].map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div className="expense-filter">
          <label htmlFor="month-filter">Filter by month</label>
          <input id="month-filter" type="month" value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} />
          {isFiltered && (
            <button type="button" onClick={() => { setCategoryFilter('All'); setMonthFilter('') }}>
              Reset filters
            </button>
          )}
        </div>
        <ExpenseList expenses={visibleExpenses} onDelete={handleDelete} isFiltered={isFiltered} />
        {expenses.length > 0 && (
          <button className="clear-btn" onClick={handleClearAll}>
            Clear all expenses
          </button>
        )}
        <CategorySummary expenses={visibleExpenses} />
        <p className="total">
          {isFiltered ? 'Filtered total' : 'Total'}: <strong>${total.toFixed(2)}</strong>
        </p>
      </section>
    </main>
  )
}
