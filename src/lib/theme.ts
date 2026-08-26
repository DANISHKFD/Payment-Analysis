import { useEffect, useState } from 'react'

export type ThemeChoice = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'npci-dashboard-theme'

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement
  if (choice === 'system') {
    root.removeAttribute('data-theme')
  } else {
    root.setAttribute('data-theme', choice)
  }
}

export function useTheme(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const [choice, setChoice] = useState<ThemeChoice>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  })

  useEffect(() => {
    applyTheme(choice)
    localStorage.setItem(STORAGE_KEY, choice)
  }, [choice])

  return [choice, setChoice]
}

function resolveColorScheme(): 'light' | 'dark' {
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'light' || attr === 'dark') return attr
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * The actual light/dark mode in effect right now, reactive to both OS
 * scheme changes and in-app toggle changes made from any other component
 * (unlike useTheme(), which owns independent local state for the toggle
 * button itself and won't reflect changes made elsewhere).
 */
export function useResolvedColorScheme(): 'light' | 'dark' {
  const [resolved, setResolved] = useState(resolveColorScheme)

  useEffect(() => {
    const update = () => setResolved(resolveColorScheme())
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', update)

    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    return () => {
      media.removeEventListener('change', update)
      observer.disconnect()
    }
  }, [])

  return resolved
}
