import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound,redirect} from 'next/navigation'
import {ArrowLeft,BookOpen,ExternalLink} from 'lucide-react'
import {createClient,createAdminClient} from '@/lib/supabase/server'
import {hasSeriesBook,SERIES_BOOK_PLAN_IDS,BOOK_SOURCE,bookReadingPages} from '@/lib/biblia/reading-plan-book-pages'
import {validBookAttachmentPath} from '@/lib/biblia/plan-art'
import {guidedStudySections} from '@/lib/biblia/plan-study-depth'
import {theologicalLesson} from '@/lib/biblia/theological-guide'
import {mysteryBookEpisode} from '@/lib/biblia/mystery-book-episodes'
import PlanReaderFrame,{PlanReadingSettings} from '@/components/biblia/PlanReadingSettings'
import PlanReadAloud from '@/components/biblia/PlanReadAloud'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
import {decodePlanBlocks,planBlocksNarration} from '@/lib/biblia/plan-content-blocks'
import {lessonToBlocks} from '@/lib/biblia/lesson-to-blocks'
import PlanTheologicalTeaching from '@/components/biblia/PlanTheologicalTeaching'
import PlanFullBookReader from '@/components/biblia/PlanFullBookReader'
export const metadata:Metadata={title:'Lectura completa'}
export const dynamic='force-dynamic'
export default async function PlanBookPage({params}:{params:Promise<{planId:string}>}){
 const {planId}=await params
 const supabase=await createClient()
 const {data:{user}}=await supabase.auth.getUser()
 if(!user)redirect('/login')
 const {data:profile}=await (supabase as any).from('profiles').select('activo,estado_cuenta').eq('id',user.id).maybeSingle()
 if(!profile?.activo||profile.estado_cuenta!=='activo')redirect('/inicio')
 const {data:requested}=await (supabase as any).from('planes_lectura').select('id,titulo,libro_pdf_path').eq('id',planId).eq('publicado',true).maybeSingle()
 if(!requested)notFound()
 const series=hasSeriesBook(planId)
 const ids=series?[...SERIES_BOOK_PLAN_IDS]:[planId]
 let sourcePlans:any[]=[requested]
 if(series){const result=await (supabase as any).from('planes_lectura').select('id,titulo,libro_pdf_path').in('id',ids).eq('publicado',true);if(Array.isArray(result.data))sourcePlans=ids.flatMap(id=>result.data.filter((row:any)=>row.id===id))}
 const attachment=[requested,...sourcePlans].find(row=>validBookAttachmentPath(row.libro_pdf_path,row.id))
 let pdfUrl:string|null=null
 if(attachment){
  try{
   // Published plan, active authenticated account, exact plan-specific namespace only.
   // Never sign an arbitrary file path supplied by the reader.
   const result=await createAdminClient().storage.from('pastoral-library').createSignedUrl(attachment.libro_pdf_path,3600)
   if(!result.error&&result.data?.signedUrl)pdfUrl=result.data.signedUrl
  }catch{}
 }
 const visibleIds=sourcePlans.map(p=>p.id)
 const {data:days}=await (supabase as any).from('planes_lectura_dias').select('plan_id,numero_dia,titulo,referencia,devocional').in('plan_id',visibleIds).order('numero_dia',{ascending:true})
 const title=series?BOOK_SOURCE.title:requested.titulo
 return <PlanReaderFrame userId={user.id}>
  <div className="flex items-center justify-between gap-2"><Link href="/hoy/planes" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-slate-600"><ArrowLeft className="h-4 w-4"/>Planes de lectura</Link><PlanReadingSettings userId={user.id}/></div>
  <header className="mx-auto border-b border-slate-100 pb-5 pt-4 text-center"><BookOpen className="mx-auto h-10 w-10 text-[#8c6c39]" strokeWidth={1.3}/><p className="mt-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#A93226]">Biblioteca VIDA</p><h1 className="mt-2 text-balance font-serif text-3xl font-bold leading-tight text-slate-950">{title}</h1>{series&&<p className="mt-2 text-xs text-slate-600">{BOOK_SOURCE.author} · {BOOK_SOURCE.totalPages} páginas</p>}</header>
  {pdfUrl?<PlanFullBookReader pdfUrl={pdfUrl} userId={user.id} bookId={series?BOOK_SOURCE.isbn:planId} series={series}/>:<section className="py-5">
   <p className="rounded-xl bg-slate-100 p-3 text-sm leading-6 text-slate-700">{attachment?'No se pudo abrir el PDF en este momento.':'La edición íntegra aún no ha sido vinculada por un responsable autorizado.'} Puedes consultar aquí la guía completa de estudio de los planes publicados; no es el texto original del libro.</p>
   <h2 className="mt-5 text-center font-serif text-2xl font-bold text-slate-950">Guía de estudio</h2>
   {sourcePlans.map(p=><section key={p.id} className="mt-5"><h3 className="text-center font-serif text-xl font-bold text-slate-950">{p.titulo}</h3>{(days??[]).filter((d:any)=>d.plan_id===p.id).map((d:any)=>{
    const blocks=decodePlanBlocks(d.devocional),lesson=blocks?null:theologicalLesson(p.id,Number(d.numero_dia)),episode=blocks?null:mysteryBookEpisode(p.id,Number(d.numero_dia))
    return <details key={d.numero_dia} className="border-b border-slate-200 py-2"><summary className="cursor-pointer py-2 text-sm font-bold text-slate-800">{d.numero_dia}. {episode?.title??lesson?.title??d.titulo}</summary><div className="space-y-3 pb-3 text-[15px] leading-7 text-slate-700">{!episode&&!lesson&&!blocks&&<p className="text-xs font-bold text-[#A93226]">{lesson?.keyReferences.join(' · ')??d.referencia}</p>}{blocks?<PlanBlocksReader blocks={blocks} userId={user.id} planId={p.id}/>:lesson?<PlanTheologicalTeaching lesson={lesson} episode={episode} userId={user.id} planId={p.id} defaultTranslationId="api-nvi"/>:<>{String(d.devocional??'').replace(/\\+n/g,'\n').split(/\n\s*\n/).filter(Boolean).map((text:string,i:number)=><p key={i}>{text}</p>)}{guidedStudySections(p.id,Number(d.numero_dia)).map(part=><div key={part.title}><h4 className="font-bold text-slate-900">{part.title}</h4><p>{part.text}</p><p className="text-xs text-slate-500">{part.references}</p></div>)}</>}<Link href={'/hoy/planes/'+p.id+'/'+d.numero_dia} className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-[#A93226]">Abrir lectura del día<ExternalLink className="h-3.5 w-3.5"/></Link></div></details>
   })}</section>)}
  </section>}
 </PlanReaderFrame>
}
