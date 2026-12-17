'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Heart, MessageCircle, Send, Trash2, Link2, LockKeyhole } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type Mensaje = {id:string; texto:string; creado:string; autor_id:string; padre:string|null; perfil:{nombre_completo:string;avatar_url?:string}|null; reacciones:{autor_id:string}[]}
const columnas='id,texto,creado,autor_id,padre,perfil:profiles(nombre_completo,avatar_url),reacciones:vida_muro_reacciones(autor_id)'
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
 const [aviso,setAviso]=useState('')
 const [ocupado,setOcupado]=useState(false)
 const [abierto,setAbierto]=useState('')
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
     if(turno===version.current){setItems([]);setSinAcceso(true)}
     return
    }
    const consulta=()=>db.from('vida_muro').select(columnas).eq('ministerio_id',equipo)
    const {data,error:fallo}=await consulta().is('padre',null).order('creado',{ascending:false}).limit(limite+1)
    if(fallo)throw fallo
    const posts:Mensaje[]=data.slice(0,limite)
    const destino=location.hash.slice(6)
    if(location.hash.startsWith('#muro-') && /^[0-9a-f-]{36}$/i.test(destino) && !posts.some(m=>m.id===destino)){
      const {data:extra}=await consulta().eq('id',destino).is('padre',null).maybeSingle()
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
    setAviso(a=>a==='No se pudo actualizar el muro.'?'':a)
    if(!enfocado.current&&location.hash.startsWith('#muro-')){
     const id=location.hash.slice(6)
     if(posts.some(m=>m.id===id)){
      enfocado.current=true;setAbierto(id)
      requestAnimationFrame(()=>document.getElementById('muro-'+id)?.scrollIntoView({block:'center'}))
     }
    }
   }catch{
    if(turno===version.current){setListo(false);setItems([]);setAviso('No se pudo actualizar el muro.')}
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
   document.addEventListener('visibilitychange',refrescar)
   return ()=>{version.current++;observador.disconnect();clearInterval(timer);document.removeEventListener('visibilitychange',refrescar)}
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
 function escribir(padre:string|null){
  const etiqueta=padre?'Escribe un comentario':'Comparte algo con tu equipo'
  return <form className="flex items-end gap-2" onSubmit={e=>{
    e.preventDefault()
    const form=e.currentTarget
    const texto=String(new FormData(form).get('texto')||'').trim()
    if(!texto)return
    void ejecutar(()=>db.from('vida_muro').insert({ministerio_id:equipo,texto,padre}),()=>{form.reset();if(padre)setAbierto(padre)})
  }}>
   <textarea required name="texto" aria-label={etiqueta} placeholder={etiqueta} rows={padre?1:2} readOnly={ocupado} maxLength={2500} className="min-h-11 min-w-0 flex-1 resize-y rounded-2xl bg-slate-100 px-4 py-3 text-base text-slate-900 outline-none focus:ring-2 focus:ring-indigo-400"/>
   <button disabled={ocupado} aria-label={padre?'Comentar':'Publicar en el muro'} className="grid size-11 shrink-0 place-items-center rounded-full bg-indigo-600 text-white disabled:opacity-50"><Send size={18}/></button>
  </form>
 }
 function mensaje(m:Mensaje): import("react").ReactElement {
  const propio=m.autor_id===usuario
  const gusta=m.reacciones.some(r=>r.autor_id===usuario)
  const comentarios=items.filter(x=>x.padre===m.id)
  return <article key={m.id} id={'muro-'+m.id} className={m.padre?'rounded-2xl bg-slate-50 p-3':'scroll-mt-28 rounded-3xl bg-white p-4 shadow-sm'}>
   <Autor item={m}/>
   <p className="my-3 whitespace-pre-wrap break-words text-[15px] leading-6 text-slate-800">{m.texto}</p>
   <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 text-xs font-semibold text-slate-600">
    <button disabled={ocupado} aria-pressed={gusta} aria-label={gusta?'Quitar Me gusta':'Me gusta'} className="flex min-h-11 items-center gap-1.5 px-2 aria-pressed:text-rose-600" onClick={()=>void ejecutar(()=>gusta?db.from('vida_muro_reacciones').delete().eq('mensaje_id',m.id).eq('autor_id',usuario):db.from('vida_muro_reacciones').insert({mensaje_id:m.id}))}><Heart size={17} fill={gusta?'currentColor':'none'}/>{m.reacciones.length||'Me gusta'}</button>
    {!m.padre&&<>
     <button className="flex min-h-11 items-center gap-1.5 px-2" aria-expanded={abierto===m.id} onClick={()=>setAbierto(abierto===m.id?'':m.id)}><MessageCircle size={17}/>{comentarios.length?comentarios.length+' '+(comentarios.length===1?'comentario':'comentarios'):'Comentar'}</button>
     <button className="grid size-11 place-items-center" aria-label="Copiar enlace privado del equipo" onClick={async()=>{
      try{await navigator.clipboard.writeText(location.origin+'/ministerios/'+equipo+'#muro-'+m.id);setAviso('Enlace copiado. Solo abre para miembros del equipo.')}catch{setAviso('No se pudo copiar el enlace.')}
     }}><Link2 size={17}/></button>
    </>}
    {(propio||lider)&&<button disabled={ocupado} aria-label={m.padre?'Eliminar comentario':'Eliminar publicación'} className="ml-auto grid size-11 place-items-center text-slate-500" onClick={()=>{
     if(confirm(m.padre?'¿Eliminar este comentario?':'¿Eliminar esta publicación y sus comentarios?'))void ejecutar(()=>db.from('vida_muro').delete().eq('ministerio_id',equipo).eq('id',m.id))
    }}><Trash2 size={16}/></button>}
   </div>
   {!m.padre&&abierto===m.id&&<div className="space-y-2 border-t border-slate-100 pt-3">{comentarios.map(mensaje)}{escribir(m.id)}</div>}
  </article>
 }
 return <section ref={seccion} aria-label="Muro del ministerio" className="space-y-3">
  <div className="flex items-center justify-between px-1"><h2 className="text-lg font-bold text-slate-900">Muro del equipo</h2><span className="flex items-center gap-1 text-xs text-slate-500"><LockKeyhole size={13}/>Solo miembros</span></div>
  {sinAcceso?<p>Este muro es privado.</p>:<>
   {listo&&<div className="rounded-3xl bg-white p-3">{escribir(null)}</div>}
   {aviso&&<p role="status" className="px-2 text-sm text-indigo-800">{aviso}</p>}
   {!listo&&!aviso&&<p className="text-sm text-slate-500">Cargando conversaciones…</p>}
   {listo&&!items.length&&!aviso&&<p className="px-2 text-sm text-slate-500">Inicia la primera conversación del equipo.</p>}
   {items.filter(m=>!m.padre).map(mensaje)}
   {mas&&<button className="min-h-11 w-full text-sm font-bold text-indigo-700" onClick={()=>setLimite(x=>x+12)}>Ver publicaciones anteriores</button>}
  </>}
 </section>
}
