import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { SetupNeeded } from './components/SetupNeeded'
import { AdminProvider } from './lib/AdminContext'
import { MonthProvider } from './lib/MonthContext'
import { isSupabaseConfigured } from './lib/supabase'
import { Overview } from './pages/Overview'
import { Settings } from './pages/Settings'

const SystemDetail = lazy(() => import('./pages/SystemDetail').then((m) => ({ default: m.SystemDetail })))
const EntityDrilldown = lazy(() =>
  import('./pages/EntityDrilldown').then((m) => ({ default: m.EntityDrilldown })),
)
const Trends = lazy(() => import('./pages/Trends').then((m) => ({ default: m.Trends })))
// Upload pulls in the xlsx parsing library, which is large and only needed here.
const Upload = lazy(() => import('./pages/Upload').then((m) => ({ default: m.Upload })))
// Analytics pulls in @mui/x-charts + @mui/material + emotion, only needed here.
const Analytics = lazy(() => import('./pages/Analytics').then((m) => ({ default: m.Analytics })))

function App() {
  if (!isSupabaseConfigured) return <SetupNeeded />

  return (
    <MonthProvider>
      <AdminProvider>
        <AppShell>
          <Suspense
            fallback={<div className="h-64 animate-pulse rounded-lg border border-hairline bg-surface" />}
          >
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/system/:id" element={<SystemDetail />} />
              <Route path="/entity" element={<EntityDrilldown />} />
              <Route path="/trends" element={<Trends />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/upload" element={<Upload />} />
            </Routes>
          </Suspense>
        </AppShell>
      </AdminProvider>
    </MonthProvider>
  )
}

export default App
