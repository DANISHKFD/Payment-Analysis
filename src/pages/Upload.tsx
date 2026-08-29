import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as XLSX from 'xlsx'
import { getAdminPassword, useAdminSession } from '../lib/AdminContext'
import { uploadMonth } from '../lib/api'
import { useMonthContext } from '../lib/MonthContext'
import { guessMonthLabel, parseWorkbook } from '../lib/xlsxParser'

type Status =
  | { kind: 'idle' }
  | { kind: 'parsing' }
  | { kind: 'uploading' }
  | { kind: 'success'; rowCount: number; monthLabel: string }
  | { kind: 'error'; message: string }

export function Upload() {
  const { refetch } = useMonthContext()
  const { isAdmin } = useAdminSession()
  const [file, setFile] = useState<File | null>(null)
  const [monthLabel, setMonthLabel] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function handleFileChange(f: File | null) {
    setFile(f)
    setMonthLabel('')
    setStatus({ kind: 'idle' })
    if (!f) return

    setStatus({ kind: 'parsing' })
    try {
      const buffer = await f.arrayBuffer()
      const workbook = XLSX.read(buffer)
      const guessed = guessMonthLabel(workbook)
      if (guessed) setMonthLabel(guessed)
      setStatus({ kind: 'idle' })
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Failed to read file' })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const password = getAdminPassword()
    if (!file || !monthLabel.trim() || !password) return

    setStatus({ kind: 'uploading' })
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer)
      const rows = parseWorkbook(workbook)
      if (rows.length === 0) {
        setStatus({ kind: 'error', message: 'No recognizable rows found in this file.' })
        return
      }
      const result = await uploadMonth(monthLabel.trim(), rows, password)
      setStatus({ kind: 'success', rowCount: result.rowCount, monthLabel: monthLabel.trim() })
      refetch()
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Upload failed' })
    }
  }

  const busy = status.kind === 'parsing' || status.kind === 'uploading'

  if (!isAdmin) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Upload monthly data</h1>
        <p className="text-sm text-ink-secondary">
          You need to sign in as admin first.{' '}
          <Link to="/settings" className="text-primary underline">
            Go to Settings
          </Link>
          .
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Upload monthly data</h1>
        <p className="text-sm text-ink-secondary">
          Add a new month's NPCI entity-wise XLSX file. Re-uploading the same month replaces its
          data.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-hairline bg-surface p-5">
        <div>
          <label htmlFor="file" className="mb-1 block text-sm font-medium text-ink">
            NPCI XLSX file
          </label>
          <input
            id="file"
            type="file"
            accept=".xlsx"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-ink-secondary file:mr-3 file:rounded-md file:border-0 file:bg-plane file:px-3 file:py-1.5 file:text-sm file:text-ink"
          />
        </div>

        <div>
          <label htmlFor="month" className="mb-1 block text-sm font-medium text-ink">
            Month label
          </label>
          <input
            id="month"
            type="text"
            value={monthLabel}
            onChange={(e) => setMonthLabel(e.target.value)}
            placeholder="2026-07"
            className="w-full rounded-md border border-hairline bg-transparent px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="mt-1 text-xs text-ink-muted">Auto-filled from the file's title row when detected.</p>
        </div>

        <button
          type="submit"
          disabled={busy || !file || !monthLabel.trim()}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status.kind === 'parsing' ? 'Reading file…' : status.kind === 'uploading' ? 'Uploading…' : 'Upload'}
        </button>

        {status.kind === 'error' ? (
          <p className="text-sm" style={{ color: 'var(--status-critical)' }}>
            {status.message}
          </p>
        ) : null}
        {status.kind === 'success' ? (
          <p className="text-sm" style={{ color: 'var(--delta-good)' }}>
            Uploaded {status.rowCount.toLocaleString()} rows for {status.monthLabel}.
          </p>
        ) : null}
      </form>
    </div>
  )
}
