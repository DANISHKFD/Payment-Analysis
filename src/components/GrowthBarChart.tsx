import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from './ChartTooltip'

export interface GrowthDatum {
  monthLabel: string
  pct: number
}

interface GrowthBarChartProps {
  data: GrowthDatum[]
  height?: number
  /** Smaller ticks/bars for grid-of-small-multiples use. */
  compact?: boolean
}

/** Month-over-month % change, one bar per month, colored by direction. */
export function GrowthBarChart({ data, height = 160, compact = false }: GrowthBarChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: compact ? 8 : 16, bottom: 4, left: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--gridline)" />
          <XAxis
            dataKey="monthLabel"
            tick={{ fill: 'var(--text-muted)', fontSize: compact ? 10 : 11 }}
            axisLine={{ stroke: 'var(--baseline)' }}
            tickLine={false}
            minTickGap={compact ? 24 : 8}
          />
          <YAxis
            tickFormatter={(v) => `${v}%`}
            tick={{ fill: 'var(--text-muted)', fontSize: compact ? 10 : 11 }}
            axisLine={false}
            tickLine={false}
            width={compact ? 36 : 44}
          />
          <ReferenceLine y={0} stroke="var(--baseline)" />
          <Tooltip
            cursor={{ fill: 'var(--page-plane)' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <ChartTooltip
                  title={String(payload[0].payload.monthLabel)}
                  rows={[
                    {
                      label: 'MoM change',
                      value: `${Number(payload[0].value) >= 0 ? '+' : ''}${Number(payload[0].value).toFixed(1)}%`,
                      color: Number(payload[0].value) >= 0 ? 'var(--delta-good)' : 'var(--delta-bad)',
                    },
                  ]}
                />
              ) : null
            }
          />
          <Bar dataKey="pct" radius={[3, 3, 0, 0]} maxBarSize={compact ? 18 : 28}>
            {data.map((d) => (
              <Cell key={d.monthLabel} fill={d.pct >= 0 ? 'var(--delta-good)' : 'var(--delta-bad)'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
