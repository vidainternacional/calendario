'use client'
import {useEffect,useState} from 'react'
import {ChevronRight} from 'lucide-react'
import {createClient} from '@/lib/supabase/client'
import {SOLIDARITY_READ_EVENT} from './SolidarityUnreadBadge'
export type SolidarityTarget={key:string;label:string;task?:boolean}
type Row={contexto:'solicitud'|'aporte';contexto_id:string;no_leidos:number|string}
export default function SolidarityPendingGuide({items,onOpen}:{items:SolidarityTarget[];onOpen:(key:string)=>void}){
 const [unread,setUnread]=useState<Record<string,number>>({})
 const [error,setError]=useState(false)
 useEffect(()=>{
  let live=true,serial=0
  async function refresh(){
   const n=++serial
   try{
    const db=createClient() as any
    const {data,error}=await db.rpc('ayuda_solidaria_no_leidos')
    if(error)throw error
    if(live&&n===serial){
     const next:Record<string,number>={}
     for(const row of (data||[]) as Row[]){
      const count=Number(row.no_leidos)
      if(count>0)next[row.contexto+':'+row.contexto_id]=count
     }
     setUnread(next);setError(false)
    }
   }catch{if(live&&n===serial)setError(true)}
  }
  const resume=()=>{if(document.visibilityState==='visible')void refresh()}
  void refresh()
  const timer=window.setInterval(resume,30000)
  window.addEventListener(SOLIDARITY_READ_EVENT,refresh)
  window.addEventListener('focus',resume)
  window.addEventListener('online',refresh)
  document.addEventListener('visibilitychange',resume)
  return()=>{live=false;window.clearInterval(timer);window.removeEventListener(SOLIDARITY_READ_EVENT,refresh);window.removeEventListener('focus',resume);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',resume)}
 },[])
 const pending=items.filter(x=>unread[x.key]>0||x.task)
 const outside=Object.keys(unread).filter(key=>!items.some(x=>x.key===key)).length
 if(!pending.length&&!outside&&!error)return null
 return <section aria-label="Pendientes de Ayuda Solidaria" className="my-3 border-y border-slate-200 px-3 py-3 text-slate-900">
  <h2 className="text-sm font-semibold">Pendientes por atender</h2>
  {pending.map(item=><button key={item.key} type="button" onClick={()=>onOpen(item.key)} className="flex min-h-12 w-full items-center gap-3 border-b border-slate-100 py-2 text-left">
   <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold">{item.label}</span><span className="block text-xs text-slate-600">{unread[item.key]>0?unread[item.key]+' '+(unread[item.key]===1?'mensaje nuevo':'mensajes nuevos'):''}{unread[item.key]>0&&item.task?' · ':''}{item.task?'Tarea pendiente de revisión':''}</span></span><span className="rounded-full bg-rose-600 px-2 py-1 text-xs font-bold text-white">{(unread[item.key]||0)+(item.task?1:0)}</span><ChevronRight className="size-4 shrink-0 text-slate-500"/>
  </button>)}
  {outside>0&&<p role="status" className="mt-2 text-xs text-amber-800">Hay {outside} conversaciones pendientes fuera del listado actual. Actualiza la página para recuperarlas; no se marcarán como leídas automáticamente.</p>}
  {error&&<p role="status" className="mt-2 text-xs text-amber-800">No se pudo comprobar si hay mensajes nuevos. El estado anterior se conserva.</p>}
 </section>
}
