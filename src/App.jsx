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
  const [sortBy, setSortBy] = useState('added')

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
  const sortedExpenses = [...visibleExpenses].sort((a, b) => {
    if (sortBy === 'date-desc') return b.date.localeCompare(a.date)
    if (sortBy === 'date-asc') return a.date.localeCompare(b.date)
    if (sortBy === 'amount-desc') return b.amount - a.amount
    if (sortBy === 'amount-asc') return a.amount - b.amount
    return 0
  })
  function handleExport() {
    const escape = (value) => `"${String(value).replace(/"/g, '""')}"`
    const rows = [['Date', 'Title', 'Category', 'Amount']].concat(
      sortedExpenses.map((expense) => [expense.date, expense.title, expense.category, expense.amount.toFixed(2)])
    )
    const csv = rows.map((row) => row.map(escape).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  useEffect(() => {
    document.title = expenses.length > 0 ? `Expense Tracker (${expenses.length})` : 'Expense Tracker'
  }, [expenses.length])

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
        <div className="expense-filter">
          <label htmlFor="sort-by">Sort by</label>
          <select id="sort-by" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="added">Recently added</option>
            <option value="date-desc">Date: newest first</option>
            <option value="date-asc">Date: oldest first</option>
            <option value="amount-desc">Amount: highest first</option>
            <option value="amount-asc">Amount: lowest first</option>
          </select>
        </div>
        {isFiltered && (
          <p className="result-count">
            Showing {sortedExpenses.length} of {expenses.length} expenses
          </p>
        )}
        <ExpenseList expenses={sortedExpenses} onDelete={handleDelete} isFiltered={isFiltered} />
        {sortedExpenses.length > 0 && (
          <button type="button" className="export-btn" onClick={handleExport}>
            Export CSV
          </button>
        )}
        {expenses.length > 0 && (
          <button className="clear-btn" onClick={handleClearAll}>
            Clear all expenses
          </button>
        )}
        <CategorySummary expenses={visibleExpenses} />
        <p className="total">
          {isFiltered ? 'Filtered total' : 'Total'}: <strong>${total.toFixed(2)}</strong>
        </p>
        {visibleExpenses.length > 0 && (
          <p className="result-count">Average per expense: ${(total / visibleExpenses.length).toFixed(2)}</p>
        )}
      </section>
    </main>
  )
}
