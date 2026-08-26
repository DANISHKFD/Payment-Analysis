interface SparklineProps {
  values: number[]
  color: string
  width?: number
  height?: number
}

/**
 * Minimal trend sparkline for a stat tile: the line and wash sit in the
 * de-emphasis hue, only the current-period end point carries the accent
 * (dataviz skill's stat-tile figure contract).
 */
export function Sparkline({ values, color, width = 72, height = 28 }: SparklineProps) {
  if (values.length < 2) return null

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const padY = 3

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width
    const y = height - padY - ((v - min) / range) * (height - padY * 2)
    return [x, y] as const
  })

  const linePath = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`
  const [lastX, lastY] = points[points.length - 1]

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={areaPath} fill="var(--text-muted)" opacity={0.1} />
      <path d={linePath} fill="none" stroke="var(--text-muted)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastX} cy={lastY} r={2.5} fill={color} stroke="var(--surface-1)" strokeWidth={1.5} />
    </svg>
  )
}
