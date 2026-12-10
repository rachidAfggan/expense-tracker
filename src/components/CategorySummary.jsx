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
        {rows.map(([category, amount]) => {
          const share = grandTotal > 0 ? (amount / grandTotal) * 100 : 0

          return (
            <li key={category} style={{ flexWrap: 'wrap', gap: '0.25rem 0.5rem' }}>
              <span>{category} ({Math.round(share)}%)</span>
              <strong>${amount.toFixed(2)}</strong>
              <svg aria-hidden="true" width="100%" height="6">
                <rect width="100%" height="6" rx="3" fill="var(--border)" />
                <rect width={`${share}%`} height="6" rx="3" fill="var(--primary)" />
              </svg>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
