import ExpenseItem from './ExpenseItem'

export default function ExpenseList({ expenses, onDelete, isFiltered = false }) {
  if (expenses.length === 0) {
    return <p className="empty">{isFiltered ? 'No expenses in this category.' : 'No expenses yet. Add your first one above.'}</p>
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        <ExpenseItem key={expense.id} expense={expense} onDelete={onDelete} />
      ))}
    </ul>
  )
}
