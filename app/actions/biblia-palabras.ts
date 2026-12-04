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
    const ids=[...new Set(bundle.editions.flatMap(edition=>edition.words.flatMap(word=>word.morphemes.map(part=>part.lexicalId))))]
    const {data:entries,error:entryError}=await db.from('biblical_lexical_entries').select('id,lexical_id,lemma,display_gloss_es,definition,source_gloss').in('lexical_id',ids).eq('enabled',true).eq('review_status','approved').limit(1000)
    type Lexical={id:string;lexical_id:string;lemma:string;display_gloss_es:string|null;definition:string|null;source_gloss:string|null}
    const lexical=(entryError?[]:entries??[]) as Lexical[]
    const lemmas=[...new Set(lexical.map(entry=>entry.lemma).filter(Boolean))]
    const {data:relatedRows,error:relatedError}=lemmas.length?await db.from('biblical_lexical_entries').select('id,lexical_id,lemma,display_gloss_es').in('lemma',lemmas).eq('enabled',true).eq('review_status','approved').limit(300):{data:[],error:null}
    const related=(relatedError?[]:relatedRows??[]) as Lexical[]
    const allIds=[...new Set([...lexical,...related].map(entry=>entry.id))]
    const {data:glosses,error:glossError}=allIds.length?await db.from('biblical_hebrew_spanish_glosses').select('lexical_entry_id,display_gloss_es,alternative_glosses_es').in('lexical_entry_id',allIds).in('status',['manual_approved','verified_derived']).limit(1000):{data:[],error:null}
    type Gloss={lexical_entry_id:string;display_gloss_es:string;alternative_glosses_es:string[]}
    const editorial=new Map(((glossError?[]:glosses??[]) as Gloss[]).map(row=>[row.lexical_entry_id,row]))
    const byId=new Map(lexical.map(entry=>[entry.lexical_id,entry]))
    return { status: 'ready' as const, editions: bundle.editions.map(edition => ({
      language:edition.language,source:edition.source,words:edition.words.map(word=>{
        const morphemes=word.morphemes.map(part=>{
          const entry=byId.get(part.lexicalId),gloss=entry?editorial.get(entry.id):undefined
          return {...part,glossEs:part.glossEs||entry?.display_gloss_es||gloss?.display_gloss_es||null,alternativeGlossesEs:gloss?.alternative_glosses_es??[],meaningsEs:entry?[...new Set(related.filter(item=>item.lemma===entry.lemma).flatMap(item=>[item.display_gloss_es,editorial.get(item.id)?.display_gloss_es,...(editorial.get(item.id)?.alternative_glosses_es??[])]).filter((value):value is string=>!!value))]:[],definition:entry?.definition??null,sourceGloss:entry?.source_gloss??null}
        })
        return {...word,glossEs:word.glossEs||morphemes.map(part=>part.glossEs).filter(Boolean).join(' + ')||null,morphemes}
      }),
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
