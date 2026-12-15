'use client'
import {useState,useTransition} from 'react'
import {Heart,MessageCircle,Share2} from 'lucide-react'
import {interactuarVideo} from '@/app/actions/vida-interacciones'

export default function VideoSocial({id,title,data}:{id:string;title:string;data:null|{liked:boolean;likes:number;comments:{id:string;text:string;mine:boolean;date:string}[]}}){
 const [pending,start]=useTransition()
 const [text,setText]=useState('')
 const [open,setOpen]=useState(false)
 const [status,setStatus]=useState('')
 function change(kind:Parameters<typeof interactuarVideo>[1],value=''){
  setStatus('')
  start(async()=>{
   try{
    if(await interactuarVideo(id,kind,value)){
     if(kind==='comment')setText('')
     return
    }
   }catch{}
   setStatus('No se pudo guardar. Vuelve a intentarlo.')
  })
 }
 return <section className="mt-4 border-y border-slate-200 py-2 text-sm text-slate-700">
 <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
 {data&&<>
 <button disabled={pending} aria-pressed={data.liked} onClick={()=>change(data.liked?'unlike':'like')} className="flex min-h-11 items-center gap-1.5 aria-pressed:text-rose-700"><Heart className="size-5" fill={data.liked?'currentColor':'none'}/>Me gusta · {data.likes}</button>
 <button aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex min-h-11 items-center gap-1.5"><MessageCircle className="size-5"/>Comentar · {data.comments.length}</button>
 </>}
 <CompartirVideo id={id} title={title}/>
 </div>

 {open&&data&&<div className="pb-3">
 <p className="mb-3 text-xs text-slate-600">Los comentarios son visibles para quienes tienen acceso al video.</p>
 <form onSubmit={e=>{e.preventDefault();change('comment',text)}}>
 <textarea className="w-full rounded-xl border border-slate-200 bg-white p-3 text-base text-slate-900" placeholder="¿Qué te dejó este mensaje?" aria-label="Tu comentario" value={text} maxLength={1000} onChange={e=>setText(e.target.value)} disabled={pending}/>
 <button disabled={pending||!text.trim()} className="min-h-11 font-bold text-violet-800 disabled:opacity-50">Publicar comentario</button>
 </form>
 {data.comments.map(c=><div key={c.id} className="border-t border-slate-200 py-3">
 <div className="flex items-center justify-between text-xs text-slate-500"><span>{c.mine?'Tú':'Comunidad VIDA'} · {new Date(c.date).toLocaleDateString('es-SV',{timeZone:'America/El_Salvador'})}</span>{c.mine&&<button disabled={pending} onClick={()=>change('remove',c.id)} className="p-2 text-rose-700">Eliminar</button>}</div>
 <p className="whitespace-pre-wrap break-words leading-6">{c.text}</p></div>)}
 </div>}
 <p role="status">{status}</p>
 </section>
}

export function CompartirVideo({id,title,compact=false}:{id:string;title:string;compact?:boolean}){
 const [status,setStatus]=useState('')
 const [link,setLink]=useState('')
 async function share(){
  const url=location.origin+'/estudios/mensajes/'+id
  try{
   if(navigator.share)await navigator.share({title,url})
   else {await navigator.clipboard.writeText(url);setStatus('Enlace copiado. Solo la audiencia autorizada podrá abrirlo.')}
  }catch(e){if(!(e instanceof Error&&e.name==='AbortError'))setLink(url)}
 }

 return <div className="relative">
  <button type="button" onClick={share} aria-label={'Compartir '+title} className="flex min-h-11 min-w-10 items-center justify-center gap-1.5"><Share2 className="size-4"/>{!compact&&'Compartir'}</button>
  {(link||status)&&<div role="status" className="absolute bottom-full right-0 z-20 w-40 rounded-xl bg-slate-900 p-3 text-xs text-slate-50 shadow-lg">
    {link?<input aria-label="Enlace al video" readOnly className="w-full rounded bg-slate-100 p-2 text-slate-900" onFocus={e=>e.target.select()} value={link}/>:status}
    <button type="button" className="mt-1 block py-2" onClick={()=>{setStatus('');setLink('')}}>Cerrar</button>
  </div>}
 </div>
}
