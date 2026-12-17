'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Heart, MessageCircle, Send, Trash2, Link2, LockKeyhole } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type Mensaje = {id:string; texto:string; creado:string; autor_id:string; padre:string|null; perfil:{nombre_completo:string;avatar_url?:string}|null; reacciones:{autor_id:string}[]}
const columnas='id,texto,creado,autor_id,padre,perfil:profiles!vida_muro_autor_id_fkey(nombre_completo,avatar_url),reacciones:vida_muro_reacciones!vida_muro_reacciones_mensaje_id_fkey(autor_id)'
const fecha=new Intl.DateTimeFormat('es-SV',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'America/El_Salvador'})

function Autor({item}:{item:Mensaje}){
 const nombre=item.perfil?.nombre_completo||'Integrante'
 return <header className="flex items-center gap-2">
  {item.perfil?.avatar_url?<img className="size-9 rounded-full object-cover" src={item.perfil.avatar_url} alt=""/>:<span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-800">{nombre[0]}</span>}
  <div className="min-w-0"><p className="break-words text-sm font-bold text-slate-900">{nombre}</p><time className="text-xs text-slate-500" dateTime={item.creado}>{fecha.format(new Date(item.creado))}</time></div>
 </header>
}

export default function MuroMinisterio({equipo,usuario,lider}:{equipo:string;usuario:string;lider:boolean}){
 const db=useMemo(()=>createClient() as any,[])
 const [items,setItems]=useState<Mensaje[]>([])
 const [listo,setListo]=useState(false)
 const [sinAcceso,setSinAcceso]=useState(false)
 const [errorLectura,setErrorLectura]=useState(false)
 const [aviso,setAviso]=useState('')
 const [ocupado,setOcupado]=useState(false)
 const [expandidos,setExpandidos]=useState<string[]>([])
 const campos=useRef(new Map<string,HTMLTextAreaElement>())
 const [borradores,setBorradores]=useState<Record<string,string>>({})
 const [perfil,setPerfil]=useState<{nombre_completo:string;avatar_url?:string}|null>(null)
 useEffect(()=>{
  let activo=true
  void (async()=>{
    const {data}=await db.from('profiles').select('nombre_completo,avatar_url').eq('id',usuario).maybeSingle()
    if(activo)setPerfil(data)
  })().catch(()=>{})
  return ()=>{activo=false}
 },[db,usuario])
 function expandir(id:string){setExpandidos(prev=>prev.includes(id)?prev:[...prev,id])}
 const [limite,setLimite]=useState(12)
 const [mas,setMas]=useState(false)
 const version=useRef(0)
 const cargando=useRef(false)
 const enviando=useRef(false)
 const enfocado=useRef(false)
 const cargar=useCallback(async()=>{
   const turno=++version.current
   cargando.current=true
   try {
    const {data:permitido,error}=await db.rpc('vida_equipo_actual',{equipo,liderazgo:false})
    if(error)throw error
    if(permitido!==true){
     if(turno===version.current){setItems([]);setMas(false);setBorradores({});setSinAcceso(true)}
     return
    }
    const consulta=()=>db.from('vida_muro').select(columnas).eq('ministerio_id',equipo)
    const {data,error:fallo}=await consulta().is('padre',null).order('creado',{ascending:false}).order('id',{ascending:false}).limit(limite+1)
    if(fallo)throw fallo
    const posts:Mensaje[]=data.slice(0,limite)
    const destino=location.hash.slice(6)
    if(location.hash.startsWith('#muro-') && /^[0-9a-f-]{36}$/i.test(destino) && !posts.some(m=>m.id===destino)){
      const {data:extra,error:falloEnlace}=await consulta().eq('id',destino).is('padre',null).maybeSingle()
      if(falloEnlace)throw falloEnlace
      if(extra)posts.push(extra)
    }
    let respuestas:Mensaje[]=[]
    if(posts.length){
     const ids=posts.map(m=>m.id)
     for(let inicio=0; ;inicio+=200){
      const lote=await consulta().in('padre',ids).order('creado').order('id').range(inicio,inicio+199)
      if(lote.error)throw lote.error
      respuestas.push(...lote.data)
      if(lote.data.length<200)break
     }
    }
    if(turno!==version.current)return
    setItems([...posts,...respuestas]);setMas(data.length>limite);setListo(true);setSinAcceso(false)
    setErrorLectura(false)
    if(!enfocado.current&&location.hash.startsWith('#muro-')){
     const id=location.hash.slice(6)
     if(posts.some(m=>m.id===id)){
      enfocado.current=true;expandir(id)
      requestAnimationFrame(()=>document.getElementById('muro-'+id)?.scrollIntoView({block:'center'}))
     }
    }
   }catch{
    if(turno===version.current){setListo(false);setItems([]);setMas(false);setErrorLectura(true)}
   }finally{if(turno===version.current)cargando.current=false}
 },[db,equipo,limite])
 const seccion=useRef<HTMLElement>(null)
 useEffect(()=>{
   let visible=true
   const refrescar=()=>{if(visible&&!document.hidden&&!cargando.current&&!enviando.current)void cargar()}
   const observador=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)refrescar()})
   if(seccion.current)observador.observe(seccion.current)
   void cargar()
   const timer=setInterval(refrescar,8000)
   const navegar=()=>{enfocado.current=false;void cargar()}
   window.addEventListener('hashchange',navegar)
   document.addEventListener('visibilitychange',refrescar)
   return ()=>{window.removeEventListener('hashchange',navegar);version.current++;observador.disconnect();clearInterval(timer);document.removeEventListener('visibilitychange',refrescar)}
 },[cargar])
 async function ejecutar(accion:()=>PromiseLike<{error:unknown}>,ok?:()=>void){
   if(enviando.current)return
   enviando.current=true;setOcupado(true);setAviso('')
   try{
    const {error}=await accion()
    if(error)throw error
    ok?.();await cargar()
   }catch{setAviso('No se pudo guardar. Revisa tu conexión y el acceso al equipo.');await cargar()}
   finally{enviando.current=false;setOcupado(false)}
 }
 function enfocar(id:string,nombre?:string){
  expandir(id)
  if(nombre)setBorradores(prev=>prev[id]?.trim()?prev:{...prev,[id]:'@'+nombre+' '})
  const campo=campos.current.get(id)
  campo?.focus()
  campo?.scrollIntoView({block:'center',behavior:'smooth'})
 }
 function avatar(){
  return perfil?.avatar_url?<img className="size-10 shrink-0 rounded-full object-cover" src={perfil.avatar_url} alt=""/>:
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-800">{perfil?.nombre_completo?.[0]||'V'}</span>
 }
 function escribir(padre:string|null){
  const key=padre||'nuevo'
  const contenido=borradores[key]||''
  return <form className={padre?'mt-3 flex items-end gap-2':'space-y-3'} onSubmit={event=>{
   event.preventDefault()
   const texto=contenido.trim()
   if(!texto)return
   void ejecutar(()=>db.from('vida_muro').insert({ministerio_id:equipo,texto,padre}),()=>{
    setBorradores(prev=>({...prev,[key]:''}))
    if(padre)expandir(padre)
   })
  }}>
   <div className="flex min-w-0 flex-1 items-start gap-2.5">
    {!padre&&avatar()}
    <textarea ref={n=>{if(n)campos.current.set(key,n);else campos.current.delete(key)}} value={contenido} onChange={ev=>{const texto=ev.target.value;setBorradores(prev=>({...prev,[key]:texto}))}}
     aria-label={padre?'Escribe un comentario':'Comparte algo con tu equipo'} rows={padre?1:2} maxLength={2500} readOnly={ocupado}
     placeholder={padre?'Escribe un comentario…':'¿Qué querés compartir con el equipo?'}
     className="min-h-11 w-full min-w-0 resize-y rounded-2xl border border-transparent bg-slate-100 px-4 py-2.5 text-base leading-6 text-slate-900 placeholder:text-slate-500 focus:border-indigo-300 focus:bg-white focus:outline-none"/>
   </div>
   {padre?<button type="submit" aria-label="Enviar comentario" disabled={ocupado||!contenido.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-indigo-600 text-white disabled:bg-slate-100 disabled:text-slate-400"><Send size={17}/></button>:
    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
     <span className="flex items-center gap-1.5 text-xs text-slate-500"><LockKeyhole size={14}/>Solo miembros</span>
     <button type="submit" disabled={ocupado||!contenido.trim()} aria-label="Publicar en el muro" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white disabled:opacity-55"><Send size={16}/>Publicar</button>
    </div>}
  </form>
 }
 function reaccion(m:Mensaje){
  const gusta=m.reacciones.some(r=>r.autor_id===usuario)
  return <button type="button" disabled={ocupado} aria-label={gusta?'Quitar Me gusta':'Me gusta'} aria-pressed={gusta}
   className="inline-flex min-h-11 items-center justify-center gap-1.5 font-semibold aria-pressed:text-rose-600"
   onClick={()=>void ejecutar(()=>gusta?db.from('vida_muro_reacciones').delete().eq('mensaje_id',m.id).eq('autor_id',usuario):db.from('vida_muro_reacciones').insert({mensaje_id:m.id}))}>
   <Heart size={m.padre?14:17} fill={gusta?'currentColor':'none'}/>Me gusta{m.reacciones.length>0?' · '+m.reacciones.length:''}
  </button>
 }
 function borrar(m:Mensaje){
  if(m.autor_id!==usuario&&!lider)return null
  return <button disabled={ocupado} aria-label={m.padre?'Eliminar comentario':'Eliminar publicación'} className="grid size-10 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-700" onClick={()=>{
   if(confirm(m.padre?'¿Eliminar este comentario?':'¿Eliminar esta publicación y sus comentarios?'))void ejecutar(()=>db.from('vida_muro').delete().eq('ministerio_id',equipo).eq('id',m.id))
  }}><Trash2 size={15}/></button>
 }
 const hilos=new Map<string,Mensaje[]>()
 for(const m of items)if(m.padre){
  if(!hilos.has(m.padre))hilos.set(m.padre,[])
  hilos.get(m.padre)?.push(m)
 }
 function publicacion(m:Mensaje){
  const comentarios=hilos.get(m.id)||[]
  const todos=expandidos.includes(m.id)
  return <article key={m.id} id={'muro-'+m.id} className="scroll-mt-28 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/[0.035] sm:p-5">
   <div className="flex items-start justify-between gap-2"><Autor item={m}/>{borrar(m)}</div>
   <p className="my-3 whitespace-pre-wrap break-words text-base leading-6 text-slate-900">{m.texto}</p>
   <div className="flex flex-wrap items-center justify-around gap-x-2 border-y border-slate-100 text-xs font-semibold text-slate-600 sm:text-sm">
    {reaccion(m)}
    <button className="inline-flex min-h-11 items-center gap-1.5" onClick={()=>enfocar(m.id)}><MessageCircle size={17}/>Comentar</button>
    <button className="inline-flex min-h-11 items-center gap-1.5" title="Copiar enlace privado" onClick={async()=>{
     try{await navigator.clipboard.writeText(location.origin+'/ministerios/'+equipo+'#muro-'+m.id);setAviso('Enlace copiado. Solo abre para miembros del equipo.')}catch{setAviso('No se pudo copiar el enlace.')}
    }}><Link2 size={16}/>Compartir</button>
   </div>
   {comentarios.length>0&&<div className="mt-3">
    <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
     <span>{comentarios.length} {comentarios.length===1?'comentario':'comentarios'}</span>
     {comentarios.length>2&&!todos&&<button className="min-h-10 text-indigo-700" onClick={()=>expandir(m.id)}>Ver todos los comentarios</button>}
    </div>
    {(todos?comentarios:comentarios.slice(-2)).map(c=><article key={c.id} className="ml-1 border-l-2 border-slate-100 pl-3">
     <div className="rounded-2xl bg-slate-50 px-3 py-2">
      <div className="flex items-start justify-between gap-2"><Autor item={c}/>{borrar(c)}</div>
      <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-5 text-slate-800">{c.texto}</p>
     </div>
     <div className="flex items-center gap-5 pl-2 text-xs font-semibold text-slate-600">{reaccion(c)}<button className="min-h-11" onClick={()=>enfocar(m.id,c.perfil?.nombre_completo||'Integrante')}>Responder</button></div>
    </article>)}
   </div>}
   {escribir(m.id)}
  </article>
 }
 return <section ref={seccion} aria-label="Feed del ministerio" className="space-y-4">
  <h2 className="px-1 text-center text-lg font-extrabold tracking-tight text-slate-900">Feed del ministerio</h2>
  {sinAcceso?<p>Este muro es privado.</p>:<>
   <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/[0.035]">{escribir(null)}</div>
   {aviso&&<p role="status" className="px-2 text-sm text-indigo-800">{aviso}</p>}
   {errorLectura&&<div role="alert" className="flex items-center justify-between gap-2 px-1 text-sm text-slate-800">
    No se pudo actualizar el muro.
    <button type="button" disabled={ocupado} className="min-h-11 px-2 font-semibold text-indigo-700" onClick={()=>{if(!cargando.current){setErrorLectura(false);void cargar()}}}>Reintentar</button>
   </div>}
   {!listo&&!errorLectura&&<p className="text-sm text-slate-500">Cargando conversaciones…</p>}
   {listo&&!items.length&&<div className="px-4 py-6 text-center">
    <MessageCircle className="mx-auto mb-2 size-7 text-indigo-500" aria-hidden="true"/>
    <p className="font-semibold text-slate-900">Todavía no hay publicaciones</p>
    <button type="button" className="min-h-11 text-sm font-semibold text-indigo-700" onClick={()=>campos.current.get('nuevo')?.focus()}>Iniciá la primera conversación</button>
   </div>}
   {items.filter(m=>!m.padre).map(publicacion)}
   {mas&&<button className="min-h-11 w-full text-sm font-bold text-indigo-700" onClick={()=>setLimite(x=>x+12)}>Ver publicaciones anteriores</button>}
  </>}
 </section>
}
