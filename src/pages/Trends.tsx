import { useState } from 'react'
import { TrendChart, type TrendSeries } from '../components/TrendChart'
import { fetchPaymentSystemTotals } from '../lib/api'
import type { Metric } from '../lib/analytics'
import { PAYMENT_SYSTEMS, type PaymentSystem } from '../lib/types'
import { useAsync } from '../lib/useAsync'

const SERIES_COLORS: Record<PaymentSystem, string> = {
  UPI: 'var(--series-1)',
  IMPS: 'var(--series-2)',
  NETC: 'var(--series-3)',
  NFS: 'var(--series-4)',
  AePS: 'var(--series-5)',
  CTS: 'var(--series-6)',
}

export function Trends() {
  const [metric, setMetric] = useState<Metric>('volume')
  const { data: totals, loading } = useAsync(() => fetchPaymentSystemTotals(), [])

  const months = totals ? [...new Set(totals.map((t) => t.monthLabel))].sort() : []
  const chartData = months.map((monthLabel) => {
    const row: Record<string, number | string> = { monthLabel }
    for (const sys of PAYMENT_SYSTEMS) {
      const match = totals?.find((t) => t.monthLabel === monthLabel && t.paymentSystem === sys)
      row[sys] = match ? match[metric] : 0
    }
    return row
  })

  const series: TrendSeries[] = PAYMENT_SYSTEMS.map((sys) => ({
    key: sys,
    label: sys,
    color: SERIES_COLORS[sys],
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">Trends</h1>
          <p className="text-sm text-ink-secondary">Volume and value over time, by payment system</p>
        </div>
        <div className="flex rounded-md border border-hairline p-0.5 text-xs">
          {(['volume', 'value'] as Metric[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              aria-pressed={metric === m}
              className={`rounded px-3 py-1.5 capitalize transition-colors ${
                metric === m ? 'bg-plane text-ink' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {loading || !totals ? (
        <div className="h-80 animate-pulse rounded-lg border border-hairline bg-surface" />
      ) : months.length === 0 ? (
        <p className="text-ink-secondary">No data uploaded yet.</p>
      ) : (
        <div className="rounded-lg border border-hairline bg-surface p-4">
          {months.length < 2 ? (
            <p className="mb-3 text-sm text-ink-muted">
              Only one month uploaded so far — trends will fill in as more months are added.
            </p>
          ) : null}
          <TrendChart data={chartData} series={series} />
        </div>
      )}
    </div>
  )
}
