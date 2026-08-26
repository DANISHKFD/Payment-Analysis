import { readFileSync } from 'node:fs'
import path from 'node:path'
import * as XLSX from 'xlsx'
import { describe, expect, it } from 'vitest'
import { guessMonthLabel, parseWorkbook } from './xlsxParser'

const fixturePath = path.resolve(__dirname, '../../data/npci-2026-07.xlsx')
const workbook = XLSX.read(readFileSync(fixturePath))

describe('parseWorkbook', () => {
  const rows = parseWorkbook(workbook)

  it('produces two rows per UPI entity (remitter + beneficiary)', () => {
    const upiRows = rows.filter((r) => r.paymentSystem === 'UPI')
    expect(upiRows.length).toBe(744 * 2)
  })

  it('extracts correct remitter and beneficiary figures for a known UPI entity', () => {
    const upiRows = rows.filter(
      (r) => r.paymentSystem === 'UPI' && r.entityNameRaw === 'YES BANK',
    )
    const remitter = upiRows.find((r) => r.category === 'remitter')
    const beneficiary = upiRows.find((r) => r.category === 'beneficiary')

    expect(remitter?.volume).toBeCloseTo(1847.60593, 5)
    expect(remitter?.value).toBeCloseTo(25543.1858561, 5)
    expect(beneficiary?.volume).toBeCloseTo(97108.80365, 5)
    expect(beneficiary?.value).toBeCloseTo(300380.0588321, 5)
    expect(remitter?.subCategory).toBeNull()
  })

  it('excludes the NETC "Grand Total" row and produces issuer/acquirer rows', () => {
    const netcRows = rows.filter((r) => r.paymentSystem === 'NETC')
    expect(netcRows.some((r) => /grand total/i.test(r.entityNameRaw))).toBe(false)
    expect(netcRows.length).toBe(36 * 2)
    expect(netcRows.map((r) => r.category)).toEqual(
      expect.arrayContaining(['issuer', 'acquirer']),
    )
  })

  it('excludes the CTS "Total" row and uses presenting/drawee categories', () => {
    const ctsRows = rows.filter((r) => r.paymentSystem === 'CTS')
    expect(ctsRows.some((r) => /^total$/i.test(r.entityNameRaw.trim()))).toBe(false)
    expect(ctsRows.length).toBe(1542 * 2)
    expect(ctsRows.map((r) => r.category)).toEqual(
      expect.arrayContaining(['presenting', 'drawee']),
    )
  })

  it('produces four rows per NFS entity split by category and sub_category', () => {
    const nfsRows = rows.filter(
      (r) => r.paymentSystem === 'NFS' && r.entityNameRaw === 'STATE BANK OF INDIA',
    )
    expect(nfsRows.length).toBe(4)
    const issuerCash = nfsRows.find(
      (r) => r.category === 'issuer' && r.subCategory === 'cash_withdrawal',
    )
    expect(issuerCash?.volume).toBeCloseTo(529.93459, 5)
    expect(issuerCash?.value).toBeCloseTo(23106.023353, 5)
  })

  it('canonicalizes entity names that differ only by trailing corporate form', () => {
    const ctsHdfc = rows.find(
      (r) => r.paymentSystem === 'CTS' && r.entityNameRaw.startsWith('HDFC BANK'),
    )
    expect(ctsHdfc?.entityName).toBe('HDFC BANK')
  })
})

describe('guessMonthLabel', () => {
  it('parses "for the month of <Month> <Year>" from the sheet title into YYYY-MM', () => {
    expect(guessMonthLabel(workbook)).toBe('2026-07')
  })

  it('returns null when no recognized sheet is present', () => {
    expect(guessMonthLabel({ SheetNames: [], Sheets: {} } as unknown as XLSX.WorkBook)).toBeNull()
  })
})
