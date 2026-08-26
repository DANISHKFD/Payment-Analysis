import { Link } from 'react-router-dom'
import { EntityTable } from '../components/EntityTable'
import { MarketShareChart } from '../components/MarketShareChart'
import { RankedBarChart } from '../components/RankedBarChart'
import { momDelta, rankByMetric } from '../lib/analytics'
import { fetchEntityTotals, fetchPaymentSystemTotals } from '../lib/api'
import { formatNumber } from '../lib/format'
import { useMonthContext } from '../lib/MonthContext'
import { PAYMENT_SYSTEMS } from '../lib/types'
import { useAsync } from '../lib/useAsync'
import { StatTile } from '../components/StatTile'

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
        No data uploaded yet. Head to <Link to="/upload" className="text-series-1 underline">Upload</Link>{' '}
        to add the first month.
      </p>
    )
  }

  const previousMonth = months.length >= 2 ? months.at(-2)?.monthLabel : undefined

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">Overview</h1>
        <p className="text-sm text-ink-secondary">{selectedMonth}</p>
      </div>

      <section aria-label="Payment system totals" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {totalsLoading || !allTotals
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-lg border border-hairline bg-surface" />
            ))
          : PAYMENT_SYSTEMS.map((sys) => {
              const current = allTotals.find((t) => t.monthLabel === selectedMonth && t.paymentSystem === sys)
              const previous = previousMonth
                ? allTotals.find((t) => t.monthLabel === previousMonth && t.paymentSystem === sys)
                : undefined
              return (
                <Link key={sys} to={`/system/${sys}`}>
                  <StatTile
                    label={sys}
                    value={current?.volume ?? 0}
                    unit="Lakh"
                    delta={momDelta(current?.volume ?? 0, previous?.volume)}
                    secondaryLabel={
                      current ? `₹${formatNumber(current.value, 0)} Cr value` : 'No data'
                    }
                  />
                </Link>
              )
            })}
      </section>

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
