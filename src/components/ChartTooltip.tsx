interface TooltipRow {
  label: string
  value: string
  color: string
}

interface ChartTooltipProps {
  title: string
  rows: TooltipRow[]
}

/** Shared hover tooltip: value leads (strong), series name follows, keyed by a line swatch. */
export function ChartTooltip({ title, rows }: ChartTooltipProps) {
  return (
    <div className="rounded-md border border-hairline bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 font-medium text-ink">{title}</p>
      <dl className="space-y-0.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-0.5 w-3 shrink-0"
              style={{ backgroundColor: row.color }}
            />
            <dt className="tabular-nums font-semibold text-ink">{row.value}</dt>
            <dd className="text-ink-secondary">{row.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
