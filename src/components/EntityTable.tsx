import { useMemo, useState } from 'react'
import { formatNumber } from '../lib/format'

export interface EntityTableRow {
  entityName: string
  volume: number
  value: number
  sharePct?: number
}

type SortKey = 'entityName' | 'volume' | 'value' | 'sharePct'

interface EntityTableProps {
  rows: EntityTableRow[]
  volumeLabel?: string
  valueLabel?: string
}

export function EntityTable({ rows, volumeLabel = 'Volume (Lakh)', valueLabel = 'Value (₹ Cr)' }: EntityTableProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('volume')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const hasShare = rows.some((r) => r.sharePct !== undefined)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = q ? rows.filter((r) => r.entityName.toLowerCase().includes(q)) : rows
    const sorted = [...base].sort((a, b) => {
      const av = sortKey === 'entityName' ? a.entityName : (a[sortKey] ?? 0)
      const bv = sortKey === 'entityName' ? b.entityName : (b[sortKey] ?? 0)
      if (typeof av === 'string' || typeof bv === 'string') {
        return sortDir === 'asc'
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av))
      }
      return sortDir === 'asc' ? av - bv : bv - av
    })
    return sorted
  }, [rows, search, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  function headerButton(key: SortKey, label: string) {
    const active = sortKey === key
    return (
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="flex items-center gap-1 text-left text-xs font-medium uppercase tracking-wide text-ink-secondary hover:text-ink"
      >
        {label}
        {active ? <span aria-hidden="true">{sortDir === 'asc' ? '▲' : '▼'}</span> : null}
      </button>
    )
  }

  return (
    <div className="rounded-lg border border-hairline bg-surface">
      <div className="border-b border-hairline p-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search entity…"
          className="w-full max-w-xs rounded-md border border-hairline bg-transparent px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-series-1"
        />
      </div>
      <div className="max-h-[32rem] overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-surface">
            <tr className="border-b border-hairline">
              <th className="px-3 py-2 text-left">{headerButton('entityName', 'Entity')}</th>
              <th className="px-3 py-2 text-right">{headerButton('volume', volumeLabel)}</th>
              <th className="px-3 py-2 text-right">{headerButton('value', valueLabel)}</th>
              {hasShare ? (
                <th className="px-3 py-2 text-right">{headerButton('sharePct', 'Share')}</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.entityName} className="border-b border-hairline last:border-0 hover:bg-plane">
                <td className="px-3 py-2 text-ink">{row.entityName}</td>
                <td className="tabular-nums px-3 py-2 text-right text-ink-secondary">
                  {formatNumber(row.volume, 2)}
                </td>
                <td className="tabular-nums px-3 py-2 text-right text-ink-secondary">
                  {formatNumber(row.value, 2)}
                </td>
                {hasShare ? (
                  <td className="tabular-nums px-3 py-2 text-right text-ink-secondary">
                    {row.sharePct !== undefined ? `${row.sharePct.toFixed(1)}%` : '—'}
                  </td>
                ) : null}
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={hasShare ? 4 : 3} className="px-3 py-6 text-center text-ink-muted">
                  No entities match “{search}”.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}
