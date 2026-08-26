import { Navigate, useParams } from 'react-router-dom'
import { EntityTable } from '../components/EntityTable'
import { MarketShareChart } from '../components/MarketShareChart'
import { RoleComparisonChart } from '../components/RoleComparisonChart'
import { pairByCategory, type CategoryPair } from '../lib/analytics'
import { fetchEntityMetrics, fetchEntityTotals } from '../lib/api'
import { useMonthContext } from '../lib/MonthContext'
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
  const { selectedMonth } = useMonthContext()

  const isValidSystem = !!id && PAYMENT_SYSTEMS.includes(id as PaymentSystem)
  // Hooks must run unconditionally every render; fall back to a placeholder
  // system when the route param is invalid so the queries stay disabled
  // (selectedMonth-gated) rather than skipped, and redirect below instead.
  const system = (isValidSystem ? id : PAYMENT_SYSTEMS[0]) as PaymentSystem

  const { data: totals, loading: totalsLoading } = useAsync(
    () => (selectedMonth && isValidSystem ? fetchEntityTotals(selectedMonth, system) : Promise.resolve(null)),
    [selectedMonth, system, isValidSystem],
  )
  const { data: metrics, loading: metricsLoading } = useAsync(
    () => (selectedMonth && isValidSystem ? fetchEntityMetrics(selectedMonth, system) : Promise.resolve(null)),
    [selectedMonth, system, isValidSystem],
  )

  if (!isValidSystem) return <Navigate to="/" replace />
  if (!selectedMonth) return <p className="text-ink-secondary">No data uploaded yet.</p>

  const [labelA, labelB] = CATEGORY_LABELS[system]
  const [keyA, keyB] = CATEGORY_KEYS[system]

  const roleData = metrics ? topByTotal(pairByCategory(metrics, keyA, keyB, 'volume'), 12) : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">{system}</h1>
        <p className="text-sm text-ink-secondary">{selectedMonth}</p>
      </div>

      {totalsLoading || !totals ? (
        <div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />
      ) : totals.length === 0 ? (
        <p className="text-ink-secondary">No {system} data for {selectedMonth}.</p>
      ) : (
        <>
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
