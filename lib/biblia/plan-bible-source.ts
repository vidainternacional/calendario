import {selectedVerseText} from './verse-compare'
export const BIBLE_SOURCE_API = '/api/biblia/fuente'

export function bibleChapterUrl(translation: string, book: string, chapter: number) {
  return `${BIBLE_SOURCE_API}/${encodeURIComponent(translation)}/${encodeURIComponent(book)}/${chapter}.json`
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
