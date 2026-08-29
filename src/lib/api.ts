import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type {
  EntityMetricRow,
  EntityTotal,
  MonthlyUpload,
  PaymentSystem,
  PaymentSystemTotal,
} from './types'

export async function fetchMonths(): Promise<MonthlyUpload[]> {
  const { data, error } = await supabase
    .from('monthly_uploads')
    .select('id, month_label, uploaded_at')
    .order('month_label', { ascending: true })

  if (error) throw error
  return (data ?? []).map((r) => ({
    id: r.id,
    monthLabel: r.month_label,
    uploadedAt: r.uploaded_at,
  }))
}

export async function fetchLatestMonth(): Promise<MonthlyUpload | null> {
  const months = await fetchMonths()
  return months.at(-1) ?? null
}

export async function fetchPaymentSystemTotals(monthLabel?: string): Promise<PaymentSystemTotal[]> {
  let query = supabase
    .from('payment_system_totals')
    .select('upload_id, month_label, uploaded_at, payment_system, total_volume, total_value')
    .order('month_label', { ascending: true })

  if (monthLabel) query = query.eq('month_label', monthLabel)

  const { data, error } = await query
  if (error) throw error

  return (data ?? []).map((r) => ({
    uploadId: r.upload_id,
    monthLabel: r.month_label,
    uploadedAt: r.uploaded_at,
    paymentSystem: r.payment_system as PaymentSystem,
    volume: Number(r.total_volume),
    value: Number(r.total_value),
  }))
}

export async function fetchEntityTotals(
  monthLabel: string,
  paymentSystem: PaymentSystem,
): Promise<EntityTotal[]> {
  const { data, error } = await supabase
    .from('entity_totals')
    .select('upload_id, month_label, payment_system, entity_name, total_volume, total_value')
    .eq('month_label', monthLabel)
    .eq('payment_system', paymentSystem)

  if (error) throw error

  return (data ?? []).map((r) => ({
    uploadId: r.upload_id,
    monthLabel: r.month_label,
    paymentSystem: r.payment_system as PaymentSystem,
    entityName: r.entity_name,
    volume: Number(r.total_volume),
    value: Number(r.total_value),
  }))
}

export async function fetchDistinctEntityNames(monthLabel: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('entity_totals')
    .select('entity_name')
    .eq('month_label', monthLabel)
    .order('entity_name', { ascending: true })

  if (error) throw error
  return [...new Set((data ?? []).map((r) => r.entity_name))]
}

export async function fetchEntityMetrics(
  monthLabel: string,
  paymentSystem: PaymentSystem,
): Promise<EntityMetricRow[]> {
  const { data, error } = await supabase
    .from('entity_metrics')
    .select(
      'payment_system, entity_name_raw, entity_name, category, sub_category, volume, value, monthly_uploads!inner(month_label)',
    )
    .eq('payment_system', paymentSystem)
    .eq('monthly_uploads.month_label', monthLabel)

  if (error) throw error

  return (data ?? []).map((r) => ({
    paymentSystem: r.payment_system as PaymentSystem,
    entityNameRaw: r.entity_name_raw,
    entityName: r.entity_name,
    category: r.category as EntityMetricRow['category'],
    subCategory: r.sub_category as EntityMetricRow['subCategory'],
    volume: Number(r.volume),
    value: Number(r.value),
  }))
}

/**
 * Checks a password against the upload function's own check, without
 * actually uploading anything. Sends only `password` — the function
 * validates it before looking at `monthLabel`/`rows`, so a 401 means wrong
 * password and the expected 400 ("monthLabel and rows required") means it
 * was accepted. No separate verification endpoint needed.
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const { error } = await supabase.functions.invoke('upload-month', { body: { password } })
  if (!error) return true
  if (error instanceof FunctionsHttpError) {
    if (error.context.status === 401) return false
    if (error.context.status === 400) return true
  }
  throw error
}

export interface UploadMonthResult {
  uploadId: string
  rowCount: number
}

export async function uploadMonth(
  monthLabel: string,
  rows: EntityMetricRow[],
  password: string,
): Promise<UploadMonthResult> {
  const { data, error } = await supabase.functions.invoke<UploadMonthResult & { error?: string }>(
    'upload-month',
    { body: { monthLabel, rows, password } },
  )

  if (error) throw error
  if (!data || 'error' in data) throw new Error(data?.error ?? 'Upload failed')
  return data
}
