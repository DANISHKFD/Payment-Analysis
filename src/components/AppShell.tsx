import { Menu, Settings, X, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { PAYMENT_SYSTEM_META } from '../lib/paymentSystemMeta'
import { PAYMENT_SYSTEMS } from '../lib/types'
import { MonthSelector } from './MonthSelector'

/** Coarse-pointer devices (touch) get a 44px hit area; fine-pointer (mouse) stays compact. */
const TOUCH_TARGET = '[@media(pointer:coarse)]:min-h-11'

/** A metro-line-style badge: the rail color as a filled circle, dimmed until active/hovered. */
function RailBadge({
  icon: Icon,
  color,
  size = 'sm',
  lit = true,
}: {
  icon: LucideIcon
  color: string
  size?: 'sm' | 'md'
  lit?: boolean
}) {
  const dims = size === 'md' ? 'h-6 w-6' : 'h-5 w-5'
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full text-white transition-opacity duration-150 ${dims} ${lit ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}
      style={{ backgroundColor: color }}
    >
      <Icon size={size === 'md' ? 13 : 11} strokeWidth={2.5} aria-hidden="true" />
    </span>
  )
}

function NavItem({
  to,
  end,
  label,
  title,
  icon: Icon,
  color = 'var(--primary)',
  variant = 'inline',
  emphasis = false,
  roundel = false,
  onClick,
}: {
  to: string
  end?: boolean
  label: string
  /** Native tooltip + accessible hint — e.g. a payment system's full name behind its acronym. */
  title?: string
  icon?: LucideIcon
  color?: string
  variant?: 'inline' | 'block'
  /** Stronger weight for the one destination that should anchor the nav (Overview). */
  emphasis?: boolean
  /** Render `icon` as a filled rail-color roundel (payment systems) instead of a bare glyph. */
  roundel?: boolean
  onClick?: () => void
}) {
  const weight = emphasis ? 'font-semibold' : 'font-medium'

  if (variant === 'block') {
    return (
      <NavLink
        to={to}
        end={end}
        title={title}
        onClick={onClick}
        className={({ isActive }) =>
          `flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm ${weight} transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary ${TOUCH_TARGET} ${
            isActive ? 'bg-accent text-accent-foreground' : 'text-ink-secondary hover:bg-accent hover:text-accent-foreground'
          }`
        }
      >
        {Icon && roundel ? (
          <RailBadge icon={Icon} color={color} size="md" />
        ) : Icon ? (
          <Icon size={16} strokeWidth={2} style={{ color }} aria-hidden="true" />
        ) : null}
        {label}
      </NavLink>
    )
  }

  return (
    <NavLink
      to={to}
      end={end}
      title={title}
      className={`group relative flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-sm ${weight} text-ink-secondary transition-colors duration-150 hover:text-ink focus:outline-none focus:ring-2 focus:ring-primary ${TOUCH_TARGET}`}
    >
      {({ isActive }) => (
        <>
          {roundel ? (
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-150 ${
                isActive ? 'opacity-100' : 'opacity-50 group-hover:opacity-100'
              }`}
              style={{ backgroundColor: color }}
            />
          ) : Icon ? (
            <Icon size={15} strokeWidth={2} style={{ color }} aria-hidden="true" />
          ) : null}
          <span className={isActive ? 'text-ink' : ''}>{label}</span>
          <span
            aria-hidden="true"
            className={`absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full transition-transform duration-150 ${
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
            }`}
            style={{ backgroundColor: color }}
          />
        </>
      )}
    </NavLink>
  )
}

function Divider() {
  return <span aria-hidden="true" className="mx-1.5 h-5 w-px shrink-0 bg-hairline" />
}

function Logo() {
  return (
    <NavLink
      to="/"
      className="flex min-w-0 shrink items-center gap-2.5 rounded-md text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-primary-foreground"
        style={{ backgroundColor: 'var(--primary)' }}
      >
        ₹
      </span>
      <span className="truncate font-display">NPCI Payment Analytics</span>
    </NavLink>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = () => setMobileOpen(false)

  return (
    <div className="min-h-screen bg-plane text-ink">
      <a
        href="#main-content"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-hairline bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
          <Logo />

          <nav aria-label="Primary" className="hidden min-w-0 flex-1 flex-wrap items-center gap-y-1 md:flex">
            <NavItem to="/" end label="Overview" emphasis />

            <Divider />

            {PAYMENT_SYSTEMS.map((sys) => {
              const meta = PAYMENT_SYSTEM_META[sys]
              return (
                <NavItem
                  key={sys}
                  to={`/system/${sys}`}
                  label={sys}
                  title={meta.fullName}
                  color={meta.color}
                  roundel
                />
              )
            })}

            <Divider />

            <NavItem to="/entity" label="Entity" />
            <NavItem to="/trends" label="Trends" />
            <NavItem to="/analytics" label="Analytics" />
          </nav>

          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <MonthSelector />
            <NavLink
              to="/settings"
              title="Settings"
              aria-label="Settings"
              className={({ isActive }) =>
                `flex h-9 w-9 items-center justify-center rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${TOUCH_TARGET} ${
                  isActive ? 'bg-accent text-accent-foreground' : 'text-ink-secondary hover:bg-accent hover:text-accent-foreground'
                }`
              }
            >
              <Settings size={17} strokeWidth={2} aria-hidden="true" />
            </NavLink>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className={`ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-primary md:hidden ${TOUCH_TARGET} [@media(pointer:coarse)]:w-11`}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        <div
          id="mobile-nav"
          className={`grid transition-[grid-template-rows] duration-200 ease-out md:hidden ${
            mobileOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="border-t border-hairline px-4 py-3" inert={!mobileOpen}>
              <nav aria-label="Primary" className="flex flex-col gap-0.5">
                <NavItem to="/" end label="Overview" variant="block" emphasis onClick={closeMobile} />

                <p className="mt-3 mb-1 px-3 text-xs font-medium tracking-wide text-ink-muted uppercase">
                  Payment systems
                </p>
                {PAYMENT_SYSTEMS.map((sys) => {
                  const meta = PAYMENT_SYSTEM_META[sys]
                  return (
                    <NavItem
                      key={sys}
                      to={`/system/${sys}`}
                      label={sys}
                      title={meta.fullName}
                      icon={meta.icon}
                      color={meta.color}
                      variant="block"
                      roundel
                      onClick={closeMobile}
                    />
                  )
                })}

                <div className="my-2 h-px bg-hairline" />

                <NavItem to="/entity" label="Entity" variant="block" onClick={closeMobile} />
                <NavItem to="/trends" label="Trends" variant="block" onClick={closeMobile} />
                <NavItem to="/analytics" label="Analytics" variant="block" onClick={closeMobile} />
                <NavItem to="/settings" label="Settings" icon={Settings} variant="block" onClick={closeMobile} />
              </nav>

              <div className="mt-3 border-t border-hairline pt-3">
                <MonthSelector />
              </div>
            </div>
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 focus:outline-none">
        {children}
      </main>
    </div>
  )
}
