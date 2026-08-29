import { ArrowDownRight, ArrowUpRight, PieChart } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { EntityTable } from '../components/EntityTable'
import { GrowthBarChart } from '../components/GrowthBarChart'
import { MarketShareChart } from '../components/MarketShareChart'
import { RoleComparisonChart } from '../components/RoleComparisonChart'
import { StatTile } from '../components/StatTile'
import { TrendChart } from '../components/TrendChart'
import {
  biggestMovers,
  momGrowthSeries,
  pairByCategory,
  rankByMetric,
  withMarketShare,
  type CategoryPair,
} from '../lib/analytics'
import { fetchEntityMetrics, fetchEntityTotals, fetchPaymentSystemTotals } from '../lib/api'
import { useMonthContext } from '../lib/MonthContext'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS, type PaymentSystem } from '../lib/types'
import { useAsync } from '../lib/useAsync'

function topByTotal(pairs: CategoryPair[], n: number): CategoryPair[] {
  return [...pairs].sort((x, y) => y.a + y.b - (x.a + x.b)).slice(0, n)
}

const CATEGORY_LABELS: Record<PaymentSystem, [string, string]> = {
  UPI: ['Remitter', 'Beneficiary'],
  IMPS: ['Remitter', 'Beneficiary'],
  NETC: ['Issuer', 'Acquirer'],
  NFS: ['Issuer', 'Acquirer'],
  AePS: ['Issuer', 'Acquirer'],
  CTS: ['Presenting', 'Drawee'],
}

const CATEGORY_KEYS: Record<PaymentSystem, [string, string]> = {
  UPI: ['remitter', 'beneficiary'],
  IMPS: ['remitter', 'beneficiary'],
  NETC: ['issuer', 'acquirer'],
  NFS: ['issuer', 'acquirer'],
  AePS: ['issuer', 'acquirer'],
  CTS: ['presenting', 'drawee'],
}

const HAS_SUB_CATEGORY_SPLIT: Record<PaymentSystem, boolean> = {
  UPI: false,
  IMPS: false,
  NETC: false,
  NFS: true,
  AePS: true,
  CTS: false,
}

