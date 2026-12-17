import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, BookOpen, ChevronDown, ChevronLeft, ChevronRight, MessageCircleQuestion, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import PlanDiaCompletarButton from '@/components/biblia/PlanDiaCompletarButton'
import PlanDiaLecturaAcordeon from '@/components/biblia/PlanDiaLecturaAcordeon'
import {bookReadingPages,hasSeriesBook} from '@/lib/biblia/reading-plan-book-pages'
import {guidedStudySections} from '@/lib/biblia/plan-study-depth'
import {classicLesson} from '@/lib/biblia/classic-plan-lessons'
import {theologicalLesson} from '@/lib/biblia/theological-guide'
import {mysteryBookEpisode} from '@/lib/biblia/mystery-book-episodes'
import PlanReaderFrame,{PlanReadingSettings} from '@/components/biblia/PlanReadingSettings'
import PlanReadAloud from '@/components/biblia/PlanReadAloud'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
import {decodePlanBlocks,planBlocksNarration} from '@/lib/biblia/plan-content-blocks'
import {lessonToBlocks} from '@/lib/biblia/lesson-to-blocks'
import PlanTheologicalTeaching from '@/components/biblia/PlanTheologicalTeaching'

export const metadata: Metadata = { title: 'Plan de lectura' }

export default async function PlanDiaPage({ params }: { params: Promise<{ planId: string; dia: string }> }) {
  const { planId, dia } = await params
  const numeroDia = Number(dia)
  if (!Number.isInteger(numeroDia) || numeroDia < 1) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [planResult, dayResult, progressResult] = await Promise.all([
    (supabase as any)
      .from('planes_lectura')
      .select('id, titulo, descripcion, duracion_dias, version_biblica, libro_pdf_path')
      .eq('id', planId)
      .eq('publicado', true)
      .maybeSingle(),
    (supabase as any)
      .from('planes_lectura_dias')
      .select('plan_id, numero_dia, titulo, book_code, book_name, chapter, verse_start, verse_end, referencia, devocional, pregunta_reflexion')
      .eq('plan_id', planId)
      .eq('numero_dia', numeroDia)
      .maybeSingle(),
    (supabase as any)
      .from('planes_lectura_dias_progreso')
      .select('completado_en')
      .eq('profile_id', user.id)
      .eq('plan_id', planId)
      .eq('numero_dia', numeroDia)
      .maybeSingle(),
  ])

  const plan = planResult.data
  const reading = dayResult.data
  if (!plan || !reading) notFound()
  const classic=classicLesson(planId,numeroDia,reading)
  const blocks=decodePlanBlocks(reading.devocional)??classic
  const hasInlineBlocks=blocks?.some(b=>b.kind==='citation'||(b.kind==='text'&&b.value.includes('[[')))??false
  const lesson=blocks?null:theologicalLesson(planId,numeroDia)
  const episode=blocks?null:mysteryBookEpisode(planId,numeroDia)
  const defaultTranslationId=hasSeriesBook(planId)&&(!plan.version_biblica||plan.version_biblica==='spa_r09')?'api-nvi':plan.version_biblica??'spa_r09'
  const mainPassage=lesson?.passages[0]
  const bookCode=mainPassage?.bookCode??String(reading.book_code),chapter=mainPassage?.chapter??Number(reading.chapter)
  const verseStart=mainPassage?.start??(reading.verse_start==null?null:Number(reading.verse_start)),verseEnd=mainPassage?.end??(reading.verse_end==null?null:Number(reading.verse_end))
  const reference=mainPassage?.reference??String(reading.referencia)

  const paragraphs = String(reading.devocional ?? '')
    .replace(/\\+n/g, '\n')
    .split(/\n\s*\n/)
    .map((text: string) => text.trim())
    .filter(Boolean)

  const preguntas = String(reading.pregunta_reflexion ?? '')
    .replaceAll('\\n', '\n')
    .split(/\n+/)
    .map((text: string) => text.trim())
    .filter(Boolean)

  // Reutiliza la misma biblioteca RV1909 aprobada de VIDA (ccvida), sin API externa.
  const { data: textoBiblico, error: errorBiblia } = await (supabase as any)
    .from('biblical_verse_texts')
    .select('verse, original_text')
    .eq('source_id', 'b6fef01a-f304-4fd0-98aa-5fe070279946')
    .eq('language', 'spanish')
    .eq('enabled', true)
    .eq('review_status', 'approved')
    .eq('book_code', bookCode)
    .eq('chapter', chapter)
    .order('verse', { ascending: true })

  const versosDelDia: Array<{ numero: number; texto: string }> = errorBiblia ? [] : (textoBiblico ?? [])
    .filter((row: any) =>
      (verseStart == null || Number(row.verse) >= verseStart) &&
      (verseEnd == null || Number(row.verse) <= verseEnd))
    .map((row: any) => ({ numero: Number(row.verse), texto: String(row.original_text ?? '') }))
    .filter((row: { numero: number; texto: string }) => Number.isInteger(row.numero) && row.texto.trim().length > 0)

  const bibleHref = `/biblia?book=${encodeURIComponent(bookCode)}&chapter=${chapter}${verseStart ? `&verse=${verseStart}` : ''}`
  const studyHref = `/estudios/profundo?pasaje=${encodeURIComponent(reference)}&auto=1`
  const previousDay = numeroDia > 1 ? numeroDia - 1 : null
  const nextDay = numeroDia < Number(plan.duracion_dias) ? numeroDia + 1 : null

  const narration=blocks?planBlocksNarration(blocks):episode?[episode.title,...episode.sections.flatMap(s=>[s.heading,...s.paragraphs]),episode.discipleship,episode.challenge,episode.next].join('\n'):lesson?planBlocksNarration(lessonToBlocks(lesson,planId)):[reading.titulo,...paragraphs,...preguntas].join('\n')
  return (
    <PlanReaderFrame userId={user.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
      <Link href="/hoy/planes" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-slate-600">
        <ArrowLeft className="h-4 w-4" />
        Planes de lectura
      </Link><div className="flex items-center gap-1"><PlanReadAloud key={planId+':'+numeroDia} text={narration}/><PlanReadingSettings userId={user.id}/></div></div>

      <header className="mt-4 border-b border-slate-100 pb-5 text-center">
        {lesson?<div className="mx-auto max-w-lg"><p className="font-serif text-[16px] font-semibold leading-6 text-slate-700">{plan.titulo}</p><div className="mx-auto mt-2 h-px w-10 bg-[#b39765]"/><p className="mt-2 text-xs font-semibold text-[#A93226]">Día {numeroDia} de {plan.duracion_dias}</p><p className="mx-auto mt-2 max-w-sm text-xs font-medium leading-5 text-slate-500">{episode?.module??lesson.module}</p></div>:<p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C0392B]">{plan.titulo} · Día {numeroDia} de {plan.duracion_dias}</p>}
        <h1 className="mx-auto mt-3 max-w-lg text-balance font-serif text-[clamp(1.85rem,6.5vw,2.65rem)] font-bold leading-[1.13] tracking-tight text-[#171923]">{episode?.title??lesson?.title??reading.titulo}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{episode||lesson||hasInlineBlocks?'Lee y descubre · toca las citas bíblicas':'Lee el pasaje'}</p>
      </header>

      {!episode&&!lesson&&(!hasInlineBlocks||Boolean(classic))&&<section className="border-b border-slate-100 py-4">
        <PlanDiaLecturaAcordeon
          key={planId + '-' + numeroDia}
          userId={user.id}
          planId={planId}
          defaultTranslationId={defaultTranslationId}
          referencia={reference}
          versos={versosDelDia}
          bookCode={bookCode}
          chapter={chapter}
          verseStart={verseStart}
          verseEnd={verseEnd}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href={bibleHref} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#C0392B] px-2 text-center text-xs font-bold text-white sm:text-sm"><BookOpen className="h-4 w-4 shrink-0" />Abrir Biblia</Link>
          <Link href={studyHref} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-slate-100 px-2 text-center text-xs font-bold text-slate-700 sm:text-sm"><Sparkles className="h-4 w-4 shrink-0" />Estudiar con IA</Link>
        </div>
      </section>}

      {blocks?<PlanBlocksReader blocks={blocks} userId={user.id} planId={planId} defaultTranslationId={defaultTranslationId}/>:lesson?<PlanTheologicalTeaching lesson={lesson} episode={episode} userId={user.id} planId={planId} defaultTranslationId={defaultTranslationId}/>:<section className="border-b border-slate-100 py-5">
        <h2 className="text-center font-serif text-2xl font-bold text-slate-950">{hasSeriesBook(planId)?'Comprende la enseñanza':'Devocional'}</h2>
        <div data-plan-prose className="mt-4 space-y-4 pb-2 text-[16px] leading-7 text-slate-700">
          {paragraphs.map((paragraph: string, index: number) => <p key={index}>{paragraph}</p>)}
        </div>
        {guidedStudySections(planId,numeroDia).map((part,index)=><section key={index} className="mt-5"><h3 className="font-serif text-lg font-bold text-slate-900">{part.title}</h3><p className="mt-2 text-[16px] leading-7 text-slate-700">{part.text}</p><p className="mt-2 text-xs font-semibold leading-5 text-slate-500">{part.references}</p></section>)}
        {bookReadingPages(planId,numeroDia)&&<p className="mt-5 text-xs leading-5 text-slate-500">Guía de estudio basada en <em>El misterioso plan de Dios</em>, páginas {bookReadingPages(planId,numeroDia)?.from}–{bookReadingPages(planId,numeroDia)?.to}. Complementada con la guía teológica de las prédicas facilitada para VIDA. Las páginas corresponden al recorrido del libro; las ampliaciones de las prédicas son material complementario, no una transcripción.</p>}
      </section>}

      {!lesson&&<section className="border-b border-slate-100 py-4">
        <details className="group">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2"><MessageCircleQuestion className="h-5 w-5 text-[#C0392B]" />{preguntas.length > 1 ? 'Preguntas para reflexionar' : 'Pregunta para reflexionar'}</span>
            <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-3 space-y-3 pb-2 text-lg font-semibold leading-8 text-slate-800">
            {preguntas.map((pregunta: string, index: number) => <p key={index}>{pregunta}</p>)}
          </div>
        </details>
      </section>}

      <div className="py-6">
        <PlanDiaCompletarButton planId={String(plan.id)} numeroDia={numeroDia} initialCompleted={Boolean(progressResult.data?.completado_en)} />
      </div>

      <nav className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
        {previousDay ? <Link href={`/hoy/planes/${planId}/${previousDay}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-slate-600"><ChevronLeft className="h-4 w-4" />Día {previousDay}</Link> : <span />}
        {nextDay ? <Link href={`/hoy/planes/${planId}/${nextDay}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-slate-600">Día {nextDay}<ChevronRight className="h-4 w-4" /></Link> : <Link href="/hoy/planes" className="inline-flex min-h-11 items-center text-sm font-bold text-[#C0392B]">Volver a planes</Link>}
      </nav>
    </PlanReaderFrame>
  )
}
