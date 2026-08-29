import { useTheme, type ThemeChoice } from '../lib/theme'

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export function ThemeToggle() {
  const [choice, setChoice] = useTheme()

  return (
    <div className="flex rounded-md border border-hairline p-0.5 text-xs">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => setChoice(opt.value)}
          aria-pressed={choice === opt.value}
          className={`min-h-8 rounded px-2 py-1 transition-colors [@media(pointer:coarse)]:min-h-11 ${
            choice === opt.value ? 'bg-plane text-ink' : 'text-ink-muted hover:text-ink-secondary'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
