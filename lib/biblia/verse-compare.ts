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
