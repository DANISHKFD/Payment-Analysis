import type { LucideIcon } from 'lucide-react'
import type { Delta } from '../lib/analytics'
import { formatCompact } from '../lib/format'
import { Sparkline } from './Sparkline'

interface StatTileProps {
  label: string
  value: number
  unit?: string
  secondaryLabel?: string
  delta?: Delta | null
  deltaPeriodLabel?: string
  /** Whether an increase counts as good news (default true). */
  upIsGood?: boolean
  accentColor?: string
  icon?: LucideIcon
  trend?: number[]
  /** Set when the tile itself is the clickable surface (e.g. wrapped in a Link) — earns hover feedback. */
  interactive?: boolean
}

export function StatTile({
  label,
  value,
  unit,
  secondaryLabel,
  delta,
  deltaPeriodLabel = 'vs last month',
  upIsGood = true,
  accentColor,
  icon: Icon,
  trend,
  interactive = false,
}: StatTileProps) {
  const deltaIsGood = delta ? (delta.absolute >= 0) === upIsGood : null

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-hairline bg-surface p-5 shadow-sm ${
        interactive ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md' : ''
      }`}
    >
      {accentColor ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 opacity-70"
          style={{ backgroundColor: accentColor }}
        />
      ) : null}

      <div className="flex items-start justify-between">
        <p className="text-sm text-ink-secondary">{label}</p>
        {Icon ? (
          <Icon
            size={16}
            strokeWidth={2}
            style={{ color: accentColor ?? 'var(--text-muted)' }}
            aria-hidden="true"
          />
        ) : null}
      </div>

      <p className="mt-2 text-3xl font-semibold text-ink">
        {formatCompact(value)}
        {unit ? <span className="ml-1 text-lg font-normal text-ink-secondary">{unit}</span> : null}
      </p>

      <div className="mt-1 flex items-center justify-between gap-2">
        {delta ? (
          <p className="text-sm" style={{ color: deltaIsGood ? 'var(--delta-good)' : 'var(--delta-bad)' }}>
            {delta.absolute >= 0 ? '+' : ''}
            {delta.pct.toFixed(1)}% <span className="text-ink-muted">{deltaPeriodLabel}</span>
          </p>
        ) : (
          <p className="text-sm text-ink-muted">No prior month to compare</p>
        )}
        {trend && trend.length >= 2 ? <Sparkline values={trend} color={accentColor ?? 'var(--series-1)'} /> : null}
      </div>

      {secondaryLabel ? <p className="mt-2 text-xs text-ink-muted">{secondaryLabel}</p> : null}
    </div>
  )
}
