import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, BookOpenCheck, ChevronRight, Video, NotebookPen, Languages, GraduationCap } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Centro de Estudios',
}

export default async function EstudiosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: discipuladoEstado } = await (supabase as any).rpc('discipulado_estado_personal')
  const discipuladoAprobado = (discipuladoEstado as any)?.aprobado === true
  const estadoDiscipulado = (discipuladoEstado as any)?.estado as string | undefined
  const discipuladoEnProceso = Boolean(estadoDiscipulado && !['sin_iniciar', 'sin_curso', 'aprobado', 'aprobado_previo'].includes(estadoDiscipulado))

  const recursos = [
    {href: '/biblia', title: 'Biblia', description: 'Lee, compara y escucha las Escrituras.', Icon: BookOpen, color: 'bg-indigo-100 text-indigo-700'},
    {href: '/biblia/notas', title: 'Cuaderno', description: 'Guarda notas, versículos y prédicas.', Icon: NotebookPen, color: 'bg-amber-100 text-amber-900'},
    {href: '/hoy', title: 'Planes de lectura', description: 'Versículo del día y lecturas guiadas.', Icon: BookOpenCheck, color: 'bg-teal-100 text-teal-800'},
    {href: '/estudios/mensajes', title: 'Devocionales y mensajes', description: 'Videos, series y conversaciones.', Icon: Video, color: 'bg-rose-100 text-rose-700'},
    {href: '/estudios/profundo', title: 'Estudio Profundo', description: 'Explora contexto, pasajes y palabras.', Icon: BookOpen, color: 'bg-blue-100 text-blue-800'},
    {href: '/discipulado', title: 'Discipulado', description: discipuladoEnProceso?'Retoma tus clases y tu evaluación.':'Aprende con cursos y evaluaciones.', Icon: GraduationCap, color: 'bg-violet-100 text-violet-700'},
    {href: '/estudios/hebreo', title: 'Hebreo Bíblico', description: 'Practica el alfabeto y la lectura.', Icon: Languages, color: 'bg-slate-200 text-slate-800'},
  ] as const

  return <main className="mx-auto max-w-xl px-5 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]">
    <h1 className="mb-4 text-center text-[clamp(1.8rem,7vw,2.35rem)] font-semibold tracking-[-0.045em] text-slate-950">Centro de Estudios</h1>
    <nav aria-label="Herramientas de estudio" className="divide-y divide-slate-200">
      {recursos.map(({href,title,description,Icon,color})=>href==='/discipulado'&&discipuladoAprobado?null:
        <Link aria-label={title==='Cuaderno'?'Abrir cuaderno. '+description:undefined} key={href} href={href} className="group flex min-h-[clamp(60px,10dvh,90px)] items-center gap-3 py-2 transition active:scale-[.98]">
          <span className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${color}`}><Icon className="size-5" aria-hidden="true"/></span>
          <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold tracking-tight text-slate-950">{title}</span><span className="block text-xs leading-4 text-slate-600">{description}</span></span>
          <ChevronRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1"/>
        </Link>)}
    </nav>
  </main>
}
