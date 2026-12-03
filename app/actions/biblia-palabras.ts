'use server'

import { createClient } from '@/lib/neon/biblical-client'
import { getVidaBiblicalTextualStudy } from '@/lib/estudios/multilingual-biblical-textual-study'

export async function cargarPalabrasDelVersiculo(pasaje: string) {
  if (typeof pasaje !== 'string' || pasaje.length > 150 || !/\s\d{1,3}:\d{1,3}$/.test(pasaje)) {
    return { status: 'error' as const, editions: [] }
  }
  try {
    const db = await createClient()
    const { data: { user } } = await db.auth.getUser()
    if (!user) return { status: 'error' as const, editions: [] }
    const bundle = await getVidaBiblicalTextualStudy(pasaje)
    if (!bundle) return { status: 'error' as const, editions: [] }
    return { status: 'ready' as const, editions: bundle.editions.map(edition => ({
      language: edition.language, source: edition.source, words: edition.words,
    })) }
  } catch { return { status: 'error' as const, editions: [] } }
}

export type UsoDePalabra = { bookCode: string; bookName: string; chapter: number; verse: number }

/** Concordancia del mismo identificador léxico, nunca por parecido de glosas. */
export async function buscarUsosDePalabra(lexicalId: string): Promise<{ status: 'ready' | 'error'; references: UsoDePalabra[] }> {
  const failure = { status: 'error' as const, references: [] }
  if (typeof lexicalId !== 'string' || !/^[\w.:-]{1,100}$/.test(lexicalId)) return failure
  try {
    const db = await createClient()
    const { data: { user } } = await db.auth.getUser()
    if (!user) return failure
    const { data: entries, error: entryError } = await db.from('biblical_lexical_entries')
      .select('id').eq('lexical_id', lexicalId).eq('enabled', true).eq('review_status', 'approved').limit(20)
    if (entryError) return failure
    if (!entries?.length) return { status: 'ready', references: [] }
    const { data: rows, error } = await db.from('biblical_word_occurrences')
      .select('book_code,chapter,verse').in('lexical_entry_id', entries.map((entry: { id: string }) => entry.id))
      .eq('enabled', true).eq('review_status', 'approved')
      .order('book_code').order('chapter').order('verse').order('word_index').limit(60)
    if (error) return failure
    const occurrences = (rows ?? []) as Array<{ book_code: string; chapter: number; verse: number }>
    const codes = [...new Set(occurrences.map(row => row.book_code))]
    if (!codes.length) return { status: 'ready', references: [] }
    const { data: books, error: bookError } = await db.from('biblical_books').select('code,name_es')
      .in('code', codes).eq('enabled', true).eq('review_status', 'approved')
    if (bookError) return failure
    const names = new Map((books ?? []).map((book: { code: string; name_es: string }) => [book.code, book.name_es]))
    const seen = new Set<string>(), references: UsoDePalabra[] = []
    for (const row of occurrences) {
      const key = `${row.book_code}:${row.chapter}:${row.verse}`
      if (seen.has(key) || !names.has(row.book_code)) continue
      seen.add(key)
      references.push({ bookCode: row.book_code, bookName: String(names.get(row.book_code)), chapter: row.chapter, verse: row.verse })
      if (references.length === 24) break
    }
    return { status: 'ready', references }
  } catch { return failure }
}
