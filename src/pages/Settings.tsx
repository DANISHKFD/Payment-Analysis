import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAdminSession } from '../lib/AdminContext'

export function Settings() {
  const { isAdmin, login, logout } = useAdminSession()
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'checking' | 'error'>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password) return
    setStatus('checking')
    try {
      const ok = await login(password)
      if (ok) {
        setPassword('')
        setStatus('idle')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="max-w-md space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Settings</h1>
        <p className="text-sm text-ink-secondary">Appearance and admin access.</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-medium text-ink">Appearance</h2>
        <ThemeToggle />
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-medium text-ink">Admin access</h2>
        <p className="text-xs text-ink-muted">Sign in to add a new month's data from Upload.</p>

        {isAdmin ? (
        <div className="space-y-4 rounded-lg border border-hairline bg-surface p-5">
          <p className="text-sm text-ink">
            Signed in as admin for this browser tab — the Upload page is now available.
          </p>
          <div className="flex items-center gap-3">
            <Link
              to="/upload"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Go to Upload
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-md border border-hairline px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              Log out
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-hairline bg-surface p-5"
        >
          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-medium text-ink">
              Admin password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (status === 'error') setStatus('idle')
              }}
              autoComplete="current-password"
              className="w-full rounded-md border border-hairline bg-transparent px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={!password || status === 'checking'}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === 'checking' ? 'Checking…' : 'Log in'}
          </button>

          {status === 'error' ? (
            <p className="text-sm" style={{ color: 'var(--status-critical)' }}>
              Incorrect password.
            </p>
          ) : null}
        </form>
        )}
      </section>
    </div>
  )
}
