import type * as XLSX from 'xlsx'
import { utils } from 'xlsx'
import { canonicalizeEntityName } from './entityAliases'

export type PaymentSystem = 'UPI' | 'IMPS' | 'NETC' | 'NFS' | 'AePS' | 'CTS'
export type Category = 'remitter' | 'beneficiary' | 'issuer' | 'acquirer' | 'presenting' | 'drawee'
export type SubCategory = 'payment' | 'cash_withdrawal' | null

export interface NormalizedRow {
  paymentSystem: PaymentSystem
  entityNameRaw: string
  entityName: string
  category: Category
  subCategory: SubCategory
  volume: number
  value: number
}

interface MetricColumn {
  category: Category
  subCategory: SubCategory
  volumeCol: number
  valueCol: number
}

/**
 * Column layout per sheet, indexed from the raw row array where index 0
 * is "Sr. No." and index 1 is the entity name (matches the source
 * workbook's fixed 2-header-row format, confirmed by inspection).
 */
const SHEET_METRICS: Record<PaymentSystem, MetricColumn[]> = {
  UPI: [
    { category: 'remitter', subCategory: null, volumeCol: 2, valueCol: 3 },
    { category: 'beneficiary', subCategory: null, volumeCol: 4, valueCol: 5 },
  ],
  IMPS: [
    { category: 'remitter', subCategory: null, volumeCol: 2, valueCol: 3 },
    { category: 'beneficiary', subCategory: null, volumeCol: 4, valueCol: 5 },
  ],
  NETC: [
    { category: 'issuer', subCategory: null, volumeCol: 2, valueCol: 3 },
    { category: 'acquirer', subCategory: null, volumeCol: 4, valueCol: 5 },
  ],
  NFS: [
    { category: 'issuer', subCategory: 'payment', volumeCol: 2, valueCol: 3 },
    { category: 'issuer', subCategory: 'cash_withdrawal', volumeCol: 4, valueCol: 5 },
    { category: 'acquirer', subCategory: 'payment', volumeCol: 6, valueCol: 7 },
    { category: 'acquirer', subCategory: 'cash_withdrawal', volumeCol: 8, valueCol: 9 },
  ],
  AePS: [
    { category: 'issuer', subCategory: 'payment', volumeCol: 2, valueCol: 3 },
    { category: 'issuer', subCategory: 'cash_withdrawal', volumeCol: 4, valueCol: 5 },
    { category: 'acquirer', subCategory: 'payment', volumeCol: 6, valueCol: 7 },
    { category: 'acquirer', subCategory: 'cash_withdrawal', volumeCol: 8, valueCol: 9 },
  ],
  CTS: [
    { category: 'presenting', subCategory: null, volumeCol: 2, valueCol: 3 },
    { category: 'drawee', subCategory: null, volumeCol: 4, valueCol: 5 },
  ],
}

const SHEET_NAMES: PaymentSystem[] = ['UPI', 'IMPS', 'NETC', 'NFS', 'AePS', 'CTS']

// Sheets have a title row + 2 header rows before data begins.
const DATA_START_ROW = 3

function isDataRow(row: unknown[]): boolean {
  const entityName = row[1]
  if (typeof entityName !== 'string') return false
  const trimmed = entityName.trim()
  if (!trimmed) return false
  if (/^(total|grand total)$/i.test(trimmed)) return false
  return true
}

function toNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value) || 0
}

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]

/** Reads "…for the month of July 2026" from a sheet's title row and returns "2026-07". */
export function guessMonthLabel(workbook: XLSX.WorkBook): string | null {
  const sheetName = SHEET_NAMES.find((name) => workbook.Sheets[name])
  if (!sheetName) return null

  const sheet = workbook.Sheets[sheetName]
  const rows = utils.sheet_to_json<unknown[]>(sheet, { header: 1, range: 1, defval: '' })
  const title = String(rows[0]?.[0] ?? '')

  const match = title.match(/month of (\w+)\s+(\d{4})/i)
  if (!match) return null

  const monthIndex = MONTH_NAMES.indexOf(match[1].toLowerCase())
  if (monthIndex === -1) return null

  return `${match[2]}-${String(monthIndex + 1).padStart(2, '0')}`
}

export function parseWorkbook(workbook: XLSX.WorkBook): NormalizedRow[] {
  const rows: NormalizedRow[] = []

  for (const paymentSystem of SHEET_NAMES) {
    const sheet = workbook.Sheets[paymentSystem]
    if (!sheet) continue

    const metrics = SHEET_METRICS[paymentSystem]
    const data = utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      range: DATA_START_ROW,
      defval: '',
    })

    for (const row of data) {
      if (!isDataRow(row)) continue
      const entityNameRaw = String(row[1]).trim()
      const entityName = canonicalizeEntityName(entityNameRaw)

      for (const metric of metrics) {
        rows.push({
          paymentSystem,
          entityNameRaw,
          entityName,
          category: metric.category,
          subCategory: metric.subCategory,
          volume: toNumber(row[metric.volumeCol]),
          value: toNumber(row[metric.valueCol]),
        })
      }
    }
  }

  return rows
}
