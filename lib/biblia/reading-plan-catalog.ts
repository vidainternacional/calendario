import 'server-only'
import {validBookAttachmentPath} from './plan-art'
import {unstable_noStore as noStore} from 'next/cache'
import {featuredPlanRank} from '@/lib/biblia/reading-plan-editorial'
import {theologicalLesson} from '@/lib/biblia/theological-guide'
import {mysteryBookEpisode,mysteryFirstReference} from '@/lib/biblia/mystery-book-episodes'
import type {ReadingPlanChoice} from '@/components/biblia/PlanesLecturaSelector'

function vidaDateKey(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/El_Salvador',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function previousDayKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day - 1, 12))
  return date.toISOString().slice(0, 10)
}

function calculateStreak(completedAt: Array<string | null | undefined>) {
  const dates = new Set(completedAt.filter(Boolean).map(value => vidaDateKey(String(value))))
  if (dates.size === 0) return 0

  const today = vidaDateKey(new Date())
  let cursor = dates.has(today) ? today : previousDayKey(today)
  let streak = 0

  while (dates.has(cursor)) {
    streak += 1
    cursor = previousDayKey(cursor)
  }

  return streak
}

function themeForPlan(id: string, title: string) {
  if (id.includes('jesus')) return 'Jesús'
  if (id.includes('caminar')) return 'Caminar con Dios'
  if (id.includes('panorama')) return 'Historia bíblica'
  return title
}

export async function loadReadingPlanCatalog(supabase: any, userId: string) {
  noStore()
  const [planesResult, diasResult, progresoResult, seguimientoResult] = await Promise.all([
    (supabase as any)
      .from('planes_lectura')
      .select('id, titulo, descripcion, duracion_dias, portada_imagen, ilustracion_imagen, libro_pdf_path')
      .eq('publicado', true)
      .order('duracion_dias', { ascending: true }),
    (supabase as any)
      .from('planes_lectura_dias')
      .select('plan_id, numero_dia, referencia, titulo')
      .order('numero_dia', { ascending: true }),
    (supabase as any)
      .from('planes_lectura_dias_progreso')
      .select('plan_id, numero_dia, completado_en')
      .eq('profile_id', userId),
    (supabase as any)
      .from('planes_lectura_usuario')
      .select('plan_id, ultimo_acceso_en, completado_en')
      .eq('profile_id', userId)
      .order('ultimo_acceso_en', { ascending: false }),
  ])

  const planes = Array.isArray(planesResult.data) ? planesResult.data : []
  const dias = Array.isArray(diasResult.data) ? diasResult.data : []
  const progreso = Array.isArray(progresoResult.data) ? progresoResult.data : []
  const seguimientos = Array.isArray(seguimientoResult.data) ? seguimientoResult.data : []
  const completados = new Set(progreso.map((item: any) => `${item.plan_id}:${item.numero_dia}`))

  const summaries: ReadingPlanChoice[] = planes.map((plan: any) => {
    const planDays = dias.filter((dia: any) => dia.plan_id === plan.id)
    const completed = planDays.filter((dia: any) => completados.has(`${plan.id}:${dia.numero_dia}`)).length
    const next = planDays.find((dia: any) => !completados.has(`${plan.id}:${dia.numero_dia}`)) ?? planDays[planDays.length - 1]
    const id = String(plan.id)
    const title = String(plan.titulo)
    const nextEpisode=mysteryBookEpisode(id,Number(next?.numero_dia??1))

    return {
      id,
      title,
      theme: themeForPlan(id, title),
      description: String(plan.descripcion),
      coverImage:plan.portada_imagen??null,
      illustrationImage:plan.ilustracion_imagen??null,
      hasBook:validBookAttachmentPath(plan.libro_pdf_path,id),
      total: Number(plan.duracion_dias),
      completed,
      nextDay: Number(next?.numero_dia ?? 1),
      nextLabel: (nextEpisode?mysteryFirstReference(nextEpisode):undefined)??theologicalLesson(id,Number(next?.numero_dia??1))?.keyReferences[0]??String(next?.referencia ?? 'Abrir lectura'),
      done: completed >= Number(plan.duracion_dias),
      started:seguimientos.some((item:any)=>item.plan_id===plan.id)||completed>0,
      days:planDays.map((day:any)=>{const lesson=theologicalLesson(id,Number(day.numero_dia)),episode=mysteryBookEpisode(id,Number(day.numero_dia));return {number:Number(day.numero_dia),title:episode?.title??lesson?.title??String(day.titulo??day.referencia),reference:(episode?mysteryFirstReference(episode):undefined)??lesson?.keyReferences[0]??String(day.referencia),completed:completados.has(plan.id+':'+day.numero_dia)}}),
    }
  })

  summaries.sort((a,b)=>featuredPlanRank(a.id)-featuredPlanRank(b.id))
  const seguimientoActivo = seguimientos.find((item: any) => !item.completado_en)
  const planConAvance = summaries.find(plan => !plan.done && plan.completed > 0)
  const initialPlanId = String(seguimientoActivo?.plan_id ?? planConAvance?.id ?? summaries[0]?.id ?? '')
  const streak = calculateStreak(progreso.map((item: any) => item.completado_en))

  return {plans:summaries,initialPlanId,streak}
}
