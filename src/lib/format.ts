export function formatNumber(n: number, decimals = 0): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

const COMPACT_STEPS: [threshold: number, divisor: number, suffix: string][] = [
  [1_000_000_000, 1_000_000_000, 'B'],
  [1_000_000, 1_000_000, 'M'],
  [10_000, 1_000, 'K'],
]

export function formatCompact(n: number): string {
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''

  for (const [threshold, divisor, suffix] of COMPACT_STEPS) {
    if (abs >= threshold) {
      return `${sign}${formatNumber(abs / divisor, 1)}${suffix}`
    }
  }
  return `${sign}${formatNumber(abs)}`
}
