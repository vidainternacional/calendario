'use client'

import {useEffect,useState} from 'react'
import {ArrowLeft,ChevronDown,Loader2,Sparkles} from 'lucide-react'
import {analizarPasaje,type EstudioState,type EstudioResultado} from '@/app/actions/estudio-interno'
import type {UsoDePalabra} from '@/app/actions/biblia-palabras'
import BibleHistoricalContextPanel from '@/components/biblia/BibleHistoricalContextPanel'
import BibleTextualStudyPanel from '@/components/biblia/BibleTextualStudyPanel'

type Mode='claro'|'oscuro'|'sepia'
const SECTIONS: Array<[keyof EstudioResultado,string]> = [
  ['contexto_historico','Contexto histórico y judío'],
  ['analisis_linguistico','Idioma y análisis lingüístico'],
  ['que_quiso_comunicar','Mensaje del pasaje'],
  ['que_no_quiso_decir','Cautelas de interpretación'],
  ['explicacion','Explicación del pasaje'],
  ['reflexion','Reflexión espiritual'],
  ['comparacion_versiones','Traducción en español'],
]
const palette={
  claro:{text:'text-slate-800',muted:'text-slate-600',divider:'border-slate-200',quote:'bg-[#f0f2f6]'},
  oscuro:{text:'text-slate-100',muted:'text-slate-300',divider:'border-slate-700',quote:'bg-[#0b1426]'},
  sepia:{text:'text-[#493c2d]',muted:'text-[#6b5943]',divider:'border-[#dac8a5]',quote:'bg-[#f1e4c8]'},
}

export default function BibleEmbeddedStudy({reference,query,translationId,translationName,verseText,mode,onBack,onReference}:{
  reference:string;query:string;translationId:string;translationName:string;verseText?:string;mode:Mode;onBack:()=>void;onReference:(reference:UsoDePalabra)=>void
}){
  const [state,setState]=useState<EstudioState|null>(null)
  const [retry,setRetry]=useState(0)
  const [contextOpen,setContextOpen]=useState(false)
  const [textOpen,setTextOpen]=useState(false)
  const theme=palette[mode]
  useEffect(()=>{
    let active=true
    setState(null)
    const form=new FormData()
    form.set('pasaje',query)
    form.set('translation_id',translationId)
    analizarPasaje({status:'idle'},form).then(result=>{if(active)setState(result)}).catch(()=>{
      if(active)setState({status:'error',error:'No se pudo cargar el estudio del pasaje.'})
    })
    return()=>{active=false}
  },[query,translationId,retry])
  const study=state?.status==='success'&&state.kind==='study'?state:null
  const available=study?SECTIONS.filter(([key])=>typeof study.resultado[key]==='string'&&String(study.resultado[key]).trim()):[]
  return <section id="biblia-estudio-integrado" aria-label="Estudio integrado en Biblia" className={`scroll-mt-4 space-y-4 px-4 py-5 sm:p-7 ${theme.text}`}>
    <button type="button" onClick={onBack} className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${theme.muted}`}><ArrowLeft className="h-4 w-4"/>Volver a leer</button>
    <header className={`border-b pb-4 ${theme.divider}`}>
      <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-violet-500"/>Estudio bíblico</div>
      <h2 className="mt-1 text-2xl font-bold">{reference}</h2>
      <p className={`text-xs ${theme.muted}`}>{translationName}</p>
      {verseText&&<p className={`mt-3 rounded-xl px-3 py-3 text-base leading-7 ${theme.quote}`}>{verseText}</p>}
    </header>
    {!state?<div role="status" className={`flex items-center gap-2 py-3 text-sm ${theme.muted}`}><Loader2 className="h-4 w-4 animate-spin"/>Cargando estudio del pasaje…</div>:!study?<div role="status" className="space-y-2 py-2">
      <p className="text-sm">{state.status==='error'?state.error:'No se obtuvo un estudio completo para este pasaje.'}</p>
      <button type="button" className="min-h-11 text-sm font-semibold underline" onClick={()=>setRetry(value=>value+1)}>Reintentar</button>
    </div>:<div className="space-y-1">
      {available.map(([key,label])=><details key={key} className={`group border-b ${theme.divider}`}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">{label}<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
        <p className="whitespace-pre-wrap break-words pb-4 text-[15px] leading-7">{String(study.resultado[key])}</p>
      </details>)}
      {Boolean(study.relatedConcordances?.length)&&<details className={`group border-b ${theme.divider}`}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">Concordancias relacionadas<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
        <div className="space-y-3 pb-3">{study.relatedConcordances?.map(group=><section key={group.termId} className={`space-y-1 border-t pt-3 ${theme.divider}`}>
          <h3 className="font-semibold">{group.term}</h3>
          {group.description&&<p className={`text-sm ${theme.muted}`}>{group.description}</p>}
          {group.matches.map((match,index)=><button key={`${match.bookCode}:${match.chapter}:${match.verse}:${index}`} type="button" className="block min-h-11 w-full text-left text-sm font-semibold underline" onClick={()=>{onBack();onReference({bookCode:match.bookCode,bookName:match.reference,chapter:match.chapter,verse:match.verse})}}>{match.reference}</button>)}
        </section>)}</div>
      </details>}
    </div>}
    <details onToggle={event=>{if(event.target===event.currentTarget)setTextOpen(event.currentTarget.open)}} className={`group border-b ${theme.divider}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">Texto original, transliteración y palabras<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
      {textOpen&&<div className="pb-3"><BibleTextualStudyPanel pasaje={query} translationId={translationId} modo={mode}/></div>}
    </details>
    <details onToggle={event=>{if(event.target===event.currentTarget)setContextOpen(event.currentTarget.open)}} className={`group border-b ${theme.divider}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">Fuentes, contexto verificado y mapas<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
      {contextOpen&&<div className="pb-3"><BibleHistoricalContextPanel pasaje={query} modo={mode}/></div>}
    </details>
  </section>
}
