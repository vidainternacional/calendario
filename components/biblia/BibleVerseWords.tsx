'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { studyCandidates,type WordStudyResult } from '@/lib/biblia/word-study-candidates'
import { loadStudyWords } from '@/lib/biblia/word-study-cache'
import { selectedVerseText } from '@/lib/biblia/verse-compare'
import { createPortal } from 'react-dom'
import { buscarUsosDePalabra, type cargarPalabrasDelVersiculo, type UsoDePalabra } from '@/app/actions/biblia-palabras'

type Result = Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type Word = Result['editions'][number]['words'][number]
type Uses = Awaited<ReturnType<typeof buscarUsosDePalabra>>
type UsesCache = { current: Map<string,Promise<Uses>> }

function Concordancias({ lexicalId, cache, translation, onExpand }: { lexicalId: string; cache: UsesCache; translation:{id:string;name:string};onExpand:(value:boolean)=>void }) {
  const [open,setOpen]=useState(false)
  const [result,setResult]=useState<Uses|null>(null)
  const [index,setIndex]=useState<number|null>(null)
  const [passage,setPassage]=useState<{key:string;text:string|null;error?:boolean}|null>(null)
  const [retry,setRetry]=useState(0)
  const chapters=useRef(new Map<string,unknown>())
  const selected=index===null?null:result?.references[index]
  const key=selected?`${translation.id}:${selected.bookCode}:${selected.chapter}:${selected.verse}`:''
  useEffect(()=>{
    if(!open||result)return
    let active=true
    let request=cache.current.get(lexicalId)
    if(!request){request=buscarUsosDePalabra(lexicalId);cache.current.set(lexicalId,request)}
    request.then(value=>{if(value.status==='error')cache.current.delete(lexicalId);if(active)setResult(value)}).catch(()=>{cache.current.delete(lexicalId);if(active)setResult({status:'error',references:[]})})
    return()=>{active=false}
  },[open,result,lexicalId,cache])
  useEffect(()=>{
    if(!selected||!open)return
    const controller=new AbortController();let active=true
    const chapterKey=`${translation.id}:${selected.bookCode}:${selected.chapter}`
    const load=async()=>{
      try{
        let payload=chapters.current.get(chapterKey)
        if(!payload){const response=await fetch(`https://bible.helloao.org/api/${encodeURIComponent(translation.id)}/${encodeURIComponent(selected.bookCode)}/${selected.chapter}.json`,{signal:controller.signal});if(!response.ok)throw Error('pasaje');payload=await response.json();if(active)chapters.current.set(chapterKey,payload)}
        if(active)setPassage({key,text:selectedVerseText(payload,selected.verse)})
      }catch{if(active)setPassage({key,text:null,error:true})}
    }
    void load();return()=>{active=false;controller.abort()}
  },[key,selected,translation.id,open,retry])
  return <details onToggle={event=>{if(event.target===event.currentTarget){setOpen(event.currentTarget.open);onExpand(event.currentTarget.open)}}} className="mt-3">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold">Ver concordancias de esta palabra</summary>
    {open&&<div className="space-y-3 py-2" aria-live="polite">
      {!result?<p>Cargando concordancias…</p>:result.status==='error'?<p>No pudimos cargar las concordancias. Cierra y vuelve a abrir esta palabra para reintentar.</p>:!result.references.length?<p>No hay referencias disponibles para esta palabra.</p>:<>
        <p className="text-xs opacity-75">Mismo lema original. Su sentido depende del contexto. Tu lectura permanece en su lugar.</p>
        {selected?<section aria-label="Pasaje de concordancia" className="space-y-3">
          <button type="button" className="min-h-11 font-semibold underline" onClick={()=>setIndex(null)}>← Volver a las concordancias</button>
          <div className="flex items-center justify-between gap-2"><button type="button" aria-label="Concordancia anterior" disabled={index===0} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/20 disabled:opacity-30" onClick={()=>setIndex(value=>Math.max(0,(value??0)-1))}>‹</button><div className="text-center"><h3 className="font-semibold">{selected.bookName} {selected.chapter}:{selected.verse}</h3><p className="text-[11px] opacity-70">{(index??0)+1} de {result.references.length} · {translation.name}</p></div><button type="button" aria-label="Concordancia siguiente" disabled={index===result.references.length-1} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/20 disabled:opacity-30" onClick={()=>setIndex(value=>Math.min(result.references.length-1,(value??0)+1))}>›</button></div>
          {passage?.key!==key?<p>Cargando pasaje…</p>:passage.error?<><p>No se pudo cargar este pasaje.</p><button type="button" className="min-h-11 underline" onClick={()=>setRetry(value=>value+1)}>Reintentar pasaje</button></>:passage.text?<p className="whitespace-pre-wrap text-base leading-7">{passage.text}</p>:<p>Este versículo no está disponible en la versión actual.</p>}
        </section>:<div className="flex flex-wrap gap-2">{result.references.map((ref,number)=><button type="button" key={`${ref.bookCode}:${ref.chapter}:${ref.verse}`} onClick={()=>setIndex(number)} className="min-h-11 rounded-xl border border-current/20 px-3 text-sm font-semibold">{ref.bookName} {ref.chapter}:{ref.verse}</button>)}</div>}
      </>}
    </div>}
  </details>
}

