// Supabase Edge Function: the only write path into the database.
// Verifies a shared password (set as the UPLOAD_PASSWORD secret) before
// using the service role key to upsert a month's parsed entity metrics,
// bypassing RLS. The anon key used by the browser client can only read.

import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface NormalizedRow {
  paymentSystem: string
  entityNameRaw: string
  entityName: string
  category: string
  subCategory: string | null
  volume: number
  value: number
}

interface UploadRequest {
  password: string
  monthLabel: string
  rows: NormalizedRow[]
}

const BATCH_SIZE = 1000

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  let body: UploadRequest
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  const uploadPassword = Deno.env.get('UPLOAD_PASSWORD')
  if (!uploadPassword || body.password !== uploadPassword) {
    return jsonResponse({ error: 'Incorrect password' }, 401)
  }

  if (!body.monthLabel || !Array.isArray(body.rows) || body.rows.length === 0) {
    return jsonResponse({ error: 'monthLabel and non-empty rows are required' }, 400)
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: upload, error: upsertError } = await supabase
    .from('monthly_uploads')
    .upsert({ month_label: body.monthLabel, uploaded_at: new Date().toISOString() }, {
      onConflict: 'month_label',
    })
    .select('id')
    .single()

  if (upsertError || !upload) {
    return jsonResponse({ error: upsertError?.message ?? 'Failed to record upload' }, 500)
  }

  const { error: deleteError } = await supabase
    .from('entity_metrics')
    .delete()
    .eq('upload_id', upload.id)

  if (deleteError) {
    return jsonResponse({ error: deleteError.message }, 500)
  }

  const records = body.rows.map((r) => ({
    upload_id: upload.id,
    payment_system: r.paymentSystem,
    entity_name_raw: r.entityNameRaw,
    entity_name: r.entityName,
    category: r.category,
    sub_category: r.subCategory,
    volume: r.volume,
    value: r.value,
  }))

  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE)
    const { error: insertError } = await supabase.from('entity_metrics').insert(batch)
    if (insertError) {
      return jsonResponse(
        { error: `Insert failed at row ${i}: ${insertError.message}` },
        500,
      )
    }
  }

  return jsonResponse({ uploadId: upload.id, rowCount: records.length }, 200)
})
