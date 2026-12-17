'use client'

import Link from 'next/link'
import { PlayCircle } from 'lucide-react'
import { useVideosMinisteriales } from './useVideosMinisteriales'

function Miniatura({id}:{id?:string}){
 return <span className="relative grid aspect-video w-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-900">
 {id&&<img referrerPolicy="no-referrer" alt="" className="absolute inset-0 h-full w-full object-cover" src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} onError={e=>{e.currentTarget.hidden=true}}/>}
 <PlayCircle aria-hidden="true" className="relative size-6 rounded-full bg-red-700 text-white"/>
 </span>
}

export default function VideosMinisterialesPendientes() {
  const { pendientes,interaccionesPendientes } = useVideosMinisteriales()
  const grupos=Object.values(interaccionesPendientes.reduce<Record<string,{id:string;titulo:string;likes:number;comments:number}>>((acc,x)=>{const row=acc[x.videoId]??{id:x.videoId,titulo:x.titulo,likes:0,comments:0};if(x.tipo==='like')row.likes++;else row.comments++;acc[x.videoId]=row;return acc},{}))
  const primero = pendientes[0]
  if (!primero&&!grupos.length) return null
  return <>{grupos.length>0&&<section aria-label="Interacciones de tus videos" className="mb-5 border-y border-slate-200 py-4"><h2 className="text-sm font-bold text-slate-900">Actividad en tus publicaciones · {interaccionesPendientes.length}</h2>{grupos.map(g=><Link key={g.id} href={'/estudios/mensajes/'+g.id+'?origen=pastoral'} className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm text-slate-700"><span>{g.titulo}<span className="block text-xs text-slate-500">{g.likes?g.likes+' Me gusta · ':''}{g.comments?g.comments+' comentarios':''}</span></span><span className="rounded-full bg-[#C0392B] px-2 py-1 text-xs font-bold text-white">{g.likes+g.comments}</span></Link>)}</section>}{primero&&<section aria-label="Videos ministeriales nuevos" className="mb-5 border-y border-slate-200 py-4 text-slate-900">
    <Link href={`/estudios/mensajes/${primero.id}`} className="flex min-h-12 items-start gap-3">
      <span className="relative mt-1 text-[#C0392B]"><Miniatura id={primero.thumbnail}/><span aria-label={`${pendientes.length} videos nuevos`} className="absolute -right-2 -top-2 min-w-4 rounded-full bg-[#C0392B] px-1 text-center text-[10px] font-bold text-white">{pendientes.length}</span></span>
      <span className="min-w-0 flex-1"><span className="block text-xs font-bold uppercase tracking-wide text-[#C0392B]">Nuevo video ministerial</span><span className="mt-1 block break-words text-sm font-semibold">{primero.titulo}</span><span className="mt-1 block text-xs text-slate-500">Abrir video</span></span>
    </Link>
    {pendientes.length > 1 ? <details className="mt-2 text-sm"><summary className="cursor-pointer py-2 font-semibold text-slate-600">Otros videos nuevos ({pendientes.length - 1})</summary><div className="divide-y divide-slate-200">{pendientes.slice(1).map((v) => <Link key={v.id} href={`/estudios/mensajes/${v.id}`} className="flex min-h-11 items-center gap-3 break-words py-3 text-sm text-slate-700"><Miniatura id={v.thumbnail}/>{v.titulo}</Link>)}</div></details> : null}
  </section>}</>
}
