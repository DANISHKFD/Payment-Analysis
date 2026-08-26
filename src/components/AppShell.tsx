import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { PAYMENT_SYSTEMS } from '../lib/types'
import { MonthSelector } from './MonthSelector'
import { ThemeToggle } from './ThemeToggle'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-series-1 text-white' : 'text-ink-secondary hover:bg-plane hover:text-ink'
  }`

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-plane text-ink">
      <header className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="text-base font-semibold text-ink">
            NPCI Payment Analytics
          </NavLink>
          <div className="flex items-center gap-3">
            <MonthSelector />
            <ThemeToggle />
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 pb-3">
          <NavLink to="/" end className={navLinkClass}>
            Overview
          </NavLink>
          {PAYMENT_SYSTEMS.map((sys) => (
            <NavLink key={sys} to={`/system/${sys}`} className={navLinkClass}>
              {sys}
            </NavLink>
          ))}
          <NavLink to="/entity" className={navLinkClass}>
            Entity
          </NavLink>
          <NavLink to="/trends" className={navLinkClass}>
            Trends
          </NavLink>
          <NavLink to="/upload" className={navLinkClass}>
            Upload
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  )
}
