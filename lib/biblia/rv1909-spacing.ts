// Espacios perdidos en el proveedor, cotejados con eBible y Bible Aquifer.
const entries = {
  'DEU/31': { verse: 21, words: ['hoy', 'antes'] },
  'PSA/22': { verse: 27, words: ['humillarán', 'delante'] },
  'JHN/11': { verse: 48, words: ['quitarán', 'nuestro'] },
} as const

export function rv1909SpacingVerse(book: string, chapter: number) {
  const key = `${book}/${chapter}`
  return Object.hasOwn(entries, key) ? entries[key as keyof typeof entries] : undefined
}

function spacePosition(text: string, words: readonly string[], separator: string) {
  const pattern = new RegExp(`(?<![\\p{L}\\p{M}])${words.join(separator)}(?![\\p{L}\\p{M}])`, 'giu')
  const matches = Array.from(text.matchAll(pattern))
  return matches.length === 1 ? matches[0].index + words[0].length : -1
}

export function restoreRv1909Spacing(text: string, words: readonly string[]) {
  const index = spacePosition(text, words, '')
  return index < 0 ? text : `${text.slice(0, index)} ${text.slice(index)}`
}

/** Valida la cita histórica antes de desplazar una marca guardada. */
export function projectRv1909Highlight<T extends {
  translation: string; book: string; chapter: number; verse: number; start: number; end: number; quote: string
}>(mark: T, text: string): T | null {
  if (mark.end <= text.length && text.slice(mark.start, mark.end) === mark.quote) return mark
  if (mark.translation !== 'spa_r09') return null
  const entry = rv1909SpacingVerse(mark.book, mark.chapter)
  if (entry?.verse !== mark.verse) return null
  const index = spacePosition(text, entry.words, ' ')
  if (index < 0) return null
  const original = text.slice(0, index) + text.slice(index + 1)
  if (mark.end > original.length || original.slice(mark.start, mark.end) !== mark.quote) return null
  const start = mark.start >= index ? mark.start + 1 : mark.start
  const end = mark.end > index ? mark.end + 1 : mark.end
  return { ...mark, start, end, quote: text.slice(start, end) }
}