function WordDetail({ word, cache, translation, onExpand }: { word: Word; cache: UsesCache; translation:{id:string;name:string};onExpand:(value:boolean)=>void }) {
  return <div className="space-y-4 py-3">
    {word.transliteration && <p className="text-sm italic"><span className="not-italic opacity-70">Transliteración · </span>{word.transliteration}</p>}
    {word.glossEs && <p className="text-sm"><strong>Traducción del léxico: </strong>{word.glossEs}</p>}
    {word.morphemes.filter((part,index,all)=>all.findIndex(item=>item.lexicalId===part.lexicalId&&item.tokenKind===part.tokenKind)===index).map((part, index) => <div key={`${part.lexicalId}:${index}`} className="border-t border-current/15 pt-3 text-sm">
      <p><span className="text-xs opacity-70">Lema · </span><strong dir="auto">{part.lemma}</strong>{part.strongNumber && <span className="ml-2 text-xs opacity-75">Strong {part.strongNumber}</span>}</p>
      {part.glossEs && part.glossEs !== word.glossEs && <p className="mt-1">{part.glossEs}</p>}
      {part.alternativeGlossesEs?.length>0&&<p className="mt-1"><strong>Otros sentidos registrados: </strong>{part.alternativeGlossesEs.join('; ')}</p>}
      {part.meaningsEs?.length>1&&<p className="mt-1"><strong>Sentidos del mismo lema, según contexto: </strong>{part.meaningsEs.join('; ')}</p>}
      {part.definition&&<details className="mt-1"><summary className="cursor-pointer py-2 text-xs font-semibold">Definición de la fuente</summary><p className="whitespace-pre-wrap text-xs">{part.definition}</p></details>}
      {part.morphologySummary && <p className="mt-1 opacity-80">{part.morphologySummary}</p>}
      {part.tokenKind === 'word' && <Concordancias cache={cache} lexicalId={part.lexicalId} translation={translation} onExpand={onExpand} />}
    </div>)}
    {!word.glossEs && !word.morphemes.some(part => part.glossEs) && <p className="text-sm opacity-75">No hay una glosa española aprobada para esta palabra. Se conserva el lema y el análisis disponibles.</p>}
  </div>
}

