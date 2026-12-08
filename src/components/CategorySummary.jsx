export default function CategorySummary({ expenses }) {
  if (expenses.length === 0) {
    return null
  }

  const totals = {}
  for (const expense of expenses) {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount
  }

  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1])
  const grandTotal = rows.reduce((sum, [, amount]) => sum + amount, 0)

  return (
    <div className="category-summary">
      <h3>By category</h3>
      <ul>
        {rows.map(([category, amount]) => (
          <li key={category}>
            <span>{category} ({Math.round((amount / grandTotal) * 100)}%)</span>
            <strong>${amount.toFixed(2)}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
