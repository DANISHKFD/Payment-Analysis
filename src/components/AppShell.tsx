import { BarChart3, LayoutDashboard, Search, TrendingUp, UploadCloud } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS } from '../lib/types'
import { MonthSelector } from './MonthSelector'
import { ThemeToggle } from './ThemeToggle'

const utilLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
    isActive ? 'bg-series-1 text-white' : 'text-ink-secondary hover:bg-plane hover:text-ink'
  }`

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-plane text-ink">
      <header className="sticky top-0 z-20 border-b border-hairline bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 text-base font-semibold text-ink">
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full"
              style={{
                background:
                  'linear-gradient(180deg, var(--series-1), var(--series-3) 50%, var(--series-5))',
              }}
            />
            NPCI Payment Analytics
          </NavLink>
          <div className="flex items-center gap-3">
            <MonthSelector />
            <ThemeToggle />
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 pb-3">
          <NavLink to="/" end className={utilLinkClass}>
            <LayoutDashboard size={15} strokeWidth={2} aria-hidden="true" />
            Overview
          </NavLink>

          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-hairline" />

          {PAYMENT_SYSTEMS.map((sys) => {
            const meta = PAYMENT_SYSTEM_META[sys]
            const Icon = meta.icon
            return (
              <NavLink
                key={sys}
                to={`/system/${sys}`}
                className={({ isActive }) =>
                  `group relative flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={15} strokeWidth={2} style={{ color: meta.color }} aria-hidden="true" />
                    {sys}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 -bottom-[1px] h-0.5 rounded-full transition-transform duration-150 ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                      style={{ backgroundColor: meta.color }}
                    />
                  </>
                )}
              </NavLink>
            )
          })}

          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-hairline" />

          <NavLink to="/entity" className={utilLinkClass}>
            <Search size={15} strokeWidth={2} aria-hidden="true" />
            Entity
          </NavLink>
          <NavLink to="/trends" className={utilLinkClass}>
            <TrendingUp size={15} strokeWidth={2} aria-hidden="true" />
            Trends
          </NavLink>
          <NavLink to="/analytics" className={utilLinkClass}>
            <BarChart3 size={15} strokeWidth={2} aria-hidden="true" />
            Analytics
          </NavLink>
          <NavLink to="/upload" className={utilLinkClass}>
            <UploadCloud size={15} strokeWidth={2} aria-hidden="true" />
            Upload
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  )
}
