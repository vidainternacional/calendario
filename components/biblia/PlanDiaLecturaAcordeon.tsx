'use client'

import {canCompareVerseNumbers} from '@/lib/biblia/verse-compare'
import { useEffect, useId, useState } from 'react'
import { BookOpen, ChevronDown, Loader2, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type {LessonPassage} from '@/lib/biblia/theological-guide'
import { BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses } from '@/lib/biblia/plan-bible-source'
import {readReaderPosition,readWorkspace,writeWorkspace} from '@/lib/biblia/plan-reader-workspace'

type Verso = { numero: number; texto: string }
type Version={id:string;name:string;language:string;shortName?:string}
const rv1909:Version={id:'spa_r09',name:'Reina-Valera 1909',language:'spa',shortName:'RV1909'}
export function trackLicense(payload:any){
 const token=payload?.meta?.fumsToken
 if(!token)return
 const w=window as any
 w.fumsData=w.fumsData||[];w.fums=w.fums||function(...args:any[]){w.fumsData.push(args)}
 if(!document.getElementById('vida-api-bible-fums-v3')){const script=document.createElement('script');script.id='vida-api-bible-fums-v3';script.src='https://pkg.api.bible/fumsV3.min.js';script.async=true;document.body.appendChild(script)}
 w.fums('trackView',token)
}
type Props = {
  userId:string
  planId:string
  defaultTranslationId?:string
  referencia: string
  versos: Verso[]
  bookCode: string
  chapter: number
  verseStart: number | null
  verseEnd: number | null
  keyReferences?:string[]
  additionalPassages?:LessonPassage[]
}

// Mantiene primero el texto recibido desde servidor y reintenta con la sesión del navegador.
export default function PlanDiaLecturaAcordeon({ userId,planId,defaultTranslationId='spa_r09',referencia, versos: versosIniciales, bookCode, chapter, verseStart, verseEnd,keyReferences,additionalPassages }: Props) {
  const [versos, setVersos] = useState(versosIniciales)
  const [cargando, setCargando] = useState(false)
  const [fallo, setFallo] = useState(false)
  const [reintento, setReintento] = useState(0)
  const [lecturaCompleta, setLecturaCompleta] = useState(false)
  const lecturaId = useId()

  const [versions,setVersions]=useState<Version[]>([rv1909])
  const [version,setVersion]=useState('spa_r09')
  const [ready,setReady]=useState(false)
  const [catalogError,setCatalogError]=useState(false)
  const [unavailablePreferred,setUnavailablePreferred]=useState('')
  const [catalogRetry,setCatalogRetry]=useState(0)
  const [copyright,setCopyright]=useState('')
  const [loadedVersion,setLoadedVersion]=useState(versosIniciales.length?'spa_r09':'')
  useEffect(()=>{
    const controller=new AbortController()
    setCatalogError(false)
    fetch(BIBLE_SOURCE_API+'/available_translations.json',{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error('catalog')
      const payload=await response.json()
      const list:Version[]=Array.isArray(payload.translations)?payload.translations.filter((item:Version)=>item?.id&&item?.name&&['spa','es','eng','en'].includes(item.language)&&canCompareVerseNumbers('spa_r09',item.id,bookCode,chapter)):[]
      if(controller.signal.aborted)return
      const available=[rv1909,...list.filter(item=>item.id!=='spa_r09')]
      setVersions(available)
      const saved=readWorkspace<string>(userId,'plan-version:'+planId,true)
      const preferred=readReaderPosition(userId)?.trad??saved??defaultTranslationId
      const exists=available.some(item=>item.id===preferred)
      setUnavailablePreferred(exists?'':preferred==='api-nvi'?'La Nueva Versión Internacional no está disponible en este momento. Se muestra Reina-Valera 1909.':'La versión preferida no está disponible; se muestra Reina-Valera 1909.')
      setVersion(exists?preferred:'spa_r09')
      setReady(true)
    }).catch(()=>{if(!controller.signal.aborted){setCatalogError(true);setReady(true)}})
    return()=>controller.abort()
  },[userId,planId,bookCode,chapter,defaultTranslationId,catalogRetry])
  useEffect(()=>{
    if(!ready)return
    if(version==='spa_r09'&&versosIniciales.length){setVersos(versosIniciales);setLoadedVersion(version);setFallo(false);setCopyright('');setCargando(false);return}
    const controller=new AbortController()
    setCargando(true);setFallo(false);setCopyright('')
    fetch(bibleChapterUrl(version,bookCode,chapter),{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error('passage')
      const payload=await response.json()
      if(controller.signal.aborted)return
      const selected=chapterContextVerses(payload).filter(item=>(verseStart==null||item.number>=verseStart)&&(verseEnd==null||item.number<=verseEnd)).map(item=>({numero:item.number,texto:item.text}))
      if(!selected.length)throw Error('empty')
      if(verseStart!=null&&verseEnd!=null&&selected.length!==verseEnd-verseStart+1)throw Error('incomplete')
      setVersos(selected);setLoadedVersion(version);setCopyright(String(payload?.meta?.copyright??''));trackLicense(payload)
    }).catch(()=>{if(!controller.signal.aborted){setVersos([]);setLoadedVersion(version);setFallo(true)}}).finally(()=>{if(!controller.signal.aborted)setCargando(false)})
    return()=>controller.abort()
  },[ready,version,bookCode,chapter,verseStart,verseEnd,reintento,versosIniciales])
  const changeVersion=(id:string)=>{
    if(id===version)return
    setVersion(id);setFallo(false);setCargando(true);setUnavailablePreferred('')
    writeWorkspace(userId,'plan-version:'+planId,id,true)
  }
  const visibleVerses=loadedVersion===version&&!cargando?versos:[]

  const inicio = verseStart ?? visibleVerses[0]?.numero
  const final = verseEnd ?? visibleVerses[visibleVerses.length - 1]?.numero
  const citaCompleta = Number.isInteger(inicio) && Number.isInteger(final) && Number(final) >= Number(inicio)
    ? referencia.replace(/:\d+(?:\s*[-–]\s*\d+)?$/, '') + ':' + inicio + (inicio === final ? '' : '–' + final)
    : referencia

  return (
    <section aria-label={`Lectura bíblica: ${citaCompleta}`}>
      <div className="flex min-h-14 items-start gap-2.5">
        <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#C0392B]" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900">{keyReferences?.length?'Pasajes bíblicos clave':'Lectura bíblica'}</p>
          {keyReferences?.length?<p className="mt-1 text-sm leading-6 text-slate-600">{keyReferences.join(' · ')}</p>:null}
          <h2 className="mt-1 text-xl font-bold leading-7 text-slate-950">{citaCompleta}</h2>
        </div>
      </div>

      <div className="mt-3">
        <div aria-label="Versiones de Biblia para esta lectura" className="mb-3 flex gap-2 overflow-x-auto overscroll-x-contain pb-2">
          {versions.map(item=><button key={item.id} type="button" aria-pressed={version===item.id} title={item.name} onClick={()=>changeVersion(item.id)} className={`min-h-10 shrink-0 rounded-full border px-3 text-xs font-bold ${version===item.id?'border-[#C0392B] bg-[#C0392B] text-white':'border-slate-200 text-slate-700'}`}>{item.shortName||item.name}</button>)}
        </div>
        <p className="mb-3 text-xs font-semibold text-slate-600">{versions.find(item=>item.id===version)?.name??version} · Desliza para cambiar de versión</p>
        {unavailablePreferred&&<p className="mb-2 text-xs leading-5 text-slate-600">{unavailablePreferred}</p>}
        {catalogError&&<button type="button" onClick={()=>setCatalogRetry(n=>n+1)} className="mb-2 min-h-10 text-xs font-semibold text-[#C0392B]">Reintentar catálogo de versiones</button>}
        {visibleVerses.length > 0 ? (
          <>
            <div
              id={lecturaId}
              role="region"
              aria-label={`Texto de ${citaCompleta}`}
              tabIndex={0}
              className={`space-y-3 text-base leading-7 text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C0392B] ${lecturaCompleta ? '' : 'max-h-52 overflow-y-auto overscroll-contain'}`}
            >
              {visibleVerses.map((verso) => (
                <p key={verso.numero}>
                  <sup className="mr-1.5 align-baseline text-xs font-bold text-[#C0392B]">{verso.numero}</sup>
                  {verso.texto}
                </p>
              ))}
            </div>
            {copyright&&<p className="mt-2 text-[10px] leading-4 text-slate-500">{copyright}</p>}
            <div className="mt-3 flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">{lecturaCompleta ? '' : 'Deslizá para seguir leyendo'}</span>
              <button
                type="button"
                aria-controls={lecturaId}
                aria-expanded={lecturaCompleta}
                onClick={() => setLecturaCompleta((previo) => !previo)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-[#C0392B]"
              >
                {lecturaCompleta ? 'Reducir lectura' : 'Ver lectura completa'}
                <ChevronDown className={`h-4 w-4 transition-transform ${lecturaCompleta ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : fallo ? (
          <div className="text-sm leading-6 text-slate-600">
            No pudimos cargar el pasaje completo en esta versión. Puedes elegir otra versión o reintentar.
            <button type="button" onClick={() => { setFallo(false); setReintento((valor) => valor + 1) }} className="ml-2 min-h-11 font-bold text-[#C0392B]">Reintentar</button>
          </div>
        ) : (
          <div className="flex min-h-14 items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Cargando lectura…
          </div>
        )}
      </div>
      {additionalPassages?.length? <div className="mt-2 space-y-1">{additionalPassages.map(p=><AdditionalLessonPassage key={p.reference} passage={p} version={version} ready={ready}/>)}</div>:null}
    </section>
  )
}

function AdditionalLessonPassage({passage,version,ready}:{passage:LessonPassage;version:string;ready:boolean}){
 const [open,setOpen]=useState(false),[retry,setRetry]=useState(0)
 const [loaded,setLoaded]=useState<{version:string;verses:Verso[];copyright:string;error:boolean}|null>(null)
 useEffect(()=>{
  if(!open||!ready)return
  const controller=new AbortController()
  fetch(bibleChapterUrl(version,passage.bookCode,passage.chapter),{signal:controller.signal}).then(async r=>{
   if(!r.ok)throw Error('pasaje')
   const payload=await r.json()
   if(controller.signal.aborted)return
   const verses=chapterContextVerses(payload).filter(v=>v.number>=passage.start&&v.number<=passage.end).map(v=>({numero:v.number,texto:v.text}))
   if(verses.length!==passage.end-passage.start+1)throw Error('pasaje incompleto')
   trackLicense(payload)
   setLoaded({version,verses,copyright:String(payload?.meta?.copyright??''),error:false})
  }).catch(()=>{if(!controller.signal.aborted)setLoaded({version,verses:[],copyright:'',error:true})})
  return()=>controller.abort()
 },[open,ready,version,passage.bookCode,passage.chapter,passage.start,passage.end,retry])
 const bibleHref='/biblia?book='+encodeURIComponent(passage.bookCode)+'&chapter='+passage.chapter+'&verse='+passage.start
 const studyHref='/estudios/profundo?pasaje='+encodeURIComponent(passage.reference)+'&auto=1'
 return <details className="group border-t border-slate-200" onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.currentTarget.open)}}>
  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden"><span>{passage.reference}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"/></summary>
  {open&&<div className="space-y-3 pb-3 text-base leading-7 text-slate-800">
   {!loaded||loaded.version!==version?<p className="text-sm text-slate-500">Cargando pasaje…</p>:loaded.error?<p className="text-sm text-slate-600">No se pudo cargar el pasaje completo. <button type="button" className="min-h-11 font-bold text-[#A93226]" onClick={()=>{setLoaded(null);setRetry(n=>n+1)}}>Reintentar</button></p>:<>
    {loaded.verses.map(v=><p key={v.numero}><sup className="mr-1.5 text-xs font-bold text-[#A93226]">{v.numero}</sup>{v.texto}</p>)}
    {loaded.copyright&&<p className="text-[10px] leading-4 text-slate-500">{loaded.copyright}</p>}
   </>}
   <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-[#A93226]"><Link href={bibleHref} className="inline-flex min-h-10 items-center gap-1"><BookOpen className="h-4 w-4"/>Abrir Biblia</Link><Link href={studyHref} className="inline-flex min-h-10 items-center gap-1"><Sparkles className="h-4 w-4"/>Estudiar con IA</Link></div>
  </div>}
 </details>
}
