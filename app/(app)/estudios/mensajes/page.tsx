import {createClient} from '@/lib/supabase/server'
import type {SupabaseClient} from '@supabase/supabase-js'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import MensajesBiblioteca from '@/components/estudios/MensajesBiblioteca'
import { cargarBibliotecaDirigida } from '@/lib/estudios/mensajes-dirigidos'
import { TIPO_DEVOCIONAL_IDS, type TipoDevocional } from '@/lib/estudios/mensajes-dirigidos-tipos'

export const metadata: Metadata = { title: 'Devocionales y mensajes' }
export const dynamic = 'force-dynamic'

export default async function MensajesPage({ searchParams }: { searchParams: Promise<{ pagina?: string; origen?: string; categoria?: string }> }) {
  const params = await searchParams
  const pagina = Math.min(100, Math.max(1, Number.parseInt(params.pagina || '1', 10) || 1))
  const desdePastoral = params.origen === 'pastoral'
  const categoria = TIPO_DEVOCIONAL_IDS.has(params.categoria as TipoDevocional) ? params.categoria as TipoDevocional : 'todos'
  const sufijo = (desdePastoral ? '&origen=pastoral' : '') + (categoria !== 'todos' ? '&categoria=' + categoria : '')
  const data = await cargarBibliotecaDirigida(pagina, categoria)
  if (!data.autenticado) redirect('/login?next=%2Festudios%2Fmensajes')
  const ids=data.mensajes.filter(m=>m.origen==='dirigido').map(m=>m.id)
  const totals:Record<string,{likes:number;comments:number}>={}
  if(ids.length){
    const db=await createClient() as unknown as SupabaseClient
    // Dos agregaciones por video en una sola solicitud, con la sesión del lector.
    const {data:rows}=await db.from('vida_devocionales')
      .select('id,likes:vida_video_interacciones(count),comments:vida_video_interacciones(count)')
      .in('id',ids).eq('publicado',true).is('likes.texto',null).not('comments.texto','is',null)
    for(const row of rows??[])totals[row.id]={likes:row.likes[0]?.count??0,comments:row.comments[0]?.count??0}
  }
  return <main className="mx-auto min-h-screen max-w-2xl bg-[#f4f5f9] px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 sm:px-6">
    <Link href={desdePastoral ? "/pastoral/mensajes" : "/estudios"} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft className="h-4 w-4" />{desdePastoral ? "Volver a Devocionales" : "Centro de Estudios"}</Link>
    <header className="my-6 text-center"><p className="text-xs font-semibold tracking-wide text-slate-600">Centro de Estudios</p><h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.045em] text-slate-950">Devocionales y mensajes</h1><div className="mx-auto mt-4 h-px w-10 bg-[#b39765]"/></header>
    {data.error ? <p role="alert" className="mt-7 rounded-xl border border-red-200 bg-white p-5 text-sm text-red-800">{data.error}</p> : <>
      <MensajesBiblioteca totals={totals} key={categoria} mensajes={data.mensajes} pagina={pagina} desdePastoral={desdePastoral} categoriaInicial={categoria} />
      {(pagina > 1 || data.haySiguiente) && <nav className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-4" aria-label="Páginas de mensajes">{pagina > 1 ? <Link className="min-h-11 py-3 text-sm font-bold text-violet-700" href={`/estudios/mensajes?pagina=${pagina - 1}${sufijo}`}>Más recientes</Link> : <span />}<span className="text-xs text-slate-500">Página {pagina}</span>{data.haySiguiente && pagina < 100 ? <Link className="min-h-11 py-3 text-sm font-bold text-violet-700" href={`/estudios/mensajes?pagina=${pagina + 1}${sufijo}`}>Anteriores</Link> : <span />}</nav>}
    </>}
  </main>
}
