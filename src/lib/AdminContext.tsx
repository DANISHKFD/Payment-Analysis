import { createContext, useContext, useState, type ReactNode } from 'react'
import { verifyAdminPassword } from './api'

const SESSION_KEY = 'npci-dashboard-admin-password'

/** The stored admin password, for callers (Upload) that need it directly. Not reactive. */
export function getAdminPassword(): string | null {
  return sessionStorage.getItem(SESSION_KEY)
}

interface AdminContextValue {
  isAdmin: boolean
  /** Verifies the password against the server and, on success, starts the session. */
  login: (password: string) => Promise<boolean>
  logout: () => void
}

const AdminContext = createContext<AdminContextValue | null>(null)

/**
 * A lightweight, client-side "admin session" gate — not a real auth system.
 * It only controls whether Upload is shown/reachable in the UI; the actual
 * security boundary is unchanged and still enforced server-side by the
 * upload-month function checking UPLOAD_PASSWORD on every write.
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(() => getAdminPassword() !== null)

  async function login(password: string): Promise<boolean> {
    const ok = await verifyAdminPassword(password)
    if (ok) {
      sessionStorage.setItem(SESSION_KEY, password)
      setIsAdmin(true)
    }
    return ok
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY)
    setIsAdmin(false)
  }

  return <AdminContext.Provider value={{ isAdmin, login, logout }}>{children}</AdminContext.Provider>
}

export function useAdminSession() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdminSession must be used within an AdminProvider')
  return ctx
}
