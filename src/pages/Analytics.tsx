import { useState } from 'react'
import { MuiChartsThemeProvider } from '../components/mui/MuiChartsThemeProvider'
import { SystemTrendLineChart } from '../components/mui/SystemTrendLineChart'
import { VolumeBySystemBarChart } from '../components/mui/VolumeBySystemBarChart'
import type { Metric } from '../lib/analytics'
import { fetchPaymentSystemTotals } from '../lib/api'
import { useMonthContext } from '../lib/MonthContext'
import { PAYMENT_SYSTEMS, type PaymentSystem } from '../lib/types'
import { useAsync } from '../lib/useAsync'

const METRIC_LABEL: Record<Metric, string> = {
  volume: 'Volume (Lakh)',
  value: 'Value (₹ Crore)',
}

export function Analytics() {
  const { selectedMonth } = useMonthContext()
  const [metric, setMetric] = useState<Metric>('volume')
  const [system, setSystem] = useState<PaymentSystem>('UPI')
  const { data: totals, loading } = useAsync(() => fetchPaymentSystemTotals(), [])

  const barData = totals
    ? PAYMENT_SYSTEMS.map((sys) => ({
        system: sys,
        value: totals.find((t) => t.monthLabel === selectedMonth && t.paymentSystem === sys)?.[metric] ?? 0,
      }))
    : []

  const lineData = totals
    ? [...new Set(totals.map((t) => t.monthLabel))]
        .sort()
        .map((month) => ({
          month,
          value: totals.find((t) => t.monthLabel === month && t.paymentSystem === system)?.[metric] ?? 0,
        }))
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Analytics</h1>
          <p className="text-sm text-ink-secondary">
            Built with MUI X Charts — {selectedMonth ?? 'no data uploaded yet'}
          </p>
        </div>
        <div className="flex items-center gap-2">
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
      </div>

      {!selectedMonth ? (
        <p className="text-ink-secondary">No data uploaded yet.</p>
      ) : loading || !totals ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-lg border border-hairline bg-surface" />
          <div className="h-80 animate-pulse rounded-lg border border-hairline bg-surface" />
        </div>
      ) : (
        <MuiChartsThemeProvider>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">
                {METRIC_LABEL[metric]} by payment system — {selectedMonth}
              </h2>
              <VolumeBySystemBarChart data={barData} seriesLabel={METRIC_LABEL[metric]} />
            </div>

            <div className="rounded-lg border border-hairline bg-surface p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-ink-secondary">{METRIC_LABEL[metric]} trend</h2>
                <select
                  value={system}
                  onChange={(e) => setSystem(e.target.value as PaymentSystem)}
                  className="rounded-md border border-hairline bg-surface px-2 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {PAYMENT_SYSTEMS.map((sys) => (
                    <option key={sys} value={sys}>
                      {sys}
                    </option>
                  ))}
                </select>
              </div>
              {lineData.length < 2 ? (
                <p className="mb-3 text-xs text-ink-muted">
                  Only one month uploaded so far — the trend will fill in as more months are added.
                </p>
              ) : null}
              <SystemTrendLineChart data={lineData} seriesLabel={`${system} — ${METRIC_LABEL[metric]}`} />
            </div>
          </div>
        </MuiChartsThemeProvider>
      )}
    </div>
  )
}
