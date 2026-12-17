import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound,redirect} from 'next/navigation'
import {ArrowLeft,BookOpen} from 'lucide-react'
import {createClient,createAdminClient} from '@/lib/supabase/server'
import {hasSeriesBook,BOOK_SOURCE} from '@/lib/biblia/reading-plan-book-pages'
import {validBookAttachmentPath} from '@/lib/biblia/plan-art'
import PlanReaderFrame,{PlanReadingSettings} from '@/components/biblia/PlanReadingSettings'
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
 const attachment=validBookAttachmentPath(requested.libro_pdf_path,planId)?requested:null
 if(!attachment)redirect('/hoy/planes')
 let pdfUrl:string|null=null
 if(attachment){
  try{
   // Published plan, active authenticated account, exact plan-specific namespace only.
   // Never sign an arbitrary file path supplied by the reader.
   const result=await createAdminClient().storage.from('pastoral-library').createSignedUrl(attachment.libro_pdf_path,3600)
   if(!result.error&&result.data?.signedUrl)pdfUrl=result.data.signedUrl
  }catch{}
 }
 const title=series?BOOK_SOURCE.title:requested.titulo
 return <PlanReaderFrame userId={user.id}>
  <div className="flex items-center justify-between gap-2"><Link href="/hoy/planes" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-slate-600"><ArrowLeft className="h-4 w-4"/>Planes de lectura</Link><PlanReadingSettings userId={user.id}/></div>
  <header className="mx-auto border-b border-slate-100 pb-5 pt-4 text-center"><BookOpen className="mx-auto h-10 w-10 text-[#8c6c39]" strokeWidth={1.3}/><p className="mt-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#A93226]">Biblioteca VIDA</p><h1 className="mt-2 text-balance font-serif text-3xl font-bold leading-tight text-slate-950">{title}</h1>{series&&<p className="mt-2 text-xs text-slate-600">{BOOK_SOURCE.author} · {BOOK_SOURCE.totalPages} páginas</p>}</header>
  {pdfUrl?<PlanFullBookReader pdfUrl={pdfUrl} userId={user.id} bookId={series?BOOK_SOURCE.isbn:planId} series={series}/>:<p role="alert" className="py-5 text-center">No se pudo abrir el PDF. Vuelve a intentarlo.</p>}
 </PlanReaderFrame>
}
