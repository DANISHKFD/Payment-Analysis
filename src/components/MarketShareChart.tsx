import { topNWithOther, withMarketShare, type Metric } from '../lib/analytics'
import { formatNumber } from '../lib/format'

const SEGMENT_COLORS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
  'var(--series-8)',
]

interface Entity {
  entityName: string
  volume: number
  value: number
}

interface MarketShareChartProps {
  entities: Entity[]
  metric: Metric
  metricLabel: string
}

/**
 * Part-to-whole across hundreds of entities: fold to top-7 + "Other" so the
 * stacked bar never needs more series than the categorical palette safely
 * supports (dataviz skill: series-count ladder, all-pairs cap).
 */
export function MarketShareChart({ entities, metric, metricLabel }: MarketShareChartProps) {
  const folded = topNWithOther(entities, metric, 7)
  const segments = withMarketShare(folded, metric)

  return (
    <div>
      <div className="flex gap-[2px] overflow-hidden rounded-md bg-plane" role="img" aria-label={`${metricLabel} market share by entity`}>
        {segments.map((seg, i) => (
          <div
            key={seg.entityName}
            tabIndex={0}
            className="group relative h-8 focus:outline-none"
            style={{
              width: `${Math.max(seg.sharePct, 0.5)}%`,
              backgroundColor: SEGMENT_COLORS[i % SEGMENT_COLORS.length],
            }}
          >
            <div className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-hairline bg-surface px-3 py-2 text-sm shadow-lg group-hover:block group-focus:block">
              <p className="font-medium text-ink">{seg.entityName}</p>
              <p className="text-ink-secondary">
                <span className="tabular-nums font-semibold text-ink">{seg.sharePct.toFixed(1)}%</span>{' '}
                · {formatNumber(seg[metric], 2)} {metricLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {segments.map((seg, i) => (
          <li key={seg.entityName} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }}
            />
            <span className="text-ink-secondary">
              {seg.entityName} <span className="tabular-nums text-ink-muted">{seg.sharePct.toFixed(1)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
