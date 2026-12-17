'use client'

import { useEffect, useId, useMemo, useRef, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { Check, ChevronRight, Loader2, Trash2, ArrowLeft, BookOpenCheck, BookOpen, CalendarDays, Info } from 'lucide-react'
import {
  cambiarPublicacionPlanPastoral,
  eliminarDiaPlanPastoral,
  eliminarPlanPastoral,
  guardarDiaPlanPastoral,
  guardarPlanPastoral,
} from '@/app/actions/planes-lectura-pastoral'
import { mostrarToast } from '@/lib/ui/toast'
import PlanBibleVersionPicker from '@/components/pastoral/PlanBibleVersionPicker'
import PlanContentEditor from '@/components/pastoral/PlanContentEditor'
import {classicLesson} from '@/lib/biblia/classic-plan-lessons'
import {theologicalLesson} from '@/lib/biblia/theological-guide'
import {mysteryBookEpisode} from '@/lib/biblia/mystery-book-episodes'
import {episodeToBlocks,firstEpisodePassage} from '@/lib/biblia/lesson-to-blocks'
import {illustratedLessonBlocks} from '@/lib/biblia/illustrated-lesson-blocks'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
import {isStructuredPlan,planBlocksComplete,encodePlanBlocks} from '@/lib/biblia/plan-content-blocks'
import {PlanCover} from '@/components/biblia/PlanesLecturaSelector'
import {PlanSectionButton,planSectionStrip} from './PlanLibrary'
import {PlanMediaTools} from './PlanMediaTools'
import PlanArtFields from '@/components/pastoral/PlanArtFields'
import PlanBookAttachment from '@/components/pastoral/PlanBookAttachment'
import {guardarArtePlanPastoral} from '@/app/actions/planes-lectura-pastoral'

export type PastoralPlanData = {
  id: string
  titulo: string
  descripcion: string
  duracion_dias: number
  publicado: boolean
  creado_por?: string | null
  version_biblica?: string
  portada_imagen?:string|null
  ilustracion_imagen?:string|null
  libro_pdf_path?:string|null
}

export type PastoralPlanDay = {
  plan_id: string
  numero_dia: number
  titulo: string
  book_code: string
  book_name: string
  chapter: number
  verse_start: number | null
  verse_end: number | null
  referencia: string
  devocional: string
  pregunta_reflexion: string
}

import {BOOKS} from '@/lib/biblia/libros-planes'

type Props = { plan: PastoralPlanData; days: PastoralPlanDay[] }
type SaveState = 'idle' | 'saving' | 'saved' | 'error'

function dayIsComplete(day: PastoralPlanDay) {
  return Boolean(
    day.titulo?.trim() &&
    day.book_code?.trim() &&
    day.book_name?.trim() &&
    Number(day.chapter) >= 1 &&
    day.referencia?.trim() &&
    (isStructuredPlan(day.devocional)?planBlocksComplete(day.devocional):day.devocional?.trim()) &&
    day.pregunta_reflexion?.trim()
  )
}

export default function PastoralPlanEditor({ plan, days }: Props) {
  const router = useRouter()
  const [titulo, setTitulo] = useState(plan.titulo)
  const [descripcion, setDescripcion] = useState(plan.descripcion)
  const [versionBiblica,setVersionBiblica]=useState(plan.version_biblica??'spa_r09')
  const [art,setArt]=useState({cover:plan.portada_imagen??null,illustration:plan.ilustracion_imagen??null})
  const [savingArt,startArt]=useTransition()
  const [duracion, setDuracion] = useState<number | ''>(plan.duracion_dias)
  const [removedDays,setRemovedDays] = useState<Set<number>>(()=>new Set())
  const [deletingDays,setDeletingDays] = useState<Set<number>>(()=>new Set())
  const deletingDayRef = useRef(new Set<number>())
  const revisionRef = useRef(new Map<number,number>())
  const writesRef = useRef(new Map<number,Set<Promise<{error?:string|null}>>>())
  const [activeSection,setActiveSection] = useState<'info'|'lectura'|'dias'|null>(null)
  const sections = [['info','Información del plan',Info],['lectura','Lectura principal y reflexión',BookOpen],['dias','Contenido de los días',CalendarDays]] as const
  const tabsId = useId()
  const [selectedDay, setSelectedDay] = useState(1)
  const [readingPanel, setReadingPanel] = useState<HTMLDivElement | null>(null)
  const [openDay,setOpenDay]=useState<number|null>(null)
  const [published, setPublished] = useState(plan.publicado)
  const [pendingPlan, startPlan] = useTransition()
  const [pendingPublish, startPublish] = useTransition()
  const [deletingPlan, startDeletePlan] = useTransition()
  const [planSaveState, setPlanSaveState] = useState<SaveState>('idle')
  const planAutosaveReadyRef = useRef(false)
  const planAutosaveSerialRef = useRef(0)
  const completeDays = useMemo(() => new Set(days.filter(dayIsComplete).map(day => day.numero_dia)), [days])
  const draftDays = useMemo(() => new Set(days.map(day => day.numero_dia)), [days])
  const duracionNumero = duracion === '' ? 0 : duracion

  function savePlan(showToast = true) {
    startPlan(async () => {
      const result = await guardarPlanPastoral(plan.id, { titulo, descripcion, duracionDias: Number(duracion),versionBiblica })
      if (result.error) {
        setPlanSaveState('error')
        if (showToast) mostrarToast(result.error)
        return
      }
      setPlanSaveState('saved')
      if (showToast) mostrarToast('Datos del plan guardados')
      router.refresh()
    })
  }

  useEffect(() => {
    if (!planAutosaveReadyRef.current) {
      planAutosaveReadyRef.current = true
      return
    }
    const duracionActual = Number(duracion)
    if (!titulo.trim() || !descripcion.trim() || !Number.isInteger(duracionActual) || duracionActual < 1 || duracionActual > 90) return
    const serial = ++planAutosaveSerialRef.current
    setPlanSaveState('saving')
    const timer = window.setTimeout(async () => {
      const result = await guardarPlanPastoral(plan.id, { titulo, descripcion, duracionDias: duracionActual,versionBiblica })
      if (serial !== planAutosaveSerialRef.current) return
      if (result.error) {
        setPlanSaveState('error')
        return
      }
      setPlanSaveState('saved')
      router.refresh()
    }, 650)
    return () => window.clearTimeout(timer)
  }, [descripcion, duracion, plan.id, router, titulo,versionBiblica])

  function togglePublish() {
    startPublish(async () => {
      const result = await cambiarPublicacionPlanPastoral(plan.id, !published)
      if (result.error) return mostrarToast(result.error)
      setPublished(!published)
      mostrarToast(!published ? 'Plan publicado' : 'Plan vuelto a borrador')
      router.refresh()
    })
  }

  function deletePlan() {
    const detalle = published
      ? 'Se eliminará el plan, todos sus días y el progreso asociado de los lectores. Esta acción no se puede deshacer.'
      : 'Se eliminará el plan y todo el contenido de sus días. Esta acción no se puede deshacer.'
    if (!window.confirm(`¿Eliminar “${plan.titulo}” por completo?\n\n${detalle}`)) return
    startDeletePlan(async () => {
      const result = await eliminarPlanPastoral(plan.id)
      if (result.error) return mostrarToast(result.error)
      mostrarToast('Plan eliminado')
      router.push('/pastoral/planes')
      router.refresh()
    })
  }

  const selectedData = days.find(day => day.numero_dia === selectedDay && !removedDays.has(selectedDay))

  function writeDay(day: number, revision:number, draft: Parameters<typeof guardarDiaPlanPastoral>[1]) {
    if(deletingDayRef.current.has(day)||(revisionRef.current.get(day)??0)!==revision)return Promise.resolve({error:'Este día se está eliminando.'})
    const pending= writesRef.current.get(day) ?? new Set<Promise<{error?:string|null}>>()
    writesRef.current.set(day,pending)
    const request=guardarDiaPlanPastoral(plan.id,draft)
    pending.add(request)
    const clear=()=>{pending.delete(request);if(!pending.size)writesRef.current.delete(day)}
    void request.then(clear,clear)
    return request
  }

  async function removeDay(day:number) {
    if(published||!draftDays.has(day)||removedDays.has(day)||deletingDayRef.current.has(day))return
    if(!window.confirm(`¿Eliminar el contenido del día ${day}? No se eliminarán los demás días ni se cambiará la duración del plan.`))return
    deletingDayRef.current.add(day)
    setDeletingDays(prev=>new Set(prev).add(day))
    try{
      await Promise.allSettled(writesRef.current.get(day)??[])
      const result=await eliminarDiaPlanPastoral(plan.id,day)
      if(result.error)return mostrarToast(result.error)
      revisionRef.current.set(day,(revisionRef.current.get(day)??0)+1)
      setRemovedDays(prev=>new Set(prev).add(day))
      setOpenDay(current=>current===day?null:current)
      mostrarToast(`Día ${day} eliminado`)
      router.refresh()
    }catch{mostrarToast(`No se pudo eliminar el día ${day}.`)}
    finally{
      deletingDayRef.current.delete(day)
      setDeletingDays(prev=>{const next=new Set(prev);next.delete(day);return next})
    }
  }

  const selectedRevision = revisionRef.current.get(selectedDay)??0
  const dayPicker = () => (
        <div role="group" aria-label="Elegir día" className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {Array.from({ length: Math.max(1, duracionNumero) }, (_, index) => index + 1).map(day => (
            <button key={day} type="button" aria-pressed={selectedDay === day} onClick={() => setSelectedDay(day)} className={`h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${selectedDay === day ? 'border-[#C0392B] bg-[#C0392B] text-white' : completeDays.has(day) ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : draftDays.has(day) ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-500'}`}>Día {day}</button>
          ))}
        </div>
  )

  return (
    <>
      <section aria-label="Vista previa del plan" className="border-b border-slate-200 pb-6 text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Vista previa para el lector</p>
        <div className="mx-auto w-[154px] rounded-2xl shadow-lg"><PlanCover plan={{id:plan.id,title:titulo||'Título del plan',theme:titulo,description:descripcion,total:duracionNumero,completed:0,nextDay:1,nextLabel:'Día 1',done:false,coverImage:art.cover}}/></div>
        {art.illustration&&<img alt="Ilustración del plan" src={art.illustration} className="mx-auto mt-5 max-h-28 max-w-40 object-contain"/>}
        <h2 className="mx-auto mt-4 max-w-lg text-balance font-serif text-2xl font-semibold text-slate-950">{titulo||'Título del plan'}</h2>
        <p className="mx-auto mt-2 max-w-lg whitespace-pre-wrap text-sm leading-6 text-slate-600">{descripcion||'Objetivo del plan'}</p>
        <p className="mt-2 text-xs text-slate-500">{duracionNumero} días · {completeDays.size} preparados · {versionBiblica==='spa_r09'?'Reina-Valera 1909':versionBiblica}</p>
      </section>
      <div className="border-b border-slate-200 py-3">
        <div role="group" aria-label="Secciones de edición del plan" className={planSectionStrip}>
          {sections.map(([id,label,Icon])=><PlanSectionButton key={id} title={label} Icon={Icon} id={tabsId+id+'-button'} expanded={activeSection===id} controls={tabsId+id} onToggle={()=>setActiveSection(current=>current===id?null:id)}/>)}
        </div>
      </div>
      <div id={tabsId+'info'} aria-labelledby={tabsId+'info-button'} hidden={activeSection!=='info'} className="border-b border-slate-200 pt-3">
        <section className="pb-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-400">Estado</p>
            <p className={`mt-1 text-sm font-bold ${published ? 'text-emerald-700' : 'text-amber-700'}`}>{published ? 'Publicado' : 'Borrador'}</p>
          </div>
          <button
            type="button"
            onClick={togglePublish}
            disabled={pendingPublish}
            className={`min-h-11 rounded-2xl px-4 text-sm font-bold disabled:opacity-60 ${published ? 'border border-slate-200 text-slate-700' : 'bg-[#C0392B] text-white'}`}
          >
            {pendingPublish ? 'Guardando…' : published ? 'Volver a borrador' : 'Publicar plan'}
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="text-sm font-bold text-slate-800">Tema / título
            <input value={titulo} onChange={e => setTitulo(e.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3 font-medium outline-none focus:border-[#C0392B]" />
          </label>
          <label className="text-sm font-bold text-slate-800">Objetivo
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal leading-6 outline-none focus:border-[#C0392B]" />
          </label>
          <PlanMediaTools art={<><PlanArtFields value={art} onChange={setArt}/>
          <button type="button" disabled={savingArt} onClick={()=>startArt(async()=>{const result=await guardarArtePlanPastoral(plan.id,art.cover,art.illustration);mostrarToast(result.error??'Imágenes guardadas');if(!result.error)router.refresh()})} className="min-h-11 rounded-xl border border-slate-200 px-3 text-sm font-bold text-slate-800 disabled:opacity-60">{savingArt?'Guardando…':'Guardar imágenes'}</button>
          </>} pdf={<PlanBookAttachment planId={plan.id} attached={Boolean(plan.libro_pdf_path)}/>}/>
          <PlanBibleVersionPicker value={versionBiblica} onChange={setVersionBiblica}/>
          <label className="text-sm font-bold text-slate-800">Duración
            <div className="mt-2 flex items-center gap-2"><input type="number" min={1} max={90} value={duracion} onChange={e => setDuracion(e.target.value === '' ? '' : Number(e.target.value))} className="h-11 w-24 rounded-xl border border-slate-200 px-3 font-bold outline-none focus:border-[#C0392B]" /><span className="text-sm text-slate-500">días</span></div>
          </label>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button type="button" onClick={() => savePlan(true)} disabled={pendingPlan} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-bold text-white disabled:opacity-60">
            {pendingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Guardar ahora
          </button>
          <span className={`text-xs font-bold ${planSaveState === 'error' ? 'text-rose-600' : 'text-slate-400'}`}>
            {planSaveState === 'saving' ? 'Guardando…' : planSaveState === 'saved' ? 'Guardado automático' : planSaveState === 'error' ? 'No se pudo guardar' : 'Autoguardado activo'}
          </span>
        </div>

        {plan.creado_por ? (
          <button type="button" onClick={deletePlan} disabled={deletingPlan} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-2xl border border-rose-200 px-4 text-sm font-bold text-rose-700 disabled:opacity-50">
            {deletingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}Eliminar plan
          </button>
        ) : null}
        </section>
      </div>

      <div id={tabsId+'lectura'} aria-labelledby={tabsId+'lectura-button'} hidden={activeSection!=='lectura'} className="border-b border-slate-200">
        <section className="pb-5">
          {dayPicker()}
          <div ref={setReadingPanel} />
        </section>
      </div>

      <div id={tabsId+'dias'} aria-labelledby={tabsId+'dias-button'} hidden={activeSection!=='dias'} className="border-b border-slate-200 py-3">
        <p className="mb-2 text-xs text-slate-500">{[...completeDays].filter(day=>!removedDays.has(day)).length}/{duracionNumero} completos</p>
        <ul className="divide-y divide-slate-100">
          {Array.from({length:Math.max(1,duracionNumero)},(_,index)=>index+1).map(day=>{
            const row=removedDays.has(day)?undefined:days.find(item=>item.numero_dia===day)
            const removing=deletingDays.has(day)
            return <li key={day} className="flex min-w-0 items-center gap-1">
              <button type="button" aria-label={(published?'Abrir':'Editar')+' día '+day} disabled={removing} onClick={()=>{setSelectedDay(day);setOpenDay(day)}} className="flex min-h-[92px] min-w-0 flex-1 items-center gap-3 py-4 text-left disabled:opacity-50">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#C0392B]"><BookOpenCheck className="size-5" aria-hidden="true"/></span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm text-slate-950">Día {day}</strong>
                  {row?.titulo&&<span className="mt-1 block line-clamp-1 text-xs text-slate-500">{row.titulo}</span>}
                  <span className="mt-1.5 block text-xs font-semibold text-slate-500">{row?(completeDays.has(day)?'Completo':'Borrador'):'Sin contenido'}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true"/>
              </button>
              {row&&!published&&<button type="button" aria-label={'Eliminar día '+day} title={'Eliminar día '+day} disabled={removing} onClick={()=>void removeDay(day)} className="grid size-11 shrink-0 place-items-center rounded-lg text-rose-700 disabled:opacity-50">{removing?<Loader2 size={16} className="animate-spin" aria-hidden="true"/>:<Trash2 size={16} aria-hidden="true"/>}</button>}
            </li>
          })}
        </ul>
        {published&&<p className="pt-2 text-xs text-slate-500">Para eliminar días, vuelve primero el plan a borrador.</p>}
      </div>
      <DayEditor readingPanel={readingPanel} focus={openDay===selectedDay} onClose={()=>setOpenDay(null)} translation={versionBiblica} key={`${selectedDay}:${published}:${selectedRevision}`} planId={plan.id} numeroDia={selectedDay} initial={selectedData} published={published} onWrite={draft=>writeDay(selectedDay,selectedRevision,draft)} onSaved={() => {setRemovedDays(prev=>{if(!prev.has(selectedDay))return prev;const next=new Set(prev);next.delete(selectedDay);return next});router.refresh()}} />
    </>
  )
}

function DayEditor({ readingPanel, translation, planId, numeroDia, initial, published, onWrite, onSaved, focus, onClose }: { readingPanel: HTMLDivElement | null; translation:string; planId: string; numeroDia: number; initial?: PastoralPlanDay; published: boolean; onWrite: (draft: Parameters<typeof guardarDiaPlanPastoral>[1]) => Promise<{error?:string|null}>; onSaved: () => void; focus:boolean; onClose:()=>void }) {
  const sheet=useRef<HTMLDivElement>(null)
  const closeRef=useRef(onClose)
  closeRef.current=onClose
  useEffect(()=>{
    if(!focus)return
    const before=document.body.style.overflow
    const trigger=document.activeElement
    document.body.style.overflow='hidden'
    const vv=window.visualViewport
    const fitViewport=()=>{
      sheet.current?.style.setProperty('--plan-day-height',Math.round(vv?.height??window.innerHeight)+'px')
      sheet.current?.style.setProperty('--plan-day-top',Math.round(vv?.offsetTop??0)+'px')
    }
    fitViewport()
    vv?.addEventListener('resize',fitViewport)
    vv?.addEventListener('scroll',fitViewport)
    window.addEventListener('resize',fitViewport)
    const exit=(e:KeyboardEvent)=>{
      if(document.querySelector('dialog[open]'))return
      if(e.key==='Escape'){closeRef.current();return}
      if(e.key!=='Tab'||!sheet.current)return
      const options=[...sheet.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[contenteditable="true"],a[href]')].filter(el=>el.getClientRects().length>0)
      const first=options[0],last=options.at(-1),active=document.activeElement
      if(!first||!last)return
      if(e.shiftKey&&(active===first||active===sheet.current)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&active===last){e.preventDefault();first.focus()}
    }
    window.addEventListener('keydown',exit)
    sheet.current?.focus({preventScroll:true})
    return ()=>{
      document.body.style.overflow=before
      vv?.removeEventListener('resize',fitViewport);vv?.removeEventListener('scroll',fitViewport)
      window.removeEventListener('resize',fitViewport);window.removeEventListener('keydown',exit)
      if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})
    }
  },[focus])
  const initialBook = BOOKS.find(([code]) => code === initial?.book_code) ?? BOOKS[0]
  const seriesLesson=theologicalLesson(planId,numeroDia),seriesEpisode=mysteryBookEpisode(planId,numeroDia)
  const seriesBlocks=seriesEpisode?episodeToBlocks(seriesEpisode):seriesLesson?illustratedLessonBlocks(seriesLesson,planId):initial?classicLesson(planId,numeroDia,initial):null
  const [titulo, setTitulo] = useState(initial?.titulo ?? '')
  const [bookCode, setBookCode] = useState(initialBook[0])
  const [bookName, setBookName] = useState(initial?.book_name ?? initialBook[1])
  const [chapter, setChapter] = useState(initial?.chapter ?? 1)
  const [verseStart, setVerseStart] = useState<number | ''>(initial?.verse_start ?? '')
  const [verseEnd, setVerseEnd] = useState<number | ''>(initial?.verse_end ?? '')
  const [referencia, setReferencia] = useState(initial?.referencia ?? '')
  const [devocional, setDevocional] = useState(initial?.devocional ?? '')
  const [pregunta, setPregunta] = useState(initial?.pregunta_reflexion ?? '')
  const [pending, startTransition] = useTransition()
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const autosaveReadyRef = useRef(false)
  const autosaveSerialRef = useRef(0)
  const latestDraftRef = useRef<any>(null)
  const lastSavedSignatureRef = useRef('')

  function changeBook(code: string) {
    const found = BOOKS.find(([value]) => value === code) ?? BOOKS[0]
    setBookCode(found[0])
    setBookName(found[1])
  }

  const draft = {
    numeroDia,
    titulo,
    bookCode,
    bookName,
    chapter,
    verseStart: verseStart === '' ? null : verseStart,
    verseEnd: verseEnd === '' ? null : verseEnd,
    referencia,
    devocional,
    preguntaReflexion: pregunta,
  }
  latestDraftRef.current = draft
  const signature = JSON.stringify(draft)

  if (!lastSavedSignatureRef.current) {
    lastSavedSignatureRef.current = JSON.stringify({
      numeroDia,
      titulo: initial?.titulo ?? '',
      bookCode: initial?.book_code ?? initialBook[0],
      bookName: initial?.book_name ?? initialBook[1],
      chapter: initial?.chapter ?? 1,
      verseStart: initial?.verse_start ?? null,
      verseEnd: initial?.verse_end ?? null,
      referencia: initial?.referencia ?? '',
      devocional: initial?.devocional ?? '',
      preguntaReflexion: initial?.pregunta_reflexion ?? '',
    })
  }

  async function persistDraft(showToast = false, refresh = true) {
    const current = latestDraftRef.current
    const currentSignature = JSON.stringify(current)
    if (currentSignature === lastSavedSignatureRef.current) {
      if (showToast) mostrarToast(`Día ${numeroDia} ya está guardado`)
      return
    }
    const serial = ++autosaveSerialRef.current
    setSaveState('saving')
    const result = await onWrite(current)
    if (serial !== autosaveSerialRef.current) return
    if (result.error) {
      setSaveState('error')
      if (showToast) mostrarToast(result.error)
      return
    }
    lastSavedSignatureRef.current = currentSignature
    setSaveState('saved')
    if (showToast) mostrarToast(`Día ${numeroDia} guardado`)
    if (refresh) onSaved()
  }

  useEffect(() => {
    if (!autosaveReadyRef.current) {
      autosaveReadyRef.current = true
      return
    }
    if (signature === lastSavedSignatureRef.current) return
    setSaveState('saving')
    const timer = window.setTimeout(() => { void persistDraft(false, true) }, 650)
    return () => window.clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  useEffect(() => {
    return () => {
      const current = latestDraftRef.current
      if (!current) return
      const currentSignature = JSON.stringify(current)
      if (currentSignature === lastSavedSignatureRef.current) return
      void onWrite(current)
    }
  }, [numeroDia, planId])

  function save() {
    startTransition(async () => { await persistDraft(true, true) })
  }

  const header=<header className="shrink-0 border-b border-slate-100 bg-white pt-[env(safe-area-inset-top)]">
    <div className="mx-auto grid min-h-12 max-w-5xl grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center gap-2 px-2">
      <button type="button" aria-label="Salir del editor del día" onClick={onClose} className="inline-flex min-h-11 w-fit items-center gap-1 rounded-lg px-2 text-slate-700"><ArrowLeft size={20}/><span className="hidden text-xs font-semibold sm:inline">Volver</span></button>
      <div className="text-center"><h3 id="plan-day-editor-title" className="text-base font-bold leading-tight text-slate-950">Día {numeroDia}</h3><span role="status" className={'block text-[9px] leading-tight '+(saveState==='error'?'text-rose-700':'text-slate-500')}>{saveState==='saving'?'Guardando…':saveState==='saved'?'Guardado':saveState==='error'?'No se pudo guardar':''}</span></div>
      <button type="button" onClick={save} disabled={pending} aria-label="Guardar día" className="min-h-11 w-fit justify-self-end rounded-lg px-2 text-sm font-bold text-indigo-700 disabled:opacity-50">{pending?<Loader2 className="size-4 animate-spin"/>:'Guardar'}</button>
    </div>
  </header>
  const titleField=<label className="block px-3 pb-1 pt-2 text-center sm:px-8">
    <span className="block text-xs font-medium text-slate-500">Título del día</span>
    <input value={titulo} onChange={e=>setTitulo(e.target.value)} className="w-full min-w-0 border-b border-slate-100 bg-white py-2 text-center font-serif text-2xl font-bold text-slate-900 outline-none focus:border-slate-400 sm:text-3xl" />
  </label>
  const readingFields = readingPanel && createPortal(
    <div className="mt-3 grid gap-3 text-sm [&_input]:min-h-11 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-slate-200 [&_input]:px-2 [&_select]:min-h-11 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-slate-200 [&_select]:px-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-slate-200 [&_textarea]:px-2">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Libro"><select value={bookCode} onChange={e => changeBook(e.target.value)} className="input-plan">{BOOKS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></Field>
          <Field label="Capítulo"><input type="number" min={1} value={chapter} onChange={e => setChapter(Number(e.target.value))} className="input-plan" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Versículo inicial"><input type="number" min={1} value={verseStart} onChange={e => setVerseStart(e.target.value ? Number(e.target.value) : '')} className="input-plan" placeholder="Opcional" /></Field>
          <Field label="Versículo final"><input type="number" min={1} value={verseEnd} onChange={e => setVerseEnd(e.target.value ? Number(e.target.value) : '')} className="input-plan" placeholder="Opcional" /></Field>
        </div>
        <Field label="Referencia visible"><input value={referencia} onChange={e => setReferencia(e.target.value)} className="input-plan" placeholder="Ej. Filipenses 4:6-7" /></Field>
        <Field label="Pregunta para reflexionar"><textarea value={pregunta} onChange={e => setPregunta(e.target.value)} rows={3} className="input-plan py-3 leading-6" placeholder="Una pregunta clara para llevar la lectura a la vida diaria." /></Field>
      <div className="flex items-center justify-between gap-2">
        <span role="status" className={saveState === 'error' ? 'text-rose-700' : 'text-slate-500'}>
          {saveState === 'saving' ? 'Guardando…' : saveState === 'saved' ? 'Guardado' : saveState === 'error' ? 'No se pudo guardar' : ''}
        </span>
        <button type="button" onClick={save} disabled={pending} className="min-h-11 rounded-lg px-3 text-sm font-bold text-indigo-700 disabled:opacity-50">Guardar día {numeroDia}</button>
      </div>
    </div>, readingPanel
  )
  if (!focus) return <>{readingFields}</>

  const dayDetails=<div className="space-y-3 px-3 pb-4 sm:px-8">
        {seriesBlocks&&!isStructuredPlan(devocional)&&<details className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-bold text-slate-800">Enseñanza actual del plan</summary><div className="mt-2"><p className="text-xs leading-5 text-slate-600">Vista del contenido que reciben los lectores. Para editarlo como bloques, primero vuelve el plan a borrador. La importación explícita reemplaza el texto anterior de este día; no cambia su progreso.</p><PlanBlocksReader blocks={seriesBlocks} userId="" planId="editor-preview"/>{!published&&<button type="button" onClick={()=>{if(!window.confirm('¿Cargar la enseñanza actual de VIDA como contenido editable de este día?'))return;const passage=seriesEpisode?firstEpisodePassage(seriesEpisode):seriesLesson?.passages[0];if(passage){changeBook(passage.bookCode);setChapter(passage.chapter);setVerseStart(passage.start);setVerseEnd(passage.end);setReferencia(passage.reference)}setTitulo(seriesEpisode?.title??seriesLesson?.title??titulo);setPregunta(seriesEpisode?.challenge??seriesLesson?.challenge??pregunta);setDevocional(encodePlanBlocks(seriesBlocks))}} className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-xs font-bold text-[#A93226]">Cargar enseñanza actual como bloques editables</button>}</div></details>}
      <style jsx>{`.input-plan{min-height:44px;width:100%;border:1px solid rgb(226 232 240);border-radius:12px;background:white;padding-left:12px;padding-right:12px;font-size:16px;color:rgb(15 23 42);outline:none}.input-plan:focus{border-color:#C0392B}`}</style>
  </div>
  return <>{readingFields}{createPortal(
    <div ref={sheet} role="dialog" aria-modal="true" aria-labelledby="plan-day-editor-title" tabIndex={-1} data-plan-day-workspace className="fixed inset-x-0 z-[1000] overflow-hidden bg-white outline-none [height:var(--plan-day-height,100dvh)] [top:var(--plan-day-top,0px)]">
      <PlanContentEditor workspace header={header} beforeSheet={titleField} afterSheet={dayDetails} translation={translation} reference={referencia} question={pregunta} value={devocional} onChange={setDevocional} books={BOOKS} published={published}/>
    </div>,document.body
  )}</>
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-bold text-slate-800">{label}<div className="mt-2">{children}</div></label>
}
