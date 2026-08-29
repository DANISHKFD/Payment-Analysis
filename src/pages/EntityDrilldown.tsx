import { useEffect, useState } from 'react'
import { RankedBarChart } from '../components/RankedBarChart'
import { entityStanding, type EntitySystemStanding } from '../lib/analytics'
import { fetchDistinctEntityNames, fetchEntityTotals } from '../lib/api'
import { formatNumber } from '../lib/format'
import { useMonthContext } from '../lib/MonthContext'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS, type PaymentSystem } from '../lib/types'
import { useAsync } from '../lib/useAsync'

type StandingBySystem = Partial<Record<PaymentSystem, EntitySystemStanding>>

async function fetchStandingAcrossSystems(monthLabel: string, entityName: string): Promise<StandingBySystem> {
  const perSystem = await Promise.all(PAYMENT_SYSTEMS.map((sys) => fetchEntityTotals(monthLabel, sys)))
  const result: StandingBySystem = {}
  PAYMENT_SYSTEMS.forEach((sys, i) => {
    result[sys] = entityStanding(perSystem[i], entityName)
  })
  return result
}

export function EntityDrilldown() {
  const { selectedMonth } = useMonthContext()
  const [query, setQuery] = useState('')
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null)

  const { data: entityNames } = useAsync(
    () => (selectedMonth ? fetchDistinctEntityNames(selectedMonth) : Promise.resolve([])),
    [selectedMonth],
  )
  const { data: standing, loading } = useAsync(
    () =>
      selectedMonth && selectedEntity
        ? fetchStandingAcrossSystems(selectedMonth, selectedEntity)
        : Promise.resolve(null),
    [selectedMonth, selectedEntity],
  )

  useEffect(() => {
    setSelectedEntity(null)
  }, [selectedMonth])

  if (!selectedMonth) return <p className="text-ink-secondary">No data uploaded yet.</p>

  const present = standing
    ? PAYMENT_SYSTEMS.filter((sys) => (standing[sys]?.rank ?? null) !== null)
    : []
  const shareData = present.map((sys) => ({
    entityName: sys,
    value: standing![sys]!.sharePct,
    color: PAYMENT_SYSTEM_META[sys].color,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Entity drilldown</h1>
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
          className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-shadow focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <datalist id="entity-options">
          {(entityNames ?? []).map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform duration-150 hover:opacity-90 active:scale-95"
        >
          View
        </button>
      </form>

      {selectedEntity ? (
        loading || !standing ? (
          <div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />
        ) : present.length === 0 ? (
          <p className="text-ink-secondary">
            No data found for "{selectedEntity}" in {selectedMonth}. Try a name from the suggestions.
          </p>
        ) : (
          <div className="space-y-6">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-1 text-sm font-medium text-ink-secondary">
                {selectedEntity} — market share by system
              </h2>
              <p className="mb-3 text-xs text-ink-muted">
                Share of that system's total volume — comparable across systems even though raw
                transaction counts aren't.
              </p>
              <RankedBarChart data={shareData} metricLabel="Share of volume (%)" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {present.map((sys) => {
                const meta = PAYMENT_SYSTEM_META[sys]
                const Icon = meta.icon
                const s = standing[sys]!
                return (
                  <div
                    key={sys}
                    className="rounded-lg border border-hairline bg-surface p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <Icon size={16} strokeWidth={2} style={{ color: meta.color }} aria-hidden="true" />
                      <h3 className="text-sm font-semibold text-ink">{sys}</h3>
                      <span className="ml-auto rounded-full bg-plane px-2 py-0.5 text-xs font-medium text-ink-secondary">
                        #{s.rank} of {s.totalEntities}
                      </span>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="text-xs text-ink-muted">Volume</dt>
                        <dd className="tabular-nums text-ink">{formatNumber(s.volume, 2)} Lakh</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Value</dt>
                        <dd className="tabular-nums text-ink">₹{formatNumber(s.value, 2)} Cr</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs text-ink-muted">Share of system volume</dt>
                        <dd className="tabular-nums text-ink">{s.sharePct.toFixed(2)}%</dd>
                      </div>
                    </dl>
                  </div>
                )
              })}
            </div>
          </div>
        )
      ) : (
        <p className="text-ink-secondary">Search for an entity to see its standing across all six payment systems.</p>
      )}
    </div>
  )
}
