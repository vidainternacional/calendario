'use client'
import {useState} from 'react'
import {useRouter} from 'next/navigation'
import {BookOpen,Upload} from 'lucide-react'
import {createClient} from '@/lib/supabase/client'
import {guardarLibroPlanPastoral} from '@/app/actions/planes-lectura-pastoral'
import {SERIES_BOOK_PLAN_IDS} from '@/lib/biblia/reading-plan-book-pages'
import {mostrarToast} from '@/lib/ui/toast'
export default function PlanBookAttachment({planId,attached}:{planId:string;attached:boolean}){
 const router=useRouter(),[file,setFile]=useState<File|null>(null),[authorized,setAuthorized]=useState(false),[busy,setBusy]=useState(false)
 const series=SERIES_BOOK_PLAN_IDS.some(id=>id===planId)
 async function upload(){
  if(!file||!authorized||busy)return
  setBusy(true)
  const supabase=createClient()
  let path:string|null=null
  let stored=false
  try{
   if(file.size<=0||file.size>25*1024*1024||await file.slice(0,5).text()!=='%PDF-')throw Error('Selecciona un PDF válido de hasta 25 MB.')
   const {data:{user}}=await supabase.auth.getUser()
   if(!user)throw Error('Inicia sesión nuevamente.')
   path=user.id+'/planes-libros/'+planId+'/'+crypto.randomUUID()+'.pdf'
   const result=await supabase.storage.from('pastoral-library').upload(path,file,{contentType:'application/pdf',upsert:false})
   if(result.error)throw Error('No se pudo subir el libro.')
   stored=true
   const saved=await guardarLibroPlanPastoral(planId,path,true)
   if(saved.error)throw Error(saved.error)
   stored=false;setFile(null);setAuthorized(false);mostrarToast('Libro vinculado');router.refresh()
  }catch(e){if(stored&&path)await supabase.storage.from('pastoral-library').remove([path]);mostrarToast(e instanceof Error?e.message:'No se pudo vincular el libro.')}
  finally{setBusy(false)}
 }
 return <section className="space-y-3 rounded-2xl border border-slate-200 p-3">
  <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><BookOpen className="h-4 w-4 text-[#A93226]"/>Libro completo (PDF)</p>
  <p className="text-xs leading-5 text-slate-600">{attached?'Hay un PDF vinculado. Puedes reemplazarlo.':'Adjunta una edición que tengas permiso de distribuir.'} Los lectores lo abrirán desde el catálogo, sin cargar archivos propios.{series?' Los tres planes de esta serie pueden usar el mismo archivo.':''}</p>
  <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-800"><Upload className="h-4 w-4"/>Seleccionar PDF<input type="file" accept="application/pdf,.pdf" disabled={busy} className="sr-only" onChange={e=>{setFile(e.target.files?.[0]??null);setAuthorized(false)}}/></label>
  {file&&<><p className="break-all text-xs text-slate-600">{file.name}</p><label className="flex items-start gap-2 text-xs leading-5 text-slate-700"><input type="checkbox" className="mt-1 shrink-0" checked={authorized} disabled={busy} onChange={e=>setAuthorized(e.target.checked)}/>Tengo autorización para ofrecer este PDF a los lectores de VIDA.</label><button type="button" onClick={upload} disabled={busy||!authorized} className="min-h-11 w-full rounded-xl bg-[#C0392B] text-sm font-bold text-[#ffffff] disabled:opacity-50">{busy?'Subiendo…':'Vincular libro'}</button></>}
  {attached&&<button type="button" disabled={busy} className="min-h-10 text-xs font-semibold text-slate-600" onClick={async()=>{if(!window.confirm('¿Desvincular el libro de este plan? El archivo no se eliminará.'))return;setBusy(true);try{const result=await guardarLibroPlanPastoral(planId,null,false);mostrarToast(result.error??'Libro desvinculado');if(!result.error)router.refresh()}finally{setBusy(false)}}}>Desvincular PDF</button>}
 </section>
}
