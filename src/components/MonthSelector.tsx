import { useMonthContext } from '../lib/MonthContext'

export function MonthSelector() {
  const { months, selectedMonth, setSelectedMonth, loading } = useMonthContext()

  if (loading) return <span className="text-sm text-ink-muted">Loading months…</span>
  if (months.length === 0) return <span className="text-sm text-ink-muted">No data uploaded yet</span>

  return (
    <select
      value={selectedMonth ?? ''}
      onChange={(e) => setSelectedMonth(e.target.value)}
      className="min-h-9 rounded-md border border-hairline bg-surface px-2 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary [@media(pointer:coarse)]:min-h-11"
    >
      {[...months].reverse().map((m) => (
        <option key={m.id} value={m.monthLabel}>
          {m.monthLabel}
        </option>
      ))}
    </select>
  )
}
