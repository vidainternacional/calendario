'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { studyGlossScore } from '@/lib/biblia/word-study-match'
import { createPortal } from 'react-dom'
import { buscarUsosDePalabra, cargarPalabrasDelVersiculo, type UsoDePalabra } from '@/app/actions/biblia-palabras'

type Result = Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type Word = Result['editions'][number]['words'][number]
type Uses = Awaited<ReturnType<typeof buscarUsosDePalabra>>
type UsesCache = { current: Map<string,Promise<Uses>> }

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
      <p><span className="text-xs opacity-70">Lema · </span><strong dir="auto">{part.lemma}</strong>{part.strongNumber && <span className="ml-2 text-xs opacity-75">Strong {part.strongNumber}</span>}</p>
      {part.glossEs && part.glossEs !== word.glossEs && <p className="mt-1">{part.glossEs}</p>}
      {part.alternativeGlossesEs?.length>0&&<p className="mt-1"><strong>Otros sentidos registrados: </strong>{part.alternativeGlossesEs.join('; ')}</p>}
      {part.meaningsEs?.length>1&&<p className="mt-1"><strong>Sentidos del mismo lema, según contexto: </strong>{part.meaningsEs.join('; ')}</p>}
      {part.definition&&<details className="mt-1"><summary className="cursor-pointer py-2 text-xs font-semibold">Definición de la fuente</summary><p className="whitespace-pre-wrap text-xs">{part.definition}</p></details>}
      {part.morphologySummary && <p className="mt-1 opacity-80">{part.morphologySummary}</p>}
      {part.tokenKind === 'word' && <Concordancias cache={cache} lexicalId={part.lexicalId} onNavigate={onNavigate} />}
    </div>)}
    {!word.glossEs && !word.morphemes.some(part => part.glossEs) && <p className="text-sm opacity-75">No hay una glosa española aprobada para esta palabra. Se conserva el lema y el análisis disponibles.</p>}
  </div>
}

export default function BibleVerseWords({ reference, mode, request, onClose, onNavigate }: {
  request?:{term:string;sequence:number;anchor:HTMLElement}|null
  reference:string;mode:'claro'|'oscuro'|'sepia';onClose:()=>void;onNavigate:(ref:UsoDePalabra)=>void
}) {
  const panel=useRef<HTMLDivElement>(null)
  const [position,setPosition]=useState({left:8,top:8,width:300,maxHeight:280})
  const [result,setResult]=useState<Result|null>(null)
  const [selected,setSelected]=useState<{term:string;id:string}|null>(null)
  const usesCache=useRef<Map<string,Promise<Uses>>>(new Map())
  useLayoutEffect(()=>{
    if(!request)return
    const place=()=>{
      const rect=request.anchor.getBoundingClientRect(),width=Math.min(320,window.innerWidth-24),maxHeight=Math.min(300,window.innerHeight-32)
      const height=maxHeight
      setPosition({width,maxHeight,left:Math.max(12,Math.min(rect.left,window.innerWidth-width-12)),top:Math.max(12,rect.bottom+height+12<window.innerHeight?rect.bottom+8:rect.top-height-8)})
    }
    place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
    const outside=(event:PointerEvent)=>{const target=event.target as Node;if(!panel.current?.contains(target)&&!request.anchor.contains(target))onClose()}
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.stopPropagation();onClose();request.anchor.focus()}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
    return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[request,onClose,result])
  useEffect(()=>{
    if(!request||result)return
    let active=true
    cargarPalabrasDelVersiculo(reference).then(value=>{if(active)setResult(value)}).catch(()=>{if(active)setResult({status:'error',editions:[]})})
    return()=>{active=false}
  },[request,result,reference])
  if(!request)return null
  const words=result?.editions.flatMap((edition,editionIndex)=>edition.words.map(word=>({edition,word,id:`${editionIndex}:${word.displayWordIndex}`})))??[]
  const matches=words.map(item=>({...item,score:studyGlossScore(request.term,[item.word.glossEs,...item.word.morphemes.flatMap(part=>[part.glossEs,...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[])])])})).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
  const chosen=words.find(item=>selected?.term===request.term&&item.id===selected.id)??(matches.length===1?matches[0]:null)
  const palette=mode==='oscuro'?'border-slate-600 bg-slate-900 text-slate-100':mode==='sepia'?'border-[#cdb991] bg-[#fff8e8] text-[#493c2d]':'border-slate-200 bg-white text-slate-800'
  return createPortal(<div ref={panel} role="dialog" aria-label={`Estudio de palabra: ${request.term}`} className={`fixed z-[120] overflow-y-auto overscroll-contain rounded-2xl border p-3 font-sans text-sm leading-5 shadow-xl ${palette}`} style={position}>
    <div className="flex items-center justify-between gap-3"><strong>{request.term}</strong><button type="button" aria-label="Cerrar estudio de palabra" className="grid h-9 w-9 place-items-center rounded-full border border-current/20" onClick={()=>{onClose();request.anchor.focus()}}>×</button></div>
    <p className="mb-2 text-[11px] opacity-70">{reference}</p>
    {!result?<p>Cargando significado…</p>:result.status==='error'?<><p>No se pudo consultar el léxico.</p><button type="button" className="min-h-11 underline" onClick={()=>setResult(null)}>Reintentar</button></>:<>
      {!matches.length&&<p className="text-xs opacity-80">Vocabulario original del pasaje. Elige un término para ver su lema, sentido y concordancias.</p>}
      {matches.length>0&&<p className="text-xs opacity-75">Sentido registrado en el léxico; su uso depende del contexto.</p>}
      {!chosen&&<div className="mt-2 flex flex-wrap gap-1">{(matches.length?matches:words).slice(0,20).map(item=><button type="button" key={item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-10 rounded-lg border border-current/20 px-2 text-xs" dir="auto">{item.word.glossEs||item.word.surfaceForm}</button>)}</div>}
      {chosen&&<><p className="mt-2 font-semibold" dir="auto">{chosen.word.surfaceForm}</p><WordDetail key={chosen.id} cache={usesCache} word={chosen.word} onNavigate={onNavigate}/><p className="text-[10px] opacity-65">{chosen.edition.source.name} · {chosen.edition.source.attribution}</p></>}
      <details className="mt-2"><summary className="cursor-pointer py-2 text-xs font-semibold">Ver palabras originales del pasaje</summary><div className="flex flex-wrap gap-1">{words.map(item=><button type="button" key={item.id} aria-pressed={chosen?.id===item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-10 rounded-lg border border-current/20 px-2 text-xs" dir="auto">{item.word.surfaceForm}{item.word.glossEs?` · ${item.word.glossEs}`:''}</button>)}</div></details>
    </>}
  </div>,document.body)
}
