import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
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

export function MonthProvider({ children }: { children: ReactNode }) {
  const [refetchToken, setRefetchToken] = useState(0)
  const { data: months, loading, error } = useAsync(fetchMonths, [refetchToken])
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedMonth && months && months.length > 0) {
      setSelectedMonth(months.at(-1)!.monthLabel)
    }
  }, [months, selectedMonth])

  return (
    <MonthContext.Provider
      value={{
        months: months ?? [],
        selectedMonth,
        setSelectedMonth,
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
