import { Link } from 'react-router-dom'
import { EntityTable } from '../components/EntityTable'
import { MarketShareChart } from '../components/MarketShareChart'
import { RailBoard } from '../components/RailBoard'
import { RankedBarChart } from '../components/RankedBarChart'
import { StatTile } from '../components/StatTile'
import { momDelta, rankByMetric } from '../lib/analytics'
import { fetchEntityTotals, fetchPaymentSystemTotals } from '../lib/api'
import { formatNumber } from '../lib/format'
import { useMonthContext } from '../lib/MonthContext'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS } from '../lib/types'
import { useAsync } from '../lib/useAsync'

export function Overview() {
  const { selectedMonth, months } = useMonthContext()
  const { data: allTotals, loading: totalsLoading } = useAsync(() => fetchPaymentSystemTotals(), [])
  const { data: upiEntities, loading: upiLoading } = useAsync(
    () => (selectedMonth ? fetchEntityTotals(selectedMonth, 'UPI') : Promise.resolve([])),
    [selectedMonth],
  )

  if (!selectedMonth) {
    return (
      <p className="text-ink-secondary">
        No data uploaded yet. Head to <Link to="/upload" className="text-primary underline">Upload</Link>{' '}
        to add the first month.
      </p>
    )
  }

  const previousMonth = months.length >= 2 ? months.at(-2)?.monthLabel : undefined

  const volumeBySystem = allTotals
    ? PAYMENT_SYSTEMS.map((sys) => ({
        system: sys,
        value: allTotals.find((t) => t.monthLabel === selectedMonth && t.paymentSystem === sys)?.volume ?? 0,
        color: PAYMENT_SYSTEM_META[sys].color,
        icon: PAYMENT_SYSTEM_META[sys].icon,
      })).sort((a, b) => b.value - a.value)
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Overview</h1>
        <p className="text-sm text-ink-secondary">{selectedMonth}</p>
      </div>

      <section aria-label="Payment system totals" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {totalsLoading || !allTotals
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-lg border border-hairline bg-surface" />
            ))
          : PAYMENT_SYSTEMS.map((sys) => {
              const meta = PAYMENT_SYSTEM_META[sys]
              const current = allTotals.find((t) => t.monthLabel === selectedMonth && t.paymentSystem === sys)
              const previous = previousMonth
                ? allTotals.find((t) => t.monthLabel === previousMonth && t.paymentSystem === sys)
                : undefined
              const history = allTotals
                .filter((t) => t.paymentSystem === sys && t.monthLabel <= selectedMonth)
                .sort((a, b) => a.monthLabel.localeCompare(b.monthLabel))
                .map((t) => t.volume)

              return (
                <Link key={sys} to={`/system/${sys}`} className="block">
                  <StatTile
                    label={sys}
                    value={current?.volume ?? 0}
                    unit="Lakh"
                    delta={momDelta(current?.volume ?? 0, previous?.volume)}
                    accentColor={meta.color}
                    icon={meta.icon}
                    trend={history}
                    secondaryLabel={current ? `₹${formatNumber(current.value, 0)} Cr value` : 'No data'}
                    interactive
                  />
                </Link>
              )
            })}
      </section>

      {allTotals && volumeBySystem.some((s) => s.value > 0) ? (
        <section aria-label="Volume by payment system">
          <h2 className="mb-1 text-sm font-medium text-ink-secondary">The rails, this month</h2>
          <p className="mb-3 text-xs text-ink-muted">
            Six rails, six different jobs — a UPI transfer and a cheque clearance aren't directly comparable,
            but relative scale still tells a story about where the money moves.
          </p>
          <RailBoard data={volumeBySystem} unit="Lakh" />
        </section>
      ) : null}

      <section aria-label="UPI top entities">
        <h2 className="mb-3 text-lg font-semibold text-ink">Top entities — UPI, by remitter+beneficiary volume</h2>
        {upiLoading || !upiEntities ? (
          <div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />
        ) : upiEntities.length === 0 ? (
          <p className="text-ink-secondary">No UPI data for {selectedMonth}.</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h3 className="mb-3 text-sm font-medium text-ink-secondary">Market share (volume)</h3>
              <MarketShareChart entities={upiEntities} metric="volume" metricLabel="Lakh txns" />
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h3 className="mb-3 text-sm font-medium text-ink-secondary">Top 10 by volume</h3>
              <RankedBarChart
                data={rankByMetric(upiEntities, 'volume')
                  .slice(0, 10)
                  .map((e) => ({ entityName: e.entityName, value: e.volume }))}
                metricLabel="Volume (Lakh)"
              />
            </div>
          </div>
        )}
        {upiEntities && upiEntities.length > 0 ? (
          <div className="mt-4">
            <EntityTable rows={upiEntities} />
          </div>
        ) : null}
      </section>
    </div>
  )
}
