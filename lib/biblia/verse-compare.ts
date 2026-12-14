export const HEBREW_BIBLE_ID = 'hbo_wlc'
export const GREEK_BIBLE_ID = 'grc_gtr'

export const ORIGINAL_BIBLE_EDITIONS = {
  [HEBREW_BIBLE_ID]: { name: 'Biblia hebrea · Tanaj', shortName: 'WLC', lang: 'he', direction: 'rtl' },
  [GREEK_BIBLE_ID]: { name: 'Nuevo Testamento en griego · Textus Receptus', shortName: 'TR', lang: 'grc', direction: 'ltr' },
} as const

export function originalBibleEdition(id: string) {
  return Object.hasOwn(ORIGINAL_BIBLE_EDITIONS, id)
    ? ORIGINAL_BIBLE_EDITIONS[id as keyof typeof ORIGINAL_BIBLE_EDITIONS]
    : undefined
}

const greekBooks = new Set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' '))

export function comparisonNotice(current: string, target: string, book?: string, chapter?: number): string | null {
  if (current === target) return null
  if (current === HEBREW_BIBLE_ID || target === HEBREW_BIBLE_ID) {
    return 'El Tanaj usa numeración hebrea. La comparación por versículo requiere una correspondencia verificada.'
  }
  if (current !== GREEK_BIBLE_ID && target !== GREEK_BIBLE_ID) return null

  if (book && !greekBooks.has(book)) return 'Textus Receptus contiene el Nuevo Testamento.'
  // RV1909 agrupa los dos últimos segmentos de estos capítulos de forma distinta al TR.
  if ([current, target].includes('spa_r09') && book && chapter &&
      !(book === 'ACT' && chapter === 19) && !(book === '2CO' && chapter === 13)) return null
  return 'La comparación con Textus Receptus requiere una correspondencia verificada para este pasaje.'
}

export function canCompareVerseNumbers(current: string, target: string, book?: string, chapter?: number) {
  return comparisonNotice(current, target, book, chapter) === null
}

/** El catálogo y las ediciones licenciadas se resuelven en el mismo servidor que el lector. */
export const BIBLE_SOURCE_API = '/api/biblia/fuente'

export function bibleChapterUrl(translation: string, book: string, chapter: number) {
  return `${BIBLE_SOURCE_API}/${encodeURIComponent(translation)}/${encodeURIComponent(book)}/${chapter}.json`
}

/** No se solicita un libro inexistente en una edición que cubre un solo testamento. */
export function editionContainsBook(translation: string, book: string) {
  if (translation === HEBREW_BIBLE_ID) return !greekBooks.has(book)
  if (translation === GREEK_BIBLE_ID) return greekBooks.has(book)
  return true
}

/** Referencia de consulta en la edición destino, no una equivalencia editorial.
 * La equivalencia exacta sigue protegida por canCompareVerseNumbers.
 * Para los límites conocidos de Joel y Malaquías se ofrece el capítulo de contexto.
 */
export function comparisonContextChapter(current: string, target: string, book: string, chapter: number) {
  if (current === HEBREW_BIBLE_ID && target !== HEBREW_BIBLE_ID) {
    if (book === 'MAL' && chapter === 3) return 3
    if (book === 'JOL' && chapter >= 3) return chapter - 1
  }
  if (target === HEBREW_BIBLE_ID) {
    if (book === 'MAL' && chapter === 4) return 3
    if (book === 'JOL' && chapter === 3) return 4
  }
  return chapter
}

export function chapterContextVerses(payload: unknown): Array<{number: number; text: string}> {
  if (!payload || typeof payload !== 'object') return []
  const content = (payload as {chapter?: {content?: unknown}}).chapter?.content
  if (!Array.isArray(content)) return []
  return content.flatMap(item => {
    if (item?.type !== 'verse' || !Number.isSafeInteger(item.number)) return []
    const text = selectedVerseText(payload, item.number)
    return text ? [{number: item.number, text}] : []
  })
}

/** Extrae solo el versículo pedido, sin sustituirlo por el primero o el capítulo. */
export function selectedVerseText(payload: unknown, number: number): string | null {
  if (!Number.isSafeInteger(number) || number < 1 || !payload || typeof payload !== 'object') return null
  const chapter = (payload as { chapter?: { content?: unknown } }).chapter
  if (!Array.isArray(chapter?.content)) return null
  const verse = chapter.content.find(item => item && typeof item === 'object' && item.type === 'verse' && item.number === number)
  if (!verse || !Array.isArray(verse.content)) return null
  const text = verse.content.map((part: unknown) => typeof part === 'string' ? part : part && typeof part === 'object' && 'text' in part && typeof part.text === 'string' ? part.text : '').join(' ').replace(/\s+/g, ' ').trim()
  return text || null
}
