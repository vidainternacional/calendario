'use client'

import {useEffect,useState} from 'react'
import {ArrowLeft,ChevronDown,Loader2,Search,Sparkles} from 'lucide-react'
import {analizarPasaje,type EstudioState,type EstudioResultado} from '@/app/actions/estudio-interno'
import type {UsoDePalabra} from '@/app/actions/biblia-palabras'
import BibleHistoricalContextPanel from '@/components/biblia/BibleHistoricalContextPanel'
import BibleTextualStudyPanel from '@/components/biblia/BibleTextualStudyPanel'
import {manualStudyTarget,type StudyTarget,type StudyChoice,type StudyItem} from '@/lib/biblia/embedded-study-scope'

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
  claro:{text:'text-slate-800',muted:'text-slate-600',divider:'border-slate-200',quote:'bg-[#f0f2f6]',field:'border-slate-300 bg-white text-slate-900'},
  oscuro:{text:'text-slate-100',muted:'text-slate-300',divider:'border-slate-700',quote:'bg-[#0b1426]',field:'border-slate-600 bg-[#0b1426] text-slate-100'},
  sepia:{text:'text-[#493c2d]',muted:'text-[#6b5943]',divider:'border-[#dac8a5]',quote:'bg-[#f1e4c8]',field:'border-[#cdb991] bg-[#fff8e8] text-[#382d21]'},
}

function StudyResult({item,state,mode,translationId,onReference,onSearch}:{item:StudyItem;state:EstudioState;mode:Mode;translationId:string;onReference:(reference:UsoDePalabra)=>void;onSearch:(query:string)=>void}){
  const [contextOpen,setContextOpen]=useState(false)
  const [textOpen,setTextOpen]=useState(false)
  const theme=palette[mode]
  const study=state.status==='success'&&state.kind==='study'?state:null
  const available=study?SECTIONS.filter(([key])=>typeof study.resultado[key]==='string'&&String(study.resultado[key]).trim()):[]
  const related=state.status==='success'&&state.kind==='concordance'?state.results:study?.relatedConcordances
  const disclosure=`group border-b ${theme.divider}`
  const summary="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden"
  return <section className={`space-y-2 border-t pt-4 ${theme.divider}`}>
    <h3 className="text-lg font-bold">{study?.pasaje??item.label}</h3>
    {item.text&&<p className={`rounded-xl px-3 py-3 text-base leading-7 ${theme.quote}`}>{item.text}</p>}
    {state.status==='error'&&<p role="status" className="py-2 text-sm">{state.error}</p>}
    {state.status==='suggestions'&&<div className="space-y-2"><p className="text-sm">Sugerencias de búsqueda</p>{state.suggestions.map(suggestion=><button key={suggestion.query} type="button" onClick={()=>onSearch(suggestion.query)} className={`block min-h-11 w-full rounded-xl px-3 text-left text-sm ${theme.quote}`}>{suggestion.label}<span className={`block text-xs ${theme.muted}`}>{suggestion.detail}</span></button>)}</div>}
    {state.status==='place'&&<div className="space-y-2"><p className="font-semibold">{state.place.name}</p>{state.place.provider&&<p className={`text-xs ${theme.muted}`}>{state.place.provider}</p>}{state.place.references.map(ref=><button key={ref.reference} type="button" className="block min-h-11 text-left text-sm underline" onClick={()=>onReference(ref)}>{ref.reference}</button>)}</div>}
    {study&&<div className="space-y-1">
      {available.map(([key,label])=><details key={key} className={disclosure}>
        <summary className={summary}>{label}<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
        <p className="whitespace-pre-wrap break-words pb-4 text-[15px] leading-7">{String(study.resultado[key])}</p>
      </details>)}
    </div>}
    {Boolean(related?.length)&&<details className={disclosure} open={state.status==='success'&&state.kind==='concordance'?true:undefined}>
      <summary className={summary}>Concordancias relacionadas<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
      <div className="space-y-3 pb-3">{related?.map(group=><section key={group.termId} className={`space-y-1 border-t pt-3 ${theme.divider}`}>
        <h4 className="font-semibold">{group.term}</h4>
        {group.description&&<p className={`text-sm ${theme.muted}`}>{group.description}</p>}
        {group.matches.map((match,index)=><button key={`${match.bookCode}:${match.chapter}:${match.verse}:${index}`} type="button" className="block min-h-11 w-full text-left text-sm font-semibold underline" onClick={()=>onReference({bookCode:match.bookCode,bookName:match.reference,chapter:match.chapter,verse:match.verse})}>{match.reference}</button>)}
      </section>)}</div>
    </details>}
    {study&&<>
      <details onToggle={event=>{if(event.target===event.currentTarget)setTextOpen(event.currentTarget.open)}} className={disclosure}>
        <summary className={summary}>Texto original, transliteración y palabras<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
        {textOpen&&<div className="pb-3"><BibleTextualStudyPanel pasaje={item.query} translationId={translationId} modo={mode}/></div>}
      </details>
      <details onToggle={event=>{if(event.target===event.currentTarget)setContextOpen(event.currentTarget.open)}} className={disclosure}>
        <summary className={summary}>Fuentes, contexto verificado y mapas<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"/></summary>
        {contextOpen&&<div className="pb-3"><BibleHistoricalContextPanel pasaje={item.query} modo={mode}/></div>}
      </details>
    </>}
  </section>
}

