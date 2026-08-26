import { createTheme, ThemeProvider } from '@mui/material/styles'
import { useMemo, type ReactNode } from 'react'
import { useResolvedColorScheme } from '../../lib/theme'

/**
 * Scoped MUI theme for the @mui/x-charts components only — mode-synced to
 * the app's existing light/dark toggle so the charts don't render a white
 * card in dark mode, but otherwise left at MUI's own default palette
 * (no mapping to the app's --series-* tokens, by design).
 */
export function MuiChartsThemeProvider({ children }: { children: ReactNode }) {
  const mode = useResolvedColorScheme()
  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode])

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}
