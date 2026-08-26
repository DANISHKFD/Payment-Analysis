const TRAILING_CORPORATE_FORM_WORDS = new Set(['LTD', 'LIMITED'])

/**
 * Deterministic normalization applied to every raw entity name before
 * lookup. Catches the overwhelming majority of cross-sheet spelling
 * variance (punctuation, whitespace, trailing "Ltd"/"Limited") without
 * needing a hand-maintained entry per bank.
 */
function normalizeBase(raw: string): string {
  const collapsed = raw
    .toUpperCase()
    .replace(/[.,]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const words = collapsed.split(' ')
  while (words.length > 1 && TRAILING_CORPORATE_FORM_WORDS.has(words[words.length - 1])) {
    words.pop()
  }
  return words.join(' ')
}

/**
 * Explicit overrides for real-world name divergence that normalizeBase
 * can't catch algorithmically: historical/legal name changes and known
 * spelling typos in the source data. Keyed by normalizeBase() output.
 * Extend this as new months surface new variants.
 */
const ALIAS_OVERRIDES: Record<string, string> = {
  'ICICI BANKING CORPORATION': 'ICICI BANK',
  'AIRTEL PAYMENT BANK': 'AIRTEL PAYMENTS BANK',
}

export function canonicalizeEntityName(raw: string): string {
  const base = normalizeBase(raw)
  return ALIAS_OVERRIDES[base] ?? base
}
