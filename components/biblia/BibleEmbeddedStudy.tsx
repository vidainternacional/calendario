'use client'

import {useEffect,useId,useRef,useState} from 'react'
import {BookOpen,ChevronDown,Heart,History,Languages,Lightbulb,Link2,Loader2,Map,MessageSquare,Search,ShieldCheck,Sparkles,Type,type LucideIcon} from 'lucide-react'
import {analizarPasaje,type EstudioState,type EstudioResultado} from '@/app/actions/estudio-interno'
import type {UsoDePalabra} from '@/app/actions/biblia-palabras'
import BibleHistoricalContextPanel from '@/components/biblia/BibleHistoricalContextPanel'
import BibleTextualStudyPanel from '@/components/biblia/BibleTextualStudyPanel'
import {manualStudyTarget,type StudyTarget,type StudyChoice,type StudyItem} from '@/lib/biblia/embedded-study-scope'
import {readSharedStudyHistory,rememberSharedStudy,type SharedStudyEntry} from '@/lib/biblia/shared-study-history'

type Mode='claro'|'oscuro'|'sepia'
const SECTIONS: Array<[keyof EstudioResultado,string,string,LucideIcon]> = [
  ['contexto_historico','Contexto histórico y judío','Contexto',History],
  ['analisis_linguistico','Idioma y análisis lingüístico','Idioma',Languages],
  ['que_quiso_comunicar','Mensaje del pasaje','Mensaje',MessageSquare],
  ['que_no_quiso_decir','Cautelas de interpretación','Cautelas',ShieldCheck],
  ['explicacion','Explicación del pasaje','Explicación',Lightbulb],
  ['reflexion','Reflexión espiritual','Reflexión',Heart],
  ['comparacion_versiones','Traducción en español','Español',BookOpen],
]
const palette={
  claro:{text:'text-slate-800',muted:'text-slate-600',divider:'border-slate-200',quote:'bg-[#f0f2f6]',field:'border-slate-300 bg-white text-slate-900'},
  oscuro:{text:'text-slate-100',muted:'text-slate-300',divider:'border-slate-700',quote:'bg-[#0b1426]',field:'border-slate-600 bg-[#0b1426] text-slate-100'},
  sepia:{text:'text-[#493c2d]',muted:'text-[#6b5943]',divider:'border-[#dac8a5]',quote:'bg-[#f1e4c8]',field:'border-[#cdb991] bg-[#fff8e8] text-[#382d21]'},
}

type StudyEntry={item:StudyItem;state:EstudioState}
type SuccessfulStudy=Extract<EstudioState,{status:'success';kind:'study'}>
function studyOf(state:EstudioState):SuccessfulStudy|null{
  return state.status==='success'&&state.kind==='study'?state:null
}
function relatedOf(state:EstudioState){
  return state.status==='success'&&state.kind==='concordance'?state.results:studyOf(state)?.relatedConcordances
}

