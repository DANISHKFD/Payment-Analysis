import { describe, expect, it } from 'vitest'
import {
  biggestMovers,
  entityStanding,
  momDelta,
  pairByCategory,
  rankByMetric,
  topNWithOther,
  withMarketShare,
} from './analytics'

interface Row {
  entityName: string
  volume: number
  value: number
}

const rows: Row[] = [
  { entityName: 'A', volume: 50, value: 500 },
  { entityName: 'B', volume: 30, value: 300 },
  { entityName: 'C', volume: 20, value: 200 },
]

describe('rankByMetric', () => {
  it('sorts descending by the chosen metric', () => {
    expect(rankByMetric(rows, 'volume').map((r) => r.entityName)).toEqual(['A', 'B', 'C'])
  })

  it('does not mutate the input array', () => {
    const copy = [...rows]
    rankByMetric(rows, 'volume')
    expect(rows).toEqual(copy)
  })
})

describe('withMarketShare', () => {
  it('computes each row share of the total as a percentage', () => {
    const result = withMarketShare(rows, 'volume')
    expect(result.find((r) => r.entityName === 'A')?.sharePct).toBeCloseTo(50, 5)
    expect(result.find((r) => r.entityName === 'B')?.sharePct).toBeCloseTo(30, 5)
    expect(result.find((r) => r.entityName === 'C')?.sharePct).toBeCloseTo(20, 5)
  })

  it('returns zero shares when the total is zero', () => {
    const result = withMarketShare([{ entityName: 'A', volume: 0, value: 0 }], 'volume')
    expect(result[0].sharePct).toBe(0)
  })
})

describe('topNWithOther', () => {
  const many: Row[] = Array.from({ length: 10 }, (_, i) => ({
    entityName: `E${i}`,
    volume: 10 - i,
    value: (10 - i) * 10,
  }))

  it('keeps the top N ranked entries unchanged', () => {
    const result = topNWithOther(many, 'volume', 3)
    expect(result.slice(0, 3).map((r) => r.entityName)).toEqual(['E0', 'E1', 'E2'])
  })

  it('folds the remaining entries into a single Other bucket', () => {
    const result = topNWithOther(many, 'volume', 3)
    expect(result).toHaveLength(4)
    const other = result[3]
    expect(other.entityName).toBe('Other')
    const expectedOtherVolume = many.slice(3).reduce((sum, r) => sum + r.volume, 0)
    expect(other.volume).toBeCloseTo(expectedOtherVolume, 5)
  })

  it('omits the Other bucket when there are N or fewer entries', () => {
    const result = topNWithOther(rows, 'volume', 5)
    expect(result).toHaveLength(3)
    expect(result.some((r) => r.entityName === 'Other')).toBe(false)
  })
})

describe('pairByCategory', () => {
  const metricRows = [
    { entityName: 'A', category: 'issuer', subCategory: 'payment', volume: 10, value: 100 },
    { entityName: 'A', category: 'issuer', subCategory: 'cash_withdrawal', volume: 5, value: 50 },
    { entityName: 'A', category: 'acquirer', subCategory: 'payment', volume: 2, value: 20 },
    { entityName: 'B', category: 'issuer', subCategory: 'payment', volume: 7, value: 70 },
    { entityName: 'B', category: 'acquirer', subCategory: 'payment', volume: 3, value: 30 },
  ]

  it('sums all rows matching each category into a/b per entity', () => {
    const result = pairByCategory(metricRows, 'issuer', 'acquirer', 'volume')
    const a = result.find((r) => r.entityName === 'A')
    expect(a?.a).toBe(15) // 10 + 5, both issuer rows regardless of sub_category
    expect(a?.b).toBe(2)
    const b = result.find((r) => r.entityName === 'B')
    expect(b?.a).toBe(7)
    expect(b?.b).toBe(3)
  })

  it('uses the requested metric', () => {
    const result = pairByCategory(metricRows, 'issuer', 'acquirer', 'value')
    expect(result.find((r) => r.entityName === 'A')?.a).toBe(150)
  })
})

describe('entityStanding', () => {
  it('reports rank (1-indexed), share of the system total, and totalEntities', () => {
    const standing = entityStanding(rows, 'B')
    expect(standing.rank).toBe(2) // A=50, B=30, C=20 -> B is 2nd by volume
    expect(standing.volume).toBe(30)
    expect(standing.sharePct).toBeCloseTo(30, 5) // 30 / (50+30+20) * 100
    expect(standing.totalEntities).toBe(3)
  })

  it('returns a null rank and zero share when the entity is absent', () => {
    const standing = entityStanding(rows, 'Nonexistent Bank')
    expect(standing.rank).toBeNull()
    expect(standing.volume).toBe(0)
    expect(standing.sharePct).toBe(0)
  })
})

describe('biggestMovers', () => {
  const current: Row[] = [
    { entityName: 'A', volume: 120, value: 1200 },
    { entityName: 'B', volume: 80, value: 800 },
    { entityName: 'C', volume: 10, value: 100 },
    { entityName: 'D', volume: 5, value: 50 }, // no previous data, should be excluded
  ]
  const previous: Row[] = [
    { entityName: 'A', volume: 100, value: 1000 }, // +20%
    { entityName: 'B', volume: 100, value: 1000 }, // -20%
    { entityName: 'C', volume: 10, value: 100 }, // 0%
  ]

  it('finds the biggest percentage gainer and loser among entities present in both months', () => {
    const { gainer, loser } = biggestMovers(current, previous)
    expect(gainer?.entityName).toBe('A')
    expect(gainer?.delta.pct).toBeCloseTo(20, 5)
    expect(loser?.entityName).toBe('B')
    expect(loser?.delta.pct).toBeCloseTo(-20, 5)
  })

  it('excludes entities with no previous-month data', () => {
    const { gainer, loser } = biggestMovers(current, previous)
    expect(gainer?.entityName).not.toBe('D')
    expect(loser?.entityName).not.toBe('D')
  })

  it('returns nulls when there is no overlap between months', () => {
    const result = biggestMovers([{ entityName: 'X', volume: 1, value: 1 }], [])
    expect(result.gainer).toBeNull()
    expect(result.loser).toBeNull()
  })
})

describe('momDelta', () => {
  it('returns null when there is no previous value to compare against', () => {
    expect(momDelta(100, undefined)).toBeNull()
  })

  it('returns null when the previous value is zero (undefined % change)', () => {
    expect(momDelta(100, 0)).toBeNull()
  })

  it('computes absolute and percentage change', () => {
    const delta = momDelta(120, 100)
    expect(delta?.absolute).toBe(20)
    expect(delta?.pct).toBeCloseTo(20, 5)
  })

  it('computes a negative change', () => {
    const delta = momDelta(80, 100)
    expect(delta?.absolute).toBe(-20)
    expect(delta?.pct).toBeCloseTo(-20, 5)
  })
})
