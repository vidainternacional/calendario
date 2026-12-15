'use client'

import {useRef,useEffect,useMemo,useState,useTransition} from 'react'
import {readReaderPosition} from '@/lib/biblia/workspace-session'
import {bibleChapterUrl,canCompareVerseNumbers,selectedVerseText} from '@/lib/biblia/verse-compare'
import {trackLicense} from './PlanDiaLecturaAcordeon'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {Bell,BookOpen,ChevronDown,Clock3,Loader2,Sparkles} from 'lucide-react'
import PlanReaderFrame,{PlanReadingSettings,usePlanReadingPreferences} from '@/components/biblia/PlanReadingSettings'
import PushToggle from '@/components/pwa/PushToggle'
import {guardarPreferenciaVersiculoDiario} from '@/app/actions/versiculo-diario'
import {dailyVerseForDate,fetchVerseText,dailyVerseReflection} from '@/lib/biblia/vida-daily'
import {mostrarToast} from '@/lib/ui/toast'
import BibleEmbeddedStudy from '@/components/biblia/BibleEmbeddedStudy'
import PlanesLecturaSelector,{type ReadingPlanChoice} from '@/components/biblia/PlanesLecturaSelector'
import type {StudyChoice,StudyTarget} from '@/lib/biblia/embedded-study-scope'
import {formatReminderHour} from '@/lib/biblia/reminder-hour'

type Props={initialActive:boolean;initialHour:number;userId:string;catalog:{plans:ReadingPlanChoice[];initialPlanId:string;streak:number}}

