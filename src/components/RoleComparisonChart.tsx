import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatNumber } from '../lib/format'
import { ChartTooltip } from './ChartTooltip'

export interface RoleComparisonDatum {
  entityName: string
  a: number
  b: number
}

interface RoleComparisonChartProps {
  data: RoleComparisonDatum[]
  aLabel: string
  bLabel: string
}

export function RoleComparisonChart({ data, aLabel, bLabel }: RoleComparisonChartProps) {
  return (
    <div style={{ height: Math.max(240, data.length * 40 + 60) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
          <CartesianGrid horizontal={false} stroke="var(--gridline)" />
          <XAxis
            type="number"
            tickFormatter={(v) => formatCompact(v)}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--baseline)' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="entityName"
            width={150}
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--baseline)' }}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'var(--page-plane)' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <ChartTooltip
                  title={String(payload[0].payload.entityName)}
                  rows={[
                    { label: aLabel, value: formatNumber(Number(payload[0].payload.a), 2), color: 'var(--series-1)' },
                    { label: bLabel, value: formatNumber(Number(payload[0].payload.b), 2), color: 'var(--series-2)' },
                  ]}
                />
              ) : null
            }
          />
          <Legend
            verticalAlign="top"
            align="left"
            height={32}
            formatter={(value) => <span className="text-ink-secondary">{value}</span>}
          />
          <Bar dataKey="a" name={aLabel} fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={16} />
          <Bar dataKey="b" name={bLabel} fill="var(--series-2)" radius={[0, 4, 4, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
