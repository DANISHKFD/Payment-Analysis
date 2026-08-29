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

export interface EntitySystemStanding {
  volume: number
  value: number
  rank: number | null
  totalEntities: number
  sharePct: number
}

/** Where one entity stands within a single system's full entity list: rank, share of total volume. */
export function entityStanding<T extends HasMetrics>(entities: T[], targetName: string): EntitySystemStanding {
  const ranked = rankByMetric(entities, 'volume')
  const idx = ranked.findIndex((e) => e.entityName === targetName)
  const totalVolume = entities.reduce((sum, e) => sum + e.volume, 0)
  const row = idx >= 0 ? ranked[idx] : undefined

  return {
    volume: row?.volume ?? 0,
    value: row?.value ?? 0,
    rank: idx >= 0 ? idx + 1 : null,
    totalEntities: entities.length,
    sharePct: row && totalVolume > 0 ? (row.volume / totalVolume) * 100 : 0,
  }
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

export interface GrowthPoint {
  monthLabel: string
  pct: number
}

/**
 * Month-over-month % change for each month after the first (which has no
 * prior month to compare against, and is dropped rather than shown as 0).
 */
export function momGrowthSeries(values: { monthLabel: string; value: number }[]): GrowthPoint[] {
  const points: GrowthPoint[] = []
  for (let i = 1; i < values.length; i++) {
    const delta = momDelta(values[i].value, values[i - 1].value)
    if (delta) points.push({ monthLabel: values[i].monthLabel, pct: delta.pct })
  }
  return points
}

export interface Mover {
  entityName: string
  delta: Delta
}

/**
 * Biggest percentage gainer and loser by volume, among entities present in
 * both months. Entities with no prior-month figure are excluded (momDelta
 * can't express a from-nothing change as a percentage).
 */
export function biggestMovers<T extends HasMetrics>(
  current: T[],
  previous: T[],
): { gainer: Mover | null; loser: Mover | null } {
  const previousByName = new Map(previous.map((p) => [p.entityName, p.volume]))
  const movers: Mover[] = []

  for (const c of current) {
    const delta = momDelta(c.volume, previousByName.get(c.entityName))
    if (delta) movers.push({ entityName: c.entityName, delta })
  }

  if (movers.length === 0) return { gainer: null, loser: null }

  const gainer = movers.reduce((a, b) => (b.delta.pct > a.delta.pct ? b : a))
  const loser = movers.reduce((a, b) => (b.delta.pct < a.delta.pct ? b : a))
  return { gainer, loser }
}
