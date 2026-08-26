import { Car, Fingerprint, Landmark, ScrollText, Send, Smartphone, type LucideIcon } from 'lucide-react'
import type { PaymentSystem } from './types'

interface PaymentSystemMeta {
  icon: LucideIcon
  color: string
  fullName: string
  description: string
}

export const PAYMENT_SYSTEM_META: Record<PaymentSystem, PaymentSystemMeta> = {
  UPI: {
    icon: Smartphone,
    color: 'var(--series-1)',
    fullName: 'Unified Payments Interface',
    description: 'Real-time mobile payments between bank accounts',
  },
  IMPS: {
    icon: Send,
    color: 'var(--series-2)',
    fullName: 'Immediate Payment Service',
    description: 'Instant interbank electronic funds transfer',
  },
  NETC: {
    icon: Car,
    color: 'var(--series-3)',
    fullName: 'National Electronic Toll Collection',
    description: 'FASTag-based electronic toll payments',
  },
  NFS: {
    icon: Landmark,
    color: 'var(--series-4)',
    fullName: 'National Financial Switch',
    description: 'Shared ATM network for cash withdrawal and payments',
  },
  AePS: {
    icon: Fingerprint,
    color: 'var(--series-5)',
    fullName: 'Aadhaar-enabled Payment System',
    description: 'Biometric-authenticated banking at the last mile',
  },
  CTS: {
    icon: ScrollText,
    color: 'var(--series-6)',
    fullName: 'Cheque Truncation System',
    description: 'Image-based cheque clearing between banks',
  },
}
