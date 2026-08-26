import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatNumber } from '../lib/format'
import { ChartTooltip } from './ChartTooltip'

export interface RankedBarDatum {
  entityName: string
  value: number
  /** Explicit per-bar color, e.g. for a fixed set of categorical identities rather than a homogeneous ranking. */
  color?: string
}

interface RankedBarChartProps {
  data: RankedBarDatum[]
  metricLabel: string
  /** Highlight one entity (e.g. the one selected in drilldown) in the accent hue, rest de-emphasized. */
  highlightEntity?: string
}

export function RankedBarChart({ data, metricLabel, highlightEntity }: RankedBarChartProps) {
  const height = Math.max(120, data.length * 32 + 40)

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="entityName"
            width={160}
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--baseline)' }}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--page-plane)' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <ChartTooltip
                  rows={[
                    {
                      label: metricLabel,
                      value: formatNumber(Number(payload[0].value), 2),
                      color: payload[0].payload.color ?? 'var(--series-1)',
                    },
                  ]}
                  title={String(payload[0].payload.entityName)}
                />
              ) : null
            }
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={24}>
            {data.map((d) => (
              <Cell
                key={d.entityName}
                fill={
                  d.color ??
                  (!highlightEntity || d.entityName === highlightEntity ? 'var(--series-1)' : 'var(--baseline)')
                }
              />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v) => formatCompact(Number(v))}
              fill="var(--text-secondary)"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