export default function VidaHoyClient({initialActive,initialHour,userId,catalog}:Props){
  const reminder=useRef<HTMLDetailsElement>(null)
  const router=useRouter()
  const {prefs}=usePlanReadingPreferences(userId)
  const daily=useMemo(()=>dailyVerseForDate(),[])
  const [verseText,setVerseText]=useState('')
  const [verseLoading,setVerseLoading]=useState(true)
  const [verseError,setVerseError]=useState(false)
  const [active,setActive]=useState(initialActive)
  const [hour,setHour]=useState(initialHour)
  const [clockFormat,setClockFormat]=useState<'12'|'24'>('12')
  const [isPending,startTransition]=useTransition()
  const [studyOpen,setStudyOpen]=useState(false)
  const [studyTarget,setStudyTarget]=useState<StudyTarget|null>(null)
  useEffect(()=>{try{const saved=localStorage.getItem('vida-hoy-hour-format');if(saved==='24')setClockFormat('24')}catch{}},[])
  const changeFormat=(value:'12'|'24')=>{setClockFormat(value);try{localStorage.setItem('vida-hoy-hour-format',value)}catch{}}
  useEffect(()=>{
    let cancelled=false
    const load=async()=>{
      const version=readReaderPosition(userId)?.trad??'spa_r09'
      if(canCompareVerseNumbers('spa_r09',version,daily.book,daily.chapter)){
        try{
          const response=await fetch(bibleChapterUrl(version,daily.book,daily.chapter))
          if(response.ok){
            const payload=await response.json()
            const text=selectedVerseText(payload,daily.verse??1)
            if(text){trackLicense(payload);return text}
          }
        }catch{/* Mantener la lectura de respaldo. */}
      }
      return fetchVerseText(daily)
    }
    load().then(text=>{if(!cancelled){setVerseText(text);setVerseError(!text)}}).catch(()=>{if(!cancelled)setVerseError(true)}).finally(()=>{if(!cancelled)setVerseLoading(false)})
    return()=>{cancelled=true}
  },[daily,userId])
  const saveReminder=(nextActive:boolean,nextHour=hour)=>{
    if(isPending)return
    const previous={active,hour}
    setActive(nextActive);setHour(nextHour)
    startTransition(async()=>{
      try{
        const result=await guardarPreferenciaVersiculoDiario(nextActive,nextHour)
        if(result?.error){setActive(previous.active);setHour(previous.hour);mostrarToast(result.error);return}
        if(reminder.current)reminder.current.open=false
        mostrarToast(nextActive?`Recordatorio guardado para las ${formatReminderHour(nextHour,clockFormat)}`:'Recordatorio desactivado')
      }catch{setActive(previous.active);setHour(previous.hour);mostrarToast('No se pudo guardar el recordatorio')}
    })
  }
  const dailyTarget:StudyTarget={label:daily.label,items:[{query:`${daily.book} ${daily.chapter}:${daily.verse??1}`,label:daily.label,...(verseText?{text:verseText}:{})}]}
  const choices:StudyChoice[]=[{scope:'verse',caption:'Versículo del día',target:dailyTarget},{scope:'chapter',caption:'Capítulo completo',target:{label:`${daily.bookName} ${daily.chapter}`,items:[{query:`${daily.book} ${daily.chapter}`,label:`${daily.bookName} ${daily.chapter}`}]}}]
  const toggleStudy=()=>{if(!studyTarget)setStudyTarget(dailyTarget);setStudyOpen(value=>!value)}
  const bibleHref=`/biblia?book=${daily.book}&chapter=${daily.chapter}&verse=${daily.verse??1}`
  return <PlanReaderFrame userId={userId}>
    <header className="relative flex min-h-12 items-center justify-end gap-2 pb-2">
      <p className="pointer-events-none absolute inset-x-0 text-center text-[12px] font-semibold tracking-wide text-slate-600">Versículo del día</p>
      <details ref={reminder} className="group relative shrink-0">
        <summary aria-label={active?'Recordatorio diario activo':'Recordatorio diario'} className={`grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full border text-xs font-bold [&::-webkit-details-marker]:hidden ${active?'border-emerald-700 bg-emerald-700 text-white':'border-slate-200 bg-white text-slate-700'}`}>
          <Bell aria-hidden="true" className={`h-5 w-5 ${active?'fill-amber-300 text-amber-300':'text-slate-500'}`}/>
        </summary>
        <div className="absolute right-0 top-12 z-30 w-[min(300px,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lg">
          <p className="text-sm font-bold">Recordatorio diario</p><p className="mt-1 text-xs leading-5 text-slate-500">Elige la hora en que quieres recibir el versículo.</p>
          <div className="mt-4 border-t border-slate-100 pt-3"><PushToggle/></div>
          <div className="mt-4 flex items-center justify-between gap-2"><span className="text-xs font-semibold text-slate-600">Formato</span><div role="group" aria-label="Formato de hora" className="flex gap-1 rounded-full bg-slate-100 p-1">{(['12','24'] as const).map(value=><button key={value} type="button" onClick={()=>changeFormat(value)} aria-pressed={clockFormat===value} className={`min-h-9 rounded-full px-3 text-xs font-bold ${clockFormat===value?'bg-white text-slate-900 shadow-sm':'text-slate-500'}`}>{value==='12'?'AM/PM':'24 h'}</button>)}</div></div>
          <label className="mt-3 flex items-center justify-between gap-2"><span className="inline-flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4 text-slate-400"/>Hora</span><select aria-label="Hora del recordatorio" value={hour} disabled={isPending} onChange={e=>{const value=Number(e.target.value);if(active)saveReminder(true,value);else setHour(value)}} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-900">{Array.from({length:24},(_,value)=><option key={value} value={value}>{formatReminderHour(value,clockFormat)}</option>)}</select></label>
          <button type="button" onClick={()=>saveReminder(!active)} disabled={isPending} className={`mt-4 min-h-11 w-full rounded-xl px-3 text-sm font-bold ${active?'bg-emerald-50 text-emerald-800':'bg-[#C0392B] text-[#ffffff]'}`}>{isPending?'Guardando…':active?'Desactivar recordatorio':'Activar recordatorio'}</button>
        </div>
      </details>
    </header>
    <section className="border-b border-slate-200 pb-6 pt-3 text-center" aria-labelledby="versiculo-del-dia-title">
      <h1 id="versiculo-del-dia-title" className="mt-1 text-balance text-[clamp(1.9rem,8vw,2.65rem)] font-semibold leading-tight tracking-[-0.055em] text-slate-950">{daily.label}</h1>
      <div className="mx-auto my-4 h-px w-10 bg-[#b39765]"/>
      <div data-plan-prose className="mx-auto min-h-16 max-w-xl px-1 font-serif text-[23px] leading-[1.55] text-slate-800">{verseLoading?<Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400"/>:verseError?<p className="text-base">Abre la Biblia para leer el versículo de hoy.</p>:<p>“{verseText}”</p>}</div>
      <details className="group mx-auto mt-4 max-w-md rounded-2xl border border-slate-200 px-3"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 text-xs font-semibold text-slate-600 [&::-webkit-details-marker]:hidden"><Sparkles className="h-3.5 w-3.5 text-[#b39765]"/>Reflexión de hoy<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180"/></summary><p data-plan-prose className="pb-4 text-[15px] leading-7 text-slate-700">{dailyVerseReflection(daily)}</p></details>
      <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-2">
        <Link href={bibleHref} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#C0392B] px-3 text-sm font-bold text-white"><BookOpen className="h-4 w-4"/>Biblia</Link>
        <button type="button" aria-expanded={studyOpen} aria-controls="vida-hoy-estudio" onClick={toggleStudy} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold ${studyOpen?'border-violet-600 bg-violet-600 text-white':'border-slate-200 bg-white text-slate-700'}`}><Sparkles className="h-4 w-4"/>Estudiar<ChevronDown className={`h-4 w-4 transition-transform ${studyOpen?'rotate-180':''}`}/></button>
      </div>
      {studyTarget&&<div id="vida-hoy-estudio" hidden={!studyOpen} inert={!studyOpen} className="mt-4 border-t border-slate-100"><BibleEmbeddedStudy ownerId={userId} initialTarget={studyTarget} commandRevision={0} choices={choices} translationId="spa_r09" translationName="Reina-Valera 1909" mode={prefs.theme} onReference={reference=>router.push(`/biblia?book=${encodeURIComponent(reference.bookCode)}&chapter=${reference.chapter}&verse=${reference.verse}`)}/></div>}
    </section>
    <section className="mt-7" aria-labelledby="seguir-creciendo-title">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C0392B]">Crecer con propósito</p>
      <div className="flex items-center justify-between gap-3"><h2 id="seguir-creciendo-title" className="mt-1 text-2xl font-bold tracking-tight">Elige tu plan de lectura</h2><PlanReadingSettings userId={userId}/></div>
      <p className="mb-5 mt-1 text-sm leading-6 text-slate-500">Encuentra un tema, comienza tu recorrido y avanza cada día a tu ritmo.</p>
      <PlanesLecturaSelector {...catalog}/>
    </section>
  </PlanReaderFrame>
}
