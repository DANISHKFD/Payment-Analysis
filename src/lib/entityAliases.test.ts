import { describe, expect, it } from 'vitest'
import { canonicalizeEntityName } from './entityAliases'

describe('canonicalizeEntityName', () => {
  it('merges trailing LTD/LIMITED suffix variants', () => {
    expect(canonicalizeEntityName('HDFC BANK LTD.')).toBe(canonicalizeEntityName('HDFC BANK'))
  })

  it('collapses punctuation and whitespace differences around place-name suffixes', () => {
    expect(canonicalizeEntityName('JALGAON JANATA SAHAKARI BANK LTD, JALGAON')).toBe(
      canonicalizeEntityName('JALGAON JANATA SAHAKARI BANK LTD JALGAON'),
    )
  })

  it('applies an explicit alias for a historical legal name difference', () => {
    expect(canonicalizeEntityName('ICICI BANKING CORPORATION LTD.')).toBe(
      canonicalizeEntityName('ICICI BANK'),
    )
  })

  it('applies an explicit alias for a known spelling variant', () => {
    expect(canonicalizeEntityName('AIRTEL PAYMENT BANK')).toBe(
      canonicalizeEntityName('AIRTEL PAYMENTS BANK'),
    )
  })

  it('leaves genuinely distinct entities distinct', () => {
    expect(canonicalizeEntityName('STATE BANK OF INDIA')).not.toBe(
      canonicalizeEntityName('BANK OF BARODA'),
    )
  })

  it('does not strip BANK itself, only trailing corporate-form words', () => {
    expect(canonicalizeEntityName('AXIS BANK LTD')).toBe('AXIS BANK')
  })
})
