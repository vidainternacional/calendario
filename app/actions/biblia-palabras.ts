'use server'

import { dictamenRv1909 } from '@/lib/biblia/rv1909-dictamenes'
import { createClient } from '@/lib/neon/biblical-client'
import { getReaderBiblicalTextualStudy } from '@/lib/estudios/multilingual-biblical-textual-study'

// Glosas de estudio traducidas y contrastadas a partir de TBESH (STEPBible/Tyndale House, CC BY 4.0).
// Identificadores completos: no extrapolar a homónimos ni a otros idiomas por un prefijo Strong.
const ARAMAIC_SOURCE={
  label:'STEPBible / Tyndale House · CC BY 4.0',
  url:'https://github.com/STEPBible/STEPBible-Data/blob/master/Lexicons/TBESH%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Hebrew%20-%20STEPBible.org%20CC%20BY.txt',
}
const ARAMAIC_STUDY:Record<string,{gloss:string;senses:string[]}>={
  H1768:{gloss:'que',senses:['de','porque']},
  H4430:{gloss:'rey',senses:[]},
  H4481:{gloss:'de',senses:['desde','a partir de']},
  H5922:{gloss:'sobre',senses:['acerca de','por causa de','contra']},
  H0426:{gloss:'Dios',senses:['deidad']},
  H3606:{gloss:'todo',senses:['cada uno','totalidad']},
  H3809:{gloss:'no',senses:['nada']},
  H0560:{gloss:'decir',senses:['hablar','contar','mandar']},
  H1934:{gloss:'ser',senses:['estar','llegar a ser','suceder']},
  H1836:{gloss:'este',senses:['esto','por esto']},
  H0116:{gloss:'entonces',senses:['después','a partir de ese momento']},
  H4437:{gloss:'reino',senses:['reinado','autoridad real']},
}

// Sentidos de estudio traducidos de TAHOT. H8159 expresa «prestar atención» en Éxodo 5:9.
const HEBREW_STUDY_SENSES:Record<string,string[]>={H0935G:['entrar'],H8159:['atender', 'prestar atención']}
const HEBREW_STUDY_SOURCE={
  label:'STEPBible / Tyndale House · TAHOT · CC BY 4.0',
  url:'https://github.com/STEPBible/STEPBible-Data',
}

export async function cargarPalabrasDelVersiculo(pasaje: string, translationId = 'spa_r09') {
  if (typeof pasaje !== 'string' || pasaje.length > 150 || !/\s\d{1,3}:\d{1,3}$/.test(pasaje) ||
      typeof translationId !== 'string' || !/^[a-z0-9_-]{1,80}$/i.test(translationId)) {
    return { status: 'error' as const, editions: [] }
  }
  try {
    const db = await createClient()
    const { data: { user } } = await db.auth.getUser()
    if (!user) return { status: 'error' as const, editions: [] }
    const bundle = await getReaderBiblicalTextualStudy(pasaje, translationId)
    if (!bundle) return { status: 'error' as const, editions: [] }
    const ids=[...new Set(bundle.editions.flatMap(edition=>edition.words.flatMap(word=>word.morphemes.map(part=>part.lexicalId))))]
    const {data:entries,error:entryError}=await db.from('biblical_lexical_entries').select('id,language,lexical_id,lemma,display_gloss_es,definition,source_gloss').in('lexical_id',ids).eq('enabled',true).eq('review_status','approved').limit(1000)
    type Lexical={id:string;language:string;lexical_id:string;lemma:string;display_gloss_es:string|null;definition:string|null;source_gloss:string|null}
    const lexical=(entryError?[]:entries??[]) as Lexical[]
    const lemmas=[...new Set(lexical.map(entry=>entry.lemma).filter(Boolean))]
    const {data:relatedRows,error:relatedError}=lemmas.length?await db.from('biblical_lexical_entries').select('id,language,lexical_id,lemma,display_gloss_es').in('lemma',lemmas).eq('enabled',true).eq('review_status','approved').limit(300):{data:[],error:null}
    const related=(relatedError?[]:relatedRows??[]) as Lexical[]
    const allIds=[...new Set([...lexical,...related].map(entry=>entry.id))]
    const {data:glosses,error:glossError}=allIds.length?await db.from('biblical_hebrew_spanish_glosses').select('lexical_entry_id,display_gloss_es,alternative_glosses_es').in('lexical_entry_id',allIds).in('status',['manual_approved','verified_derived']).limit(1000):{data:[],error:null}
    type Gloss={lexical_entry_id:string;display_gloss_es:string;alternative_glosses_es:string[]}
    const editorial=new Map(((glossError?[]:glosses??[]) as Gloss[]).map(row=>[row.lexical_entry_id,row]))
    // Los identificadores de prefijos y sufijos pueden estar presentes en hebreo y arameo.
    const lexicalKey=(language:string,id:string,lemma:string)=>`${language}:${id}:${lemma.normalize('NFC')}`
    const entriesByKey=new Map<string,Lexical|null>()
    for(const entry of lexical){
      const key=lexicalKey(entry.language,entry.lexical_id,entry.lemma)
      entriesByKey.set(key,entriesByKey.has(key)?null:entry)
    }
    return { status: 'ready' as const, dictamen: dictamenRv1909(bundle, translationId), editions: bundle.editions.map(edition => ({
      language:edition.language,originalText:edition.originalText,source:edition.source,words:edition.words.map(word=>{
        const morphemes=word.morphemes.map(part=>{
          const entry=entriesByKey.get(lexicalKey(edition.language,part.lexicalId,part.lemma)),gloss=entry?editorial.get(entry.id):undefined
          const existing=part.glossEs||entry?.display_gloss_es||gloss?.display_gloss_es||null
          const study=!existing&&!entryError&&!glossError&&entry&&edition.language==='aramaic'&&part.tokenKind==='word'?ARAMAIC_STUDY[part.lexicalId]:undefined
          const studySenses=entry&&edition.language==='hebrew'&&part.tokenKind==='word'?HEBREW_STUDY_SENSES[part.lexicalId]:undefined
          return {...part,glossEs:existing??study?.gloss??null,studyGlossSource:study?ARAMAIC_SOURCE:null,studySensesEs:studySenses,studySensesSource:studySenses?HEBREW_STUDY_SOURCE:null,alternativeGlossesEs:study?.senses??gloss?.alternative_glosses_es??[],meaningsEs:entry?[...new Set(related.filter(item=>item.language===entry.language&&item.lemma===entry.lemma).flatMap(item=>[item.display_gloss_es,editorial.get(item.id)?.display_gloss_es,...(editorial.get(item.id)?.alternative_glosses_es??[])]).filter((value):value is string=>!!value))]:[],definition:entry?.definition??null,sourceGloss:entry?.source_gloss??null}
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
