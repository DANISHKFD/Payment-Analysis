export type PaymentSystem = 'UPI' | 'IMPS' | 'NETC' | 'NFS' | 'AePS' | 'CTS'

export const PAYMENT_SYSTEMS: PaymentSystem[] = ['UPI', 'IMPS', 'NETC', 'NFS', 'AePS', 'CTS']

export type Category = 'remitter' | 'beneficiary' | 'issuer' | 'acquirer' | 'presenting' | 'drawee'
export type SubCategory = 'payment' | 'cash_withdrawal' | null

export interface MonthlyUpload {
  id: string
  monthLabel: string
  uploadedAt: string
}

export interface PaymentSystemTotal {
  uploadId: string
  monthLabel: string
  uploadedAt: string
  paymentSystem: PaymentSystem
  volume: number
  value: number
}

export interface EntityTotal {
  uploadId: string
  monthLabel: string
  paymentSystem: PaymentSystem
  entityName: string
  volume: number
  value: number
}

export interface EntityMetricRow {
  paymentSystem: PaymentSystem
  entityNameRaw: string
  entityName: string
  category: Category
  subCategory: SubCategory
  volume: number
  value: number
}
