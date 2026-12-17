'use client'
import {useEffect,useRef,useState,useTransition} from 'react'
import {useRouter} from 'next/navigation'
import {MessageCircle,RefreshCw,Send} from 'lucide-react'
import {enviarSeguimiento,type bandeja} from '@/app/actions/vida-interacciones'
import ResponderPreguntaForm from '@/app/(app)/admin/preguntas/ResponderPreguntaForm'
import ArchivarPreguntaBoton from '@/app/(app)/admin/preguntas/ArchivarPreguntaBoton'

type Items=Awaited<ReturnType<typeof bandeja>>
function hora(fecha:string){
 return new Date(fecha).toLocaleString('es-SV',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'America/El_Salvador'})
}
function Hilo({item,pastoral}:{item:Items[number];pastoral:boolean}){
 const [text,setText]=useState(''),[error,setError]=useState(false)
 const [busy,start]=useTransition()
 const list=useRef<HTMLDivElement>(null)
 const last=item.messages.at(-1)!
 function end(){if(list.current)list.current.scrollTop=list.current.scrollHeight}
 useEffect(end,[item.messages.length])
 const pending=item.estado==='pendiente'
 return <details onToggle={end} className="group py-1">
  <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
   <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-700"><MessageCircle className="size-5"/></span>
   <span className="min-w-0 flex-1">
    <span className="flex justify-between gap-2"><strong className="truncate text-sm">{item.nombre}</strong><span className="shrink-0 text-[11px] text-slate-500">{hora(last.creado)}</span></span>
    <span className="block truncate text-xs text-slate-500">{item.messages[0].texto}</span>
    <span className="block truncate text-sm text-slate-700">{pending?'Pendiente de respuesta':item.estado==='archivada'?'Archivada':(last.pastoral===pastoral?'Tú: ':'')+last.texto}</span>
   </span>
  </summary>
  {item.telefono&&<p className="text-sm text-slate-600">{item.telefono}</p>}
  <div ref={list} className="max-h-[42dvh] space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3">
   {item.messages.map((m,i)=><div key={i} className={`w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm leading-6 ${m.pastoral===pastoral?'ml-auto rounded-br-sm bg-indigo-700 text-white':'rounded-bl-sm bg-white text-slate-900 shadow-sm'}`}>{m.texto}<span className="block text-right text-[10px] opacity-80">{hora(m.creado)}</span></div>)}
  </div>
  {pending&&pastoral&&<div className="space-y-2 py-3"><ResponderPreguntaForm preguntaId={item.id}/><ArchivarPreguntaBoton preguntaId={item.id}/></div>}
  {item.estado==='respondida'&&<form className="flex items-end gap-2 py-3" onSubmit={e=>{
   e.preventDefault()
   start(async()=>{
    try{if(await enviarSeguimiento(item.id,pastoral,text)){setText('');setError(false);return}}catch{}
    setError(true)
   })
  }}>
   <textarea disabled={busy} className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-3 text-base text-slate-900" rows={2} aria-label="Mensaje" placeholder="Escribe un mensaje…" value={text} maxLength={2000} onChange={e=>setText(e.target.value)}/>
   <button aria-label="Enviar respuesta" disabled={busy||!text.trim()} className="grid size-11 place-items-center rounded-full bg-indigo-700 text-indigo-50 disabled:opacity-40"><Send className="size-5"/></button>
  </form>}
  {error&&<p role="alert">No se pudo enviar. Vuelve a intentarlo.</p>}
 </details>
}
export default function Buzon({items,pastoral=false}:{items:Items;pastoral?:boolean}){
 const router=useRouter()
 useEffect(()=>{
  const refresh=()=>{if(document.visibilityState==='visible')router.refresh()}
  window.addEventListener('focus',refresh)
  const timer=setInterval(()=>{if(document.querySelector('[data-bandeja] details[open]'))refresh()},30000)
  return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}
 },[router])
 return <section data-bandeja className="text-slate-900">
  <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Bandeja de entrada</h2><button aria-label="Actualizar conversaciones" className="grid size-11 place-items-center" onClick={()=>router.refresh()}><RefreshCw className="size-4"/></button></div>
  <div className="divide-y divide-slate-100 rounded-2xl bg-white px-3">{items.map(item=><Hilo key={item.id} item={item} pastoral={pastoral}/>)}</div>
  {!items.length&&<p className="py-4 text-sm text-slate-600">Todavía no hay conversaciones.</p>}
 </section>
}