export default function BibleVerseWords({ reference, mode, request, onClose, translation={id:'spa_r09',name:'Reina-Valera 1909'} }: {
  request?:{term:string;sequence:number;anchor:HTMLElement;data?:WordStudyResult;vocabulary?:boolean}|null
  translation?:{id:string;name:string};reference:string;mode:'claro'|'oscuro'|'sepia';onClose:()=>void;onNavigate:(ref:UsoDePalabra)=>void
}) {
  const panel=useRef<HTMLDivElement>(null)
  const [expanded,setExpanded]=useState(false)
  const [position,setPosition]=useState({left:8,top:8,width:300,maxHeight:280})
  const [fetched,setResult]=useState<Result|null>(null)
  const result=request?.data??fetched
  const [selected,setSelected]=useState<{term:string;id:string}|null>(null)
  const usesCache=useRef<Map<string,Promise<Uses>>>(new Map())
  useLayoutEffect(()=>{
    if(!request)return
    const place=()=>{
      const rect=request.anchor.getBoundingClientRect(),width=Math.min(expanded?400:320,window.innerWidth-24),maxHeight=Math.min(expanded?500:300,window.innerHeight-32)
      const height=maxHeight
      setPosition({width,maxHeight,left:Math.max(12,Math.min(rect.left,window.innerWidth-width-12)),top:Math.max(12,rect.bottom+height+12<window.innerHeight?rect.bottom+8:rect.top-height-8)})
    }
    place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
    const outside=(event:PointerEvent)=>{const target=event.target as Node;if(!panel.current?.contains(target)&&!request.anchor.contains(target))onClose()}
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.stopPropagation();onClose();request.anchor.focus()}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
    return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[request,onClose,result,expanded])
  useEffect(()=>{
    if(!request||result)return
    let active=true
    loadStudyWords(reference).then(value=>{if(active)setResult(value)}).catch(()=>{if(active)setResult({status:'error',editions:[]})})
    return()=>{active=false}
  },[request,result,reference])
  if(!request)return null
  const semitic=result?.editions.some(edition=>edition.language==='hebrew'||edition.language==='aramaic')
  const words=result?.editions.flatMap((edition,editionIndex)=>semitic&&edition.language==='greek'?[]:edition.words.filter(word=>word.surfaceForm&&word.morphemes.some(part=>part.lemma||part.glossEs||part.definition||part.meaningsEs?.length)).map(word=>({edition,word,id:`${editionIndex}:${word.displayWordIndex}`})))??[]
  const matches=studyCandidates(result,request.term)
  const chosen=words.find(item=>selected?.term===request.term&&item.id===selected.id)??(matches.length===1?matches[0]:null)
  if(result?.status==='ready'&&!matches.length&&!request.vocabulary)return null
  const palette=mode==='oscuro'?'border-slate-600 bg-slate-900 text-slate-100':mode==='sepia'?'border-[#cdb991] bg-[#fff8e8] text-[#493c2d]':'border-slate-200 bg-white text-slate-800'
  return createPortal(<div ref={panel} role="dialog" aria-label={`Estudio de palabra: ${request.term}`} className={`fixed z-[120] overflow-y-auto overscroll-contain rounded-2xl border p-3 font-sans text-sm leading-5 shadow-xl ${palette}`} style={position}>
    <div className="flex items-center justify-between gap-3"><strong>{request.term}</strong><button type="button" aria-label="Cerrar estudio de palabra" className="grid h-9 w-9 place-items-center rounded-full border border-current/20" onClick={()=>{onClose();request.anchor.focus()}}>×</button></div>
    <p className="mb-2 text-[11px] opacity-70">{reference}</p>{expanded&&<button type="button" className="min-h-11 font-semibold underline" onClick={()=>{onClose();request.anchor.scrollIntoView({block:'center',behavior:'smooth'});request.anchor.focus({preventScroll:true})}}>Volver a mi lectura · {reference}</button>}
    {!result?<p>Cargando significado…</p>:result.status==='error'?<><p>No se pudo consultar el léxico.</p><button type="button" className="min-h-11 underline" onClick={()=>setResult(null)}>Reintentar</button></>:<>
      {!chosen&&<div className="mt-2 flex flex-wrap gap-1">{matches.slice(0,8).map(item=><button type="button" key={item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-10 rounded-lg border border-current/20 px-2 text-xs" dir="auto">{item.word.glossEs||item.word.surfaceForm}</button>)}</div>}
      {chosen&&<><p className="mt-2 text-[11px] opacity-70">Palabra original · {chosen.edition.language==='hebrew'?'Hebreo':chosen.edition.language==='aramaic'?'Arameo':'Griego'}</p><p className="mt-2 font-semibold" dir="auto">{chosen.word.surfaceForm}</p><WordDetail key={chosen.id} cache={usesCache} word={chosen.word} translation={translation} onExpand={setExpanded}/><p className="text-[10px] opacity-65">{chosen.edition.source.name} · {chosen.edition.source.attribution}</p></>}
      {request.vocabulary?<><p className="mt-2 text-xs opacity-75">Vocabulario original de este versículo. No todas las palabras españolas tienen correspondencia directa; consulta el significado registrado de cada término.</p><div className="flex flex-wrap gap-1">{words.map(item=><button type="button" key={item.id} aria-pressed={chosen?.id===item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-10 rounded-lg border border-current/20 px-2 text-xs" dir="auto">{item.word.surfaceForm}{item.word.glossEs?` · ${item.word.glossEs}`:''}</button>)}</div>{!words.length&&<p>No hay vocabulario original disponible para este pasaje.</p>}</>:<details className="mt-2"><summary className="cursor-pointer py-2 text-xs font-semibold">Ver palabras originales del pasaje</summary><div className="flex flex-wrap gap-1">{words.map(item=><button type="button" key={item.id} aria-pressed={chosen?.id===item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-10 rounded-lg border border-current/20 px-2 text-xs" dir="auto">{item.word.surfaceForm}{item.word.glossEs?` · ${item.word.glossEs}`:''}</button>)}</div></details>}
    </>}
  </div>,document.body)
}
