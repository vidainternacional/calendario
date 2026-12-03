'use client'

import { useEffect, useRef, useState } from 'react'
import { buscarUsosDePalabra, cargarPalabrasDelVersiculo, type UsoDePalabra } from '@/app/actions/biblia-palabras'

type Result = Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type Word = Result['editions'][number]['words'][number]
type Uses = Awaited<ReturnType<typeof buscarUsosDePalabra>>
type UsesCache = { current: Map<string,Promise<Uses>> }
const languages = { hebrew: 'Hebreo', aramaic: 'Arameo', greek: 'Griego' }

function Concordancias({ lexicalId, cache, onNavigate }: { lexicalId: string; cache: UsesCache; onNavigate: (ref: UsoDePalabra) => void }) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<Awaited<ReturnType<typeof buscarUsosDePalabra>> | null>(null)
  useEffect(() => {
    if (!open || result) return
    let active = true
    let request=cache.current.get(lexicalId)
    if(!request){request=buscarUsosDePalabra(lexicalId);cache.current.set(lexicalId,request)}
    request.then(value => { if(value.status==='error')cache.current.delete(lexicalId); if (active) setResult(value) })
      .catch(() => { cache.current.delete(lexicalId); if (active) setResult({ status: 'error', references: [] }) })
    return () => { active = false }
  }, [open, result, lexicalId, cache])
  return <details onToggle={event => { if(event.target===event.currentTarget)setOpen(event.currentTarget.open) }} className="mt-3">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold">Ver concordancias de esta palabra</summary>
    {open && <div className="space-y-2 py-2" aria-live="polite">
      {!result ? <p>Cargando concordancias…</p> : result.status === 'error' ? <p>No pudimos cargar las concordancias. Cierra y vuelve a abrir esta palabra para reintentar.</p> : !result.references.length ? <p>No hay referencias disponibles para esta palabra.</p> : <>
        <p className="text-xs opacity-75">Muestra de pasajes con el mismo lema original. Su sentido depende del contexto.</p>
        <div className="flex flex-wrap gap-2">{result.references.map(ref => <button type="button" key={`${ref.bookCode}:${ref.chapter}:${ref.verse}`} onClick={() => onNavigate(ref)} className="min-h-11 rounded-xl border border-current/20 px-3 text-sm font-semibold">{ref.bookName} {ref.chapter}:{ref.verse}</button>)}</div>
      </>}
    </div>}
  </details>
}

function WordDetail({ word, cache, onNavigate }: { word: Word; cache: UsesCache; onNavigate: (ref: UsoDePalabra) => void }) {
  return <div className="space-y-4 py-3">
    {word.transliteration && <p className="text-sm italic">{word.transliteration}</p>}
    {word.glossEs && <p className="text-sm"><strong>Sentido breve: </strong>{word.glossEs}</p>}
    {word.morphemes.filter((part,index,all)=>all.findIndex(item=>item.lexicalId===part.lexicalId&&item.tokenKind===part.tokenKind)===index).map((part, index) => <div key={`${part.lexicalId}:${index}`} className="border-t border-current/15 pt-3 text-sm">
      <p><strong dir="auto">{part.lemma}</strong>{part.strongNumber && <span className="ml-2 text-xs opacity-75">Strong {part.strongNumber}</span>}</p>
      {part.glossEs && part.glossEs !== word.glossEs && <p className="mt-1">{part.glossEs}</p>}
      {part.morphologySummary && <p className="mt-1 opacity-80">{part.morphologySummary}</p>}
      {part.tokenKind === 'word' && <Concordancias cache={cache} lexicalId={part.lexicalId} onNavigate={onNavigate} />}
    </div>)}
    {!word.glossEs && !word.morphemes.some(part => part.glossEs) && <p className="text-sm opacity-75">No hay una glosa española aprobada para esta palabra. Se conserva el lema y el análisis disponibles.</p>}
  </div>
}

export default function BibleVerseWords({ reference, mode, onNavigate }: {
  reference: string; mode: 'claro' | 'oscuro' | 'sepia'; onNavigate: (ref: UsoDePalabra) => void
}) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const usesCache=useRef<Map<string,Promise<Uses>>>(new Map())
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => {
    if (!open || result) return
    let active = true
    cargarPalabrasDelVersiculo(reference).then(value => { if (active) setResult(value) })
      .catch(() => { if (active) setResult({ status: 'error', editions: [] }) })
    return () => { active = false }
  }, [open, result, reference])
  const color = mode === 'oscuro' ? 'text-slate-100' : mode === 'sepia' ? 'text-[#493c2d]' : 'text-slate-800'
  return <details className={`my-3 border-t border-current/15 px-2 font-sans ${color}`} onToggle={event => { if(event.target===event.currentTarget)setOpen(event.currentTarget.open) }}>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Palabras y concordancias · {reference}</summary>
    {open && <div className="pb-3 text-sm leading-6" aria-live="polite">
      <p className="mb-3 text-xs opacity-75">Toca una palabra del texto original para ver su sentido y concordancias. El orden no equivale palabra por palabra a la traducción española.</p>
      {!result ? <p>Cargando palabras…</p> : result.status === 'error' ? <><p>No pudimos cargar las palabras.</p><button type="button" className="min-h-11 underline" onClick={() => setResult(null)}>Reintentar</button></> : !result.editions.length ? <p>No hay análisis aprobado disponible para este versículo.</p> : result.editions.map((edition, editionIndex) => <div key={editionIndex} className="mb-3">
        <p className="mb-2 text-xs font-semibold">{languages[edition.language]}</p>
        <div className="flex flex-wrap gap-2">{edition.words.map(word => {
          const id = `${editionIndex}:${word.displayWordIndex}`
          return <button type="button" key={id} aria-expanded={selected === id} onClick={() => setSelected(selected === id ? null : id)} className={`min-h-11 rounded-xl border px-3 py-2 text-lg ${selected === id ? 'border-violet-500 bg-violet-500/15' : 'border-current/20'}`} dir="auto">{word.surfaceForm}{word.glossEs && <span className="ml-2 text-xs">{word.glossEs}</span>}</button>
        })}</div>
        {edition.words.map(word => selected === `${editionIndex}:${word.displayWordIndex}` ? <WordDetail cache={usesCache} key={selected} word={word} onNavigate={onNavigate} /> : null)}
        <p className="mt-3 text-[11px] leading-5 opacity-75">{edition.source.name} · {edition.source.attribution}</p>
      </div>)}
    </div>}
  </details>
}