export function SystemDetail() {
  const { id } = useParams<{ id: string }>()
  const { selectedMonth, months } = useMonthContext()

  const isValidSystem = !!id && PAYMENT_SYSTEMS.includes(id as PaymentSystem)
  // Hooks must run unconditionally every render; fall back to a placeholder
  // system when the route param is invalid so the queries stay disabled
  // (selectedMonth-gated) rather than skipped, and redirect below instead.
  const system = (isValidSystem ? id : PAYMENT_SYSTEMS[0]) as PaymentSystem
  const previousMonth = months.length >= 2 ? months.at(-2)?.monthLabel : undefined

  const { data: totals, loading: totalsLoading } = useAsync(
    () => (selectedMonth && isValidSystem ? fetchEntityTotals(selectedMonth, system) : Promise.resolve(null)),
    [selectedMonth, system, isValidSystem],
  )
  const { data: previousTotals } = useAsync(
    () => (previousMonth && isValidSystem ? fetchEntityTotals(previousMonth, system) : Promise.resolve(null)),
    [previousMonth, system, isValidSystem],
  )
  const { data: metrics, loading: metricsLoading } = useAsync(
    () => (selectedMonth && isValidSystem ? fetchEntityMetrics(selectedMonth, system) : Promise.resolve(null)),
    [selectedMonth, system, isValidSystem],
  )
  const { data: allTotals } = useAsync(() => fetchPaymentSystemTotals(), [])

  if (!isValidSystem) return <Navigate to="/" replace />
  if (!selectedMonth) return <p className="text-ink-secondary">No data uploaded yet.</p>

  const meta = PAYMENT_SYSTEM_META[system]
  const [labelA, labelB] = CATEGORY_LABELS[system]
  const [keyA, keyB] = CATEGORY_KEYS[system]

  const monthlySeries = allTotals
    ? [...new Set(allTotals.map((t) => t.monthLabel))]
        .sort()
        .map((monthLabel) => ({
          monthLabel,
          volume: allTotals.find((t) => t.monthLabel === monthLabel && t.paymentSystem === system)?.volume ?? 0,
        }))
    : []
  const growthData = momGrowthSeries(monthlySeries.map((m) => ({ monthLabel: m.monthLabel, value: m.volume })))

  const roleData = metrics ? topByTotal(pairByCategory(metrics, keyA, keyB, 'volume'), 12) : []
  const top3Pct = totals
    ? withMarketShare(rankByMetric(totals, 'volume'), 'volume')
        .slice(0, 3)
        .reduce((sum, r) => sum + r.sharePct, 0)
    : 0
  const movers = totals && previousTotals ? biggestMovers(totals, previousTotals) : { gainer: null, loser: null }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <meta.icon size={22} strokeWidth={2} style={{ color: meta.color }} aria-hidden="true" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            {system} <span className="font-sans text-base font-normal text-ink-muted">— {meta.fullName}</span>
          </h1>
          <p className="text-sm text-ink-secondary">{meta.description}</p>
        </div>
      </div>

      {totalsLoading || !totals ? (
        <div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />
      ) : totals.length === 0 ? (
        <p className="text-ink-secondary">No {system} data for {selectedMonth}.</p>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <StatTile
              label="Top-3 concentration"
              value={top3Pct}
              unit="%"
              accentColor={meta.color}
              icon={PieChart}
              secondaryLabel="Share of volume held by the 3 largest entities"
            />
            <div className="rounded-lg border border-hairline bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-1.5 text-sm text-ink-secondary">
                <ArrowUpRight size={15} style={{ color: 'var(--delta-good)' }} aria-hidden="true" />
                Biggest gainer
              </div>
              {movers.gainer ? (
                <>
                  <p className="mt-2 truncate text-lg font-semibold text-ink" title={movers.gainer.entityName}>
                    {movers.gainer.entityName}
                  </p>
                  <p className="text-sm" style={{ color: 'var(--delta-good)' }}>
                    +{movers.gainer.delta.pct.toFixed(1)}% vs last month
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-ink-muted">Needs 2+ months of data</p>
              )}
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-1.5 text-sm text-ink-secondary">
                <ArrowDownRight size={15} style={{ color: 'var(--delta-bad)' }} aria-hidden="true" />
                Biggest decliner
              </div>
              {movers.loser ? (
                <>
                  <p className="mt-2 truncate text-lg font-semibold text-ink" title={movers.loser.entityName}>
                    {movers.loser.entityName}
                  </p>
                  <p className="text-sm" style={{ color: 'var(--delta-bad)' }}>
                    {movers.loser.delta.pct.toFixed(1)}% vs last month
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-ink-muted">Needs 2+ months of data</p>
              )}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">Monthly volume</h2>
              {monthlySeries.length < 2 ? (
                <p className="mb-3 text-xs text-ink-muted">Needs 2+ months of data.</p>
              ) : null}
              <TrendChart
                data={monthlySeries.map((m) => ({ monthLabel: m.monthLabel, [system]: m.volume }))}
                series={[{ key: system, label: system, color: meta.color }]}
                height={200}
                compact
              />
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">Month-over-month growth</h2>
              {growthData.length > 0 ? (
                <GrowthBarChart data={growthData} height={200} />
              ) : (
                <p className="text-xs text-ink-muted">Needs 2+ months of data.</p>
              )}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">Market share (volume)</h2>
              <MarketShareChart entities={totals} metric="volume" metricLabel="Lakh" />
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">
                {labelA} vs {labelB} — top entities by volume
              </h2>
              {metricsLoading || !metrics ? (
                <div className="h-64 animate-pulse rounded bg-plane" />
              ) : (
                <RoleComparisonChart data={roleData} aLabel={labelA} bLabel={labelB} />
              )}
            </div>
          </section>

          {HAS_SUB_CATEGORY_SPLIT[system] && metrics ? (
            <section className="rounded-lg border border-hairline bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-ink-secondary">
                Payment vs cash withdrawal — top entities by volume
              </h2>
              <RoleComparisonChart
                data={topByTotal(
                  pairByCategory(
                    metrics.map((m) => ({ ...m, category: m.subCategory ?? '' })),
                    'payment',
                    'cash_withdrawal',
                    'volume',
                  ),
                  12,
                )}
                aLabel="Payment"
                bLabel="Cash withdrawal"
              />
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-lg font-semibold text-ink">All entities</h2>
            <EntityTable rows={totals} />
          </section>
        </>
      )}
    </div>
  )
}
