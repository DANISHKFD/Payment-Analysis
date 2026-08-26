export type Metric = 'volume' | 'value'

interface HasMetrics {
  entityName: string
  volume: number
  value: number
}

export function rankByMetric<T extends HasMetrics>(rows: T[], metric: Metric): T[] {
  return [...rows].sort((a, b) => b[metric] - a[metric])
}

export interface WithShare extends HasMetrics {
  sharePct: number
}

export function withMarketShare<T extends HasMetrics>(rows: T[], metric: Metric): (T & WithShare)[] {
  const total = rows.reduce((sum, r) => sum + r[metric], 0)
  return rows.map((r) => ({ ...r, sharePct: total === 0 ? 0 : (r[metric] / total) * 100 }))
}

/**
 * Ranks by `metric` and folds everything past the top N into a single
 * "Other" bucket, so a categorical chart never needs more series than the
 * palette safely supports (dataviz skill: series-count ladder).
 */
export function topNWithOther<T extends HasMetrics>(rows: T[], metric: Metric, n: number): HasMetrics[] {
  const ranked = rankByMetric(rows, metric)
  if (ranked.length <= n) return ranked

  const top = ranked.slice(0, n)
  const rest = ranked.slice(n)
  const other: HasMetrics = {
    entityName: 'Other',
    volume: rest.reduce((sum, r) => sum + r.volume, 0),
    value: rest.reduce((sum, r) => sum + r.value, 0),
  }
  return [...top, other]
}

interface CategoryRow {
  entityName: string
  category: string
  volume: number
  value: number
}

export interface CategoryPair {
  entityName: string
  a: number
  b: number
}

/**
 * Sums rows into two buckets (a/b) per entity by category, ignoring
 * sub_category so e.g. NFS issuer-payment and issuer-cash-withdrawal both
 * roll into the "issuer" bucket.
 */
export function pairByCategory(
  rows: CategoryRow[],
  categoryA: string,
  categoryB: string,
  metric: Metric,
): CategoryPair[] {
  const byEntity = new Map<string, CategoryPair>()

  for (const row of rows) {
    if (row.category !== categoryA && row.category !== categoryB) continue
    const entry = byEntity.get(row.entityName) ?? { entityName: row.entityName, a: 0, b: 0 }
    if (row.category === categoryA) entry.a += row[metric]
    else entry.b += row[metric]
    byEntity.set(row.entityName, entry)
  }

  return [...byEntity.values()]
}

export interface Delta {
  absolute: number
  pct: number
}

export function momDelta(current: number, previous: number | undefined): Delta | null {
  if (previous === undefined || previous === 0) return null
  const absolute = current - previous
  return { absolute, pct: (absolute / previous) * 100 }
}