export default function BibleEmbeddedStudy({initialTarget,choices,translationId,translationName,mode,onBack,onReference}:{
  initialTarget:StudyTarget|null;choices:StudyChoice[];translationId:string;translationName:string;mode:Mode;onBack:()=>void;onReference:(reference:UsoDePalabra)=>void
}){
  const [target,setTarget]=useState<StudyTarget|null>(initialTarget)
  const [input,setInput]=useState(initialTarget?.label??'')
  const [results,setResults]=useState<Array<{item:StudyItem;state:EstudioState}>>([])
  const [retry,setRetry]=useState(0)
  const [validation,setValidation]=useState('')
  const theme=palette[mode]
  useEffect(()=>{
    if(!target)return
    let active=true
    setResults([])
    // Una referencia por consulta: el motor de Estudio Profundo no expande rangos.
    // Secuencial para mantener la carga limitada y permitir cancelar al salir.
    const run=async()=>{
      for(const item of target.items){
        if(!active)return
        const form=new FormData()
        form.set('pasaje',item.query)
        form.set('translation_id',translationId)
        let state:EstudioState
        try{state=await analizarPasaje({status:'idle'},form)}catch{state={status:'error',error:'No se pudo cargar el estudio de esta referencia.'}}
        if(active)setResults(previous=>[...previous,{item,state}])
      }
    }
    void run()
    return()=>{active=false}
  },[target,translationId,retry])
  const start=(next:StudyTarget)=>{
    setValidation('')
    setInput(next.label)
    setResults([])
    setTarget(next)
    setRetry(value=>value+1)
  }
  const search=(query:string)=>{
    const next=manualStudyTarget(query)
    if(!next){setValidation('Escribe una consulta o una referencia válida.');return}
    start(next)
  }
  const pending=Boolean(target&&results.length<target.items.length)
  return <section id="biblia-estudio-integrado" aria-label="Estudio integrado en Biblia" className={`scroll-mt-4 space-y-4 px-4 py-5 sm:p-7 ${theme.text}`}>
    <button type="button" onClick={onBack} className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${theme.muted}`}><ArrowLeft className="h-4 w-4"/>Volver a leer</button>
    <header className={`border-b pb-4 ${theme.divider}`}>
      <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-violet-500"/>Estudio bíblico</div>
      <h2 className="mt-1 text-2xl font-bold">¿Qué quieres estudiar?</h2>
      <p className={`mt-1 text-xs ${theme.muted}`}>{translationName} · Biblioteca bíblica interna</p>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={event=>{event.preventDefault();search(input)}}>
        <input aria-label="Buscar en estudio bíblico" value={input} onChange={event=>setInput(event.target.value)} placeholder="Versículo, palabra o pregunta" maxLength={500} required className={`min-h-12 min-w-0 flex-1 rounded-xl border px-3 text-base outline-none focus:ring-2 focus:ring-violet-500/40 ${theme.field}`}/>
        <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white"><Search className="h-4 w-4"/>Buscar</button>
      </form>
      {validation&&<p role="alert" className="mt-2 text-sm">{validation}</p>}
      {choices.length>0&&<div className="mt-4 space-y-2">
        <p className={`text-xs font-semibold ${theme.muted}`}>Contexto de mi lectura · solo el capítulo actual</p>
        {choices.map(choice=><button key={choice.scope} type="button" onClick={()=>start(choice.target)} className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm ${theme.field}`}>
          <span className="font-semibold">{choice.caption}<span className={`block break-words text-xs font-normal ${theme.muted}`}>{choice.target.label}</span></span><ChevronDown className="h-4 w-4 shrink-0 -rotate-90"/>
        </button>)}
      </div>}
    </header>
    {target&&<div className="space-y-4" aria-label="Resultados del estudio">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="break-words text-sm font-semibold">Estudiando · {target.label}</h3>
        <button type="button" onClick={()=>{setTarget(null);setResults([]);setInput('');setValidation('')}} className={`min-h-11 text-xs font-semibold underline ${theme.muted}`}>Nueva búsqueda</button>
      </div>
      {results.map(({item,state})=><StudyResult key={`${retry}:${item.query}`} item={item} state={state} mode={mode} translationId={translationId} onReference={onReference} onSearch={search}/>)}
      {pending&&<div role="status" className={`flex items-center gap-2 py-3 text-sm ${theme.muted}`}><Loader2 className="h-4 w-4 animate-spin"/>Consultando {results.length+1} de {target.items.length} · {target.items[results.length]?.label}…</div>}
      {!pending&&results.some(result=>result.state.status==='error')&&<button type="button" className="min-h-11 text-sm font-semibold underline" onClick={()=>start(target)}>Reintentar consulta</button>}
    </div>}
  </section>
}
