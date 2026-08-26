import type { Delta } from '../lib/analytics'
import { formatCompact } from '../lib/format'

interface StatTileProps {
  label: string
  value: number
  unit?: string
  secondaryLabel?: string
  delta?: Delta | null
  deltaPeriodLabel?: string
  /** Whether an increase counts as good news (default true). */
  upIsGood?: boolean
}

export function StatTile({
  label,
  value,
  unit,
  secondaryLabel,
  delta,
  deltaPeriodLabel = 'vs last month',
  upIsGood = true,
}: StatTileProps) {
  const deltaIsGood = delta ? (delta.absolute >= 0) === upIsGood : null

  return (
    <div className="rounded-lg border border-hairline bg-surface p-5">
      <p className="text-sm text-ink-secondary">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">
        {formatCompact(value)}
        {unit ? <span className="ml-1 text-lg font-normal text-ink-secondary">{unit}</span> : null}
      </p>
      {delta ? (
        <p
          className="mt-1 text-sm"
          style={{ color: deltaIsGood ? 'var(--delta-good)' : 'var(--delta-bad)' }}
        >
          {delta.absolute >= 0 ? '+' : ''}
          {delta.pct.toFixed(1)}% <span className="text-ink-muted">{deltaPeriodLabel}</span>
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink-muted">No prior month to compare</p>
      )}
      {secondaryLabel ? <p className="mt-2 text-xs text-ink-muted">{secondaryLabel}</p> : null}
    </div>
  )
}
