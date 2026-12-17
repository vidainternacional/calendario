'use client'
import type { ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'

type Ficha = {id:string; mio:boolean; sede?:string; contenido:ReactNode}
export default function DirectorioMinisterios({sedes,fichas,guia}:{
 sedes:{id:string;nombre:string}[]; fichas:Ficha[]; guia:ReactNode
}){
 const query=useSearchParams()
 const opciones=[{id:'mis',nombre:'Mis ministerios'},{id:'todas',nombre:'Todas'},...sedes]
 const filtro=opciones.find(s=>s.id===query.get('sede'))?.id ?? (fichas.some(f=>f.mio)?'mis':'todas')
 const lista=fichas.filter(f=>filtro==='todas'||(filtro==='mis'?f.mio:f.sede===filtro))
 function cambiar(id:string){
   const url=new URL(window.location.href)
   url.searchParams.set('sede',id)
   window.history.replaceState(null,'',url.pathname+url.search+url.hash)
 }
 return <>
   <nav aria-label="Filtrar ministerios por sede" className="mb-5 flex flex-wrap gap-2">
    {opciones.map(s=><button type="button" key={s.id} aria-pressed={s.id===filtro} onClick={()=>cambiar(s.id)}
      className={'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold '+(s.id===filtro?'border-rose-200 bg-rose-50 text-rose-800':'border-slate-200 text-slate-700')}>{s.nombre}</button>)}
   </nav>
   {filtro!=='mis'&&guia}
   {lista.length ? <div className="grid min-w-0 gap-4 sm:grid-cols-2">{lista.map(f=>f.contenido)}</div> :
    <div role="status" className="rounded-2xl bg-white p-5 text-sm text-slate-700">
     <p>{filtro==='mis'?'Todavía no perteneces a ningún ministerio activo.':'No hay ministerios disponibles en esta selección.'}</p>
     {filtro!=='todas'&&<button type="button" className="mt-3 min-h-11 font-bold text-indigo-700" onClick={()=>cambiar('todas')}>Explorar ministerios</button>}
    </div>}
 </>
}