function StudyResults({entries,mode,translationId,onReference,onSearch,activeSection,setActiveSection}:{entries:StudyEntry[];mode:Mode;translationId:string;onReference:(reference:UsoDePalabra)=>void;onSearch:(query:string)=>void;activeSection:string|null;setActiveSection:React.Dispatch<React.SetStateAction<string|null>>}){
  const panelId=useId()
  const theme=palette[mode]
  const available=SECTIONS.filter(([key])=>entries.some(({state})=>typeof studyOf(state)?.resultado[key]==='string'&&String(studyOf(state)?.resultado[key]).trim()))
  const hasStudy=entries.some(({state})=>Boolean(studyOf(state)))
  const sections:Array<{id:string;label:string;short:string;Icon:LucideIcon}>=available.map(([id,label,short,Icon])=>({id,label,short,Icon}))
  if(hasStudy)sections.push({id:'original',label:'Texto original, transliteración y palabras',short:'Original',Icon:Type})
  if(entries.some(({state})=>Boolean(relatedOf(state)?.length)))sections.push({id:'concordancias',label:'Concordancias relacionadas',short:'Concordancias',Icon:Link2})
  if(hasStudy)sections.push({id:'fuentes',label:'Fuentes, contexto verificado y mapas',short:'Fuentes y mapas',Icon:Map})
  const active=sections.find(section=>section.id===activeSection)
  const selectedText=available.find(([key])=>key===activeSection)
  const activeClass=mode==='oscuro'?'border-violet-400 bg-violet-700 text-white':'border-violet-600 bg-violet-600 text-white'
  return <section className={`space-y-3 border-t pt-4 ${theme.divider}`}>
    {entries.map(({item,state})=><div key={item.query} className="space-y-2">
      <h3 className="text-lg font-bold">{studyOf(state)?.pasaje??item.label}</h3>
      {item.text&&<p className={`rounded-xl px-3 py-3 text-base leading-7 ${theme.quote}`}>{item.text}</p>}
      {state.status==='error'&&<p role="status" className="py-2 text-sm">{state.error}</p>}
      {state.status==='suggestions'&&<div className="space-y-2"><p className="text-sm">Sugerencias de búsqueda</p>{state.suggestions.map(suggestion=><button key={suggestion.query} type="button" onClick={()=>onSearch(suggestion.query)} className={`block min-h-11 w-full rounded-xl px-3 text-left text-sm ${theme.quote}`}>{suggestion.label}<span className={`block text-xs ${theme.muted}`}>{suggestion.detail}</span></button>)}</div>}
      {state.status==='place'&&<div className="space-y-2"><p className="font-semibold">{state.place.name}</p>{state.place.provider&&<p className={`text-xs ${theme.muted}`}>{state.place.provider}</p>}{state.place.references.map(ref=><button key={ref.reference} type="button" className="block min-h-11 text-left text-sm underline" onClick={()=>onReference(ref)}>{ref.reference}</button>)}</div>}
    </div>)}
    {sections.length>0&&<div className="space-y-3">
      <div className="mx-auto flex max-w-2xl flex-wrap justify-center gap-2" role="group" aria-label="Apartados del estudio">
        {sections.map(({id,label,short,Icon})=><button key={id} type="button" aria-label={label} aria-expanded={activeSection===id} aria-controls={activeSection===id?panelId:undefined} onClick={()=>setActiveSection(current=>current===id?null:id)} className={`flex min-h-[64px] w-[calc((100%_-_1rem)/3)] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-[11px] font-semibold leading-tight transition-colors ${activeSection===id?activeClass:theme.field}`}>
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true"/>
          <span className="break-words">{short}</span>
          <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${activeSection===id?'rotate-180':''}`} aria-hidden="true"/>
        </button>)}
      </div>
      {active&&<section id={panelId} role="region" aria-label={active.label} className="space-y-4 px-1 py-3 text-center sm:px-2">
        <h4 className="text-base font-bold">{active.label}</h4>
        {entries.map(({item,state})=>{
          const study=studyOf(state),related=relatedOf(state)
          const value=selectedText&&study?study.resultado[selectedText[0]]:null
          const visible=selectedText?typeof value==='string'&&Boolean(value.trim()):active.id==='concordancias'?Boolean(related?.length):Boolean(study)
          if(!visible)return null
          return <div key={item.query} className="space-y-3">
            {entries.length>1&&<h5 className={`border-t pt-3 text-xs font-bold ${theme.divider}`}>{study?.pasaje??item.label}</h5>}
            {selectedText&&<p className="whitespace-pre-wrap break-words text-[17px] leading-8">{String(value)}</p>}
            {active.id==='original'&&<BibleTextualStudyPanel pasaje={item.query} translationId={translationId} modo={mode}/>}
            {active.id==='fuentes'&&<BibleHistoricalContextPanel pasaje={item.query} modo={mode}/>}
            {active.id==='concordancias'&&<div className="space-y-3">{related?.map(group=><section key={group.termId} className={`space-y-1 border-t pt-3 ${theme.divider}`}>
              <h5 className="font-semibold">{group.term}</h5>
              {group.description&&<p className={`text-sm ${theme.muted}`}>{group.description}</p>}
              {group.matches.map((match,index)=><button key={`${match.bookCode}:${match.chapter}:${match.verse}:${index}`} type="button" className="block min-h-11 w-full text-center text-sm font-semibold underline" onClick={()=>onReference({bookCode:match.bookCode,bookName:match.reference,chapter:match.chapter,verse:match.verse})}>{match.reference}</button>)}
            </section>)}</div>}
          </div>
        })}
      </section>}
    </div>}
  </section>
}

type StudyWorkspace={target:StudyTarget|null;input:string;translationId:string;translationName:string;results:StudyEntry[];section:string|null}
const workspaces=new globalThis.Map<string,StudyWorkspace>()

export default function BibleEmbeddedStudy({ownerId,initialTarget,commandRevision,choices,translationId,translationName,mode,onReference}:{
  ownerId?:string;initialTarget:StudyTarget|null;commandRevision:number;choices:StudyChoice[];translationId:string;translationName:string;mode:Mode;onReference:(reference:UsoDePalabra)=>void
}){
  const restored=useRef(!initialTarget&&ownerId&&typeof window!=='undefined'?workspaces.get(ownerId):undefined).current
  const [target,setTarget]=useState<StudyTarget|null>(restored?restored.target:initialTarget)
  const [input,setInput]=useState(restored?.input??initialTarget?.label??'')
  const [runTranslation,setRunTranslation]=useState(restored?.translationId??translationId)
  const [runTranslationName,setRunTranslationName]=useState(restored?.translationName??translationName)
  const [activeSection,setActiveSection]=useState<string|null>(restored?.section??null)
  const restoredRun=useRef(restored)
  const [history,setHistory]=useState<SharedStudyEntry[]>(initialTarget?[{target:initialTarget,translationId,translationName}]:[])
  const initializedHistory=useRef(false)
  useEffect(()=>{
    if(initializedHistory.current)return
    initializedHistory.current=true
    const saved=readSharedStudyHistory(ownerId)
    if(initialTarget){setHistory(rememberSharedStudy(ownerId,{target:initialTarget,translationId,translationName},saved));return}
    setHistory(saved)
    const latest=restored?undefined:saved[0]
    if(latest){setTarget(latest.target);setInput(latest.target.label);setRunTranslation(latest.translationId);setRunTranslationName(latest.translationName)}
  },[ownerId,initialTarget,translationId,translationName,restored])
  const handledCommand=useRef(commandRevision)
  useEffect(()=>{
    if(handledCommand.current===commandRevision)return
    handledCommand.current=commandRevision
    if(!initialTarget)return
    setTarget(initialTarget);setInput(initialTarget.label);setRunTranslation(translationId);setRunTranslationName(translationName);setResults([]);setActiveSection(null);setValidation('');setRetry(value=>value+1)
    setHistory(rememberSharedStudy(ownerId,{target:initialTarget,translationId,translationName}))
  },[commandRevision,initialTarget,translationId,translationName,ownerId])
  const [results,setResults]=useState<StudyEntry[]>(restored?.results??[])
  const [retry,setRetry]=useState(0)
  const [validation,setValidation]=useState('')
  const theme=palette[mode]
  useEffect(()=>{if(ownerId)workspaces.set(ownerId,{target,input,translationId:runTranslation,translationName:runTranslationName,results,section:activeSection})},[ownerId,target,input,runTranslation,runTranslationName,results,activeSection])
  useEffect(()=>{
    if(!target)return
    let active=true
    const cached=restoredRun.current
    restoredRun.current=undefined
    const completed=cached?.target===target&&cached.translationId===runTranslation?cached.results:[]
    if(completed.length===target.items.length)return
    setResults(completed)
    // Una referencia por consulta: el motor de Estudio Profundo no expande rangos.
    // Secuencial para mantener la carga limitada y permitir cancelar al salir.
    const run=async()=>{
      for(const item of target.items.slice(completed.length)){
        if(!active)return
        const form=new FormData()
        form.set('pasaje',item.query)
        form.set('translation_id',runTranslation)
        let state:EstudioState
        try{state=await analizarPasaje({status:'idle'},form)}catch{state={status:'error',error:'No se pudo cargar el estudio de esta referencia.'}}
        if(active)setResults(previous=>[...previous,{item,state}])
      }
    }
    void run()
    return()=>{active=false}
  },[target,runTranslation,retry])
  const start=(next:StudyTarget,version=translationId,versionName=translationName)=>{
    setValidation('')
    setInput(next.label)
    setResults([])
    setTarget(next)
    setRunTranslation(version)
    setRunTranslationName(versionName)
    setActiveSection(null)
    setHistory(rememberSharedStudy(ownerId,{target:next,translationId:version,translationName:versionName},history))
    setRetry(value=>value+1)
  }
  const search=(query:string)=>{
    const next=manualStudyTarget(query)
    if(!next){setValidation('Escribe una consulta o una referencia válida.');return}
    start(next)
  }
  const pending=Boolean(target&&results.length<target.items.length)
  return <section id="biblia-estudio-integrado" aria-label="Estudio integrado en Biblia" className={`space-y-4 p-5 text-center sm:p-7 ${theme.text}`}>
    <header className={`border-b pb-4 ${theme.divider}`}>
      <div className="flex items-center justify-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-violet-500"/>Estudio bíblico</div>
      <h2 className="mt-1 text-2xl font-bold">¿Qué quieres estudiar?</h2>
      <p className={`mt-1 text-xs ${theme.muted}`}>{target?runTranslationName:translationName} · Biblioteca bíblica interna</p>
      <form className="mx-auto mt-4 flex max-w-2xl flex-col gap-2 sm:flex-row" onSubmit={event=>{event.preventDefault();search(input)}}>
        <input aria-label="Buscar en estudio bíblico" value={input} onChange={event=>setInput(event.target.value)} placeholder="Versículo, palabra o pregunta" maxLength={500} required className={`min-h-12 min-w-0 flex-1 rounded-xl border px-3 text-center text-base outline-none focus:ring-2 focus:ring-violet-500/40 ${theme.field}`}/>
        <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white"><Search className="h-4 w-4"/>Buscar</button>
      </form>
      {validation&&<p role="alert" className="mt-2 text-sm">{validation}</p>}
      {history.length>0&&<div className="mt-3"><p className={`mb-1 text-xs font-semibold ${theme.muted}`}>Búsquedas recientes</p><div aria-label="Historial de búsquedas" className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1">{history.map(item=><button key={item.translationId+':'+item.target.label+':'+item.target.items.map(part=>part.query).join('|')} type="button" onClick={()=>start(item.target,item.translationId,item.translationName)} className={`min-h-10 max-w-[80%] shrink-0 truncate rounded-full border px-3 text-xs font-semibold ${theme.field}`} title={`${item.target.label} · ${item.translationName}`}>{item.target.label}</button>)}</div></div>}
      {choices.length>0&&<div className="mt-4 space-y-2">
        <p className={`text-xs font-semibold ${theme.muted}`}>Contexto de mi lectura · solo el capítulo actual</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{choices.map(choice=><button key={choice.scope} type="button" onClick={()=>start(choice.target)} className={`relative flex min-h-12 w-full items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center text-xs ${theme.field}`}>
          <span className="font-semibold">{choice.caption}<span className={`block break-words text-xs font-normal ${theme.muted}`}>{choice.target.label}</span></span>
        </button>)}</div>
      </div>}
    </header>
    {target&&<div className="space-y-4" aria-label="Resultados del estudio">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <h3 className="break-words text-sm font-semibold">Estudiando · {target.label}</h3>
        <button type="button" onClick={()=>{setTarget(null);setResults([]);setActiveSection(null);setInput('');setValidation('')}} className={`min-h-11 text-xs font-semibold underline ${theme.muted}`}>Nueva búsqueda</button>
      </div>
      {results.length>0&&<StudyResults key={retry} entries={results} mode={mode} translationId={runTranslation} onReference={onReference} onSearch={search} activeSection={activeSection} setActiveSection={setActiveSection}/>}
      {pending&&<div role="status" className={`flex items-center justify-center gap-2 py-3 text-sm ${theme.muted}`}><Loader2 className="h-4 w-4 animate-spin"/>Consultando {results.length+1} de {target.items.length} · {target.items[results.length]?.label}…</div>}
      {!pending&&results.some(result=>result.state.status==='error')&&<button type="button" className="min-h-11 text-sm font-semibold underline" onClick={()=>start(target,runTranslation,runTranslationName)}>Reintentar consulta</button>}
    </div>}
  </section>
}
