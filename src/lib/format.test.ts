import { describe, expect, it } from 'vitest'
import { formatCompact, formatNumber } from './format'

describe('formatNumber', () => {
  it('adds thousands separators with a fixed number of decimals', () => {
    expect(formatNumber(1284)).toBe('1,284')
    expect(formatNumber(1284.567, 1)).toBe('1,284.6')
  })

  it('handles negative numbers', () => {
    expect(formatNumber(-1284)).toBe('-1,284')
  })
})

describe('formatCompact', () => {
  it('leaves small numbers as plain thousands-separated values', () => {
    expect(formatCompact(1284)).toBe('1,284')
  })

  it('compacts thousands with a K suffix', () => {
    expect(formatCompact(12900)).toBe('12.9K')
  })

  it('compacts millions with an M suffix', () => {
    expect(formatCompact(4200000)).toBe('4.2M')
  })

  it('compacts billions with a B suffix', () => {
    expect(formatCompact(3_500_000_000)).toBe('3.5B')
  })

  it('preserves sign for negative compact values', () => {
    expect(formatCompact(-12900)).toBe('-12.9K')
  })
})
