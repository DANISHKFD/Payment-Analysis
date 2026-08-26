import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatNumber } from '../lib/format'

export interface TrendSeries {
  key: string
  label: string
  color: string
}

interface TrendChartProps {
  data: Record<string, number | string>[]
  series: TrendSeries[]
  xKey?: string
  height?: number
  /** Smaller dots/labels for grid-of-small-multiples use. */
  compact?: boolean
}

export function TrendChart({ data, series, xKey = 'monthLabel', height = 320, compact = false }: TrendChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: compact ? 8 : 16, bottom: 4, left: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--gridline)" />
          <XAxis
            dataKey={xKey}
            tick={{ fill: 'var(--text-muted)', fontSize: compact ? 10 : 11 }}
            axisLine={{ stroke: 'var(--baseline)' }}
            tickLine={false}
            minTickGap={compact ? 24 : 8}
          />
          <YAxis
            tickFormatter={(v) => formatCompact(v)}
            tick={{ fill: 'var(--text-muted)', fontSize: compact ? 10 : 11 }}
            axisLine={false}
            tickLine={false}
            width={compact ? 40 : 48}
          />
          <Tooltip
            cursor={{ stroke: 'var(--baseline)', strokeWidth: 1 }}
            content={({ active, label, payload }) =>
              active && payload?.length ? (
                <div className="rounded-md border border-hairline bg-surface px-3 py-2 text-sm shadow-lg">
                  <p className="mb-1 font-medium text-ink">{label}</p>
                  <dl className="space-y-0.5">
                    {payload.map((p) => (
                      <div key={p.dataKey as string} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-block h-0.5 w-3 shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        <dt className="tabular-nums font-semibold text-ink">
                          {formatNumber(Number(p.value), 2)}
                        </dt>
                        <dd className="text-ink-secondary">{p.name}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null
            }
          />
          {series.length > 1 ? (
            <Legend
              verticalAlign="top"
              align="left"
              height={32}
              formatter={(value) => <span className="text-ink-secondary">{value}</span>}
            />
          ) : null}
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              dot={{ r: compact ? 3 : 4, fill: s.color, strokeWidth: 2, stroke: 'var(--surface-1)' }}
              activeDot={{ r: compact ? 4 : 5, strokeWidth: 2, stroke: 'var(--surface-1)' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
