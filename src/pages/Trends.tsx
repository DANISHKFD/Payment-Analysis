import { useState } from 'react'
import { GrowthBarChart } from '../components/GrowthBarChart'
import { TrendChart } from '../components/TrendChart'
import type { Metric } from '../lib/analytics'
import { momDelta, momGrowthSeries } from '../lib/analytics'
import { fetchPaymentSystemTotals } from '../lib/api'
import { formatCompact } from '../lib/format'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS, type PaymentSystem } from '../lib/types'
import { useAsync } from '../lib/useAsync'

export function Trends() {
  const [metric, setMetric] = useState<Metric>('volume')
  const { data: totals, loading } = useAsync(() => fetchPaymentSystemTotals(), [])

  const months = totals ? [...new Set(totals.map((t) => t.monthLabel))].sort() : []

  function seriesFor(sys: PaymentSystem) {
    return months.map((monthLabel) => {
      const match = totals?.find((t) => t.monthLabel === monthLabel && t.paymentSystem === sys)
      return { monthLabel, [sys]: match ? match[metric] : 0 }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Trends</h1>
          <p className="text-sm text-ink-secondary">Volume and value over time, by payment system</p>
        </div>
        <div className="flex rounded-md border border-hairline p-0.5 text-xs">
          {(['volume', 'value'] as Metric[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              aria-pressed={metric === m}
              className={`rounded px-3 py-1.5 capitalize transition-colors duration-150 ${
                metric === m ? 'bg-plane text-ink' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {loading || !totals ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-lg border border-hairline bg-surface" />
          ))}
        </div>
      ) : months.length === 0 ? (
        <p className="text-ink-secondary">No data uploaded yet.</p>
      ) : (
        <>
          {months.length < 2 ? (
            <p className="rounded-md border border-hairline bg-surface px-4 py-3 text-sm text-ink-muted">
              Only one month uploaded so far — each chart will fill in as more months are added.
            </p>
          ) : null}

          <p className="text-xs text-ink-muted">
            Each system gets its own scale: UPI's volume runs orders of magnitude above NETC's, so a
            single shared axis would flatten the smaller systems into an invisible line.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {PAYMENT_SYSTEMS.map((sys) => {
              const meta = PAYMENT_SYSTEM_META[sys]
              const Icon = meta.icon
              const data = seriesFor(sys)
              const growthData = momGrowthSeries(data.map((d) => ({ monthLabel: d.monthLabel, value: Number(d[sys]) })))
              const latest = totals.find((t) => t.monthLabel === months.at(-1) && t.paymentSystem === sys)
              const previous =
                months.length >= 2
                  ? totals.find((t) => t.monthLabel === months.at(-2) && t.paymentSystem === sys)
                  : undefined
              const delta = momDelta(latest?.[metric] ?? 0, previous?.[metric])
              const deltaGood = delta ? delta.absolute >= 0 : null

              return (
                <div key={sys} className="rounded-lg border border-hairline bg-surface p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={16} strokeWidth={2} style={{ color: meta.color }} aria-hidden="true" />
                      <h2 className="text-sm font-semibold text-ink">{sys}</h2>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-sm font-medium text-ink">
                        {formatCompact(latest?.[metric] ?? 0)}
                      </p>
                      {delta ? (
                        <p
                          className="text-xs"
                          style={{ color: deltaGood ? 'var(--delta-good)' : 'var(--delta-bad)' }}
                        >
                          {delta.absolute >= 0 ? '+' : ''}
                          {delta.pct.toFixed(1)}%
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <TrendChart
                    data={data}
                    series={[{ key: sys, label: sys, color: meta.color }]}
                    height={160}
                    compact
                  />
                  <p className="mt-3 mb-1 text-xs font-medium text-ink-secondary">Month-over-month growth</p>
                  {growthData.length > 0 ? (
                    <GrowthBarChart data={growthData} height={120} compact />
                  ) : (
                    <p className="text-xs text-ink-muted">Needs 2+ months of data.</p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
