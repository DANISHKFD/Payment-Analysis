import { useEffect, useState } from 'react'
import { RankedBarChart } from '../components/RankedBarChart'
import { fetchDistinctEntityNames, fetchEntityAcrossSystems } from '../lib/api'
import { formatNumber } from '../lib/format'
import { useMonthContext } from '../lib/MonthContext'
import { useAsync } from '../lib/useAsync'

export function EntityDrilldown() {
  const { selectedMonth } = useMonthContext()
  const [query, setQuery] = useState('')
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null)

  const { data: entityNames } = useAsync(
    () => (selectedMonth ? fetchDistinctEntityNames(selectedMonth) : Promise.resolve([])),
    [selectedMonth],
  )
  const { data: crossSystem, loading } = useAsync(
    () =>
      selectedMonth && selectedEntity
        ? fetchEntityAcrossSystems(selectedMonth, selectedEntity)
        : Promise.resolve([]),
    [selectedMonth, selectedEntity],
  )

  useEffect(() => {
    setSelectedEntity(null)
  }, [selectedMonth])

  if (!selectedMonth) return <p className="text-ink-secondary">No data uploaded yet.</p>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Entity drilldown</h1>
        <p className="text-sm text-ink-secondary">{selectedMonth}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (query.trim()) setSelectedEntity(query.trim())
        }}
        className="flex max-w-md gap-2"
      >
        <input
          list="entity-options"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a bank or entity…"
          className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-series-1"
        />
        <datalist id="entity-options">
          {(entityNames ?? []).map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <button
          type="submit"
          className="rounded-md bg-series-1 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          View
        </button>
      </form>

      {selectedEntity ? (
        loading || !crossSystem ? (
          <div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />
        ) : crossSystem.length === 0 ? (
          <p className="text-ink-secondary">
            No data found for “{selectedEntity}” in {selectedMonth}. Try a name from the suggestions.
          </p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">
                {selectedEntity} — volume by system (Lakh)
              </h2>
              <RankedBarChart
                data={crossSystem.map((r) => ({ entityName: r.paymentSystem, value: r.volume }))}
                metricLabel="Volume (Lakh)"
              />
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">Value by system (₹ Crore)</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-secondary">
                    <th className="py-2">System</th>
                    <th className="py-2 text-right">Volume (Lakh)</th>
                    <th className="py-2 text-right">Value (₹ Cr)</th>
                  </tr>
                </thead>
                <tbody>
                  {crossSystem.map((r) => (
                    <tr key={r.paymentSystem} className="border-b border-hairline last:border-0">
                      <td className="py-2 text-ink">{r.paymentSystem}</td>
                      <td className="tabular-nums py-2 text-right text-ink-secondary">
                        {formatNumber(r.volume, 2)}
                      </td>
                      <td className="tabular-nums py-2 text-right text-ink-secondary">
                        {formatNumber(r.value, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <p className="text-ink-secondary">Search for an entity to see its activity across all six payment systems.</p>
      )}
    </div>
  )
}
