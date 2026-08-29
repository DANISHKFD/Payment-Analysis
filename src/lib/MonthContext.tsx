import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchMonths } from './api'
import type { MonthlyUpload } from './types'
import { useAsync } from './useAsync'

interface MonthContextValue {
  months: MonthlyUpload[]
  selectedMonth: string | null
  setSelectedMonth: (month: string) => void
  loading: boolean
  error: string | null
  refetchToken: number
  refetch: () => void
}

const MonthContext = createContext<MonthContextValue | null>(null)

/**
 * The selected month is kept in the `?month=` URL param (not just component
 * state) so a refresh or a link shared to a colleague lands on the same
 * month instead of silently reverting to the latest one.
 */
export function MonthProvider({ children }: { children: ReactNode }) {
  const [refetchToken, setRefetchToken] = useState(0)
  const { data: months, loading, error } = useAsync(fetchMonths, [refetchToken])
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedMonth, setSelectedMonthState] = useState<string | null>(() => searchParams.get('month'))

  function applyMonth(month: string, replace: boolean) {
    setSelectedMonthState(month)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('month', month)
        return next
      },
      { replace },
    )
  }

  useEffect(() => {
    if (!months || months.length === 0) return
    const isValid = selectedMonth && months.some((m) => m.monthLabel === selectedMonth)
    if (isValid) return
    // No month in the URL, or it names a month that doesn't exist (stale link,
    // typo) — fall back to latest and make that resolution explicit in the URL.
    applyMonth(months.at(-1)!.monthLabel, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months, selectedMonth])

  return (
    <MonthContext.Provider
      value={{
        months: months ?? [],
        selectedMonth,
        setSelectedMonth: (month: string) => applyMonth(month, false),
        loading,
        error,
        refetchToken,
        refetch: () => setRefetchToken((t) => t + 1),
      }}
    >
      {children}
    </MonthContext.Provider>
  )
}

export function useMonthContext() {
  const ctx = useContext(MonthContext)
  if (!ctx) throw new Error('useMonthContext must be used within a MonthProvider')
  return ctx
}
