import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { formatCompact } from '../lib/format'

export interface RailDatum {
  system: string
  value: number
  color: string
  icon: LucideIcon
}

interface RailBoardProps {
  data: RailDatum[]
  unit: string
}

/**
 * The six payment systems as literal rails on a departure board: each bar's
 * length is real current-month volume, not decoration. Ticks are a single
 * repeating-gradient texture (no per-tick DOM), and the draw-in stagger is
 * the page's one authored motion moment — skipped for prefers-reduced-motion.
 */
export function RailBoard({ data, unit }: RailBoardProps) {
  const [lit, setLit] = useState(false)
  const max = Math.max(1, ...data.map((d) => d.value))

  useEffect(() => {
    const frame = requestAnimationFrame(() => setLit(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="rounded-lg border border-hairline bg-surface p-4">
      <ul className="flex flex-col gap-3">
        {data.map((d, i) => {
          const Icon = d.icon
          const pct = lit ? Math.max(2, (d.value / max) * 100) : 0
          return (
            <li key={d.system} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: d.color }}
              >
                <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className="w-14 shrink-0 text-sm font-semibold text-ink">{d.system}</span>
              <div className="h-3 min-w-0 flex-1 rounded-sm bg-plane">
                <div
                  aria-hidden="true"
                  className="h-full rounded-sm transition-[width] motion-reduce:transition-none"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: d.color,
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 9px)',
                    transitionDuration: '900ms',
                    transitionDelay: `${i * 90}ms`,
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
              <span className="w-24 shrink-0 text-right font-mono text-sm tabular-nums text-ink">
                {formatCompact(d.value)}
                <span className="ml-1 text-xs text-ink-muted">{unit}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
