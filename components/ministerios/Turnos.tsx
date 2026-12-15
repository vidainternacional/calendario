'use client'
import {ejemplosEquipo} from '@/lib/ministerios/ejemplos'
import {useEffect,useState,useTransition} from 'react'
import {guardarTurno,type equipoDeTurnos,type Turno} from '@/app/actions/turnos'

type Equipo=NonNullable<Awaited<ReturnType<typeof equipoDeTurnos>>>
const local=(date:string)=>new Date(new Date(date).valueOf()-21600000).toISOString().slice(0,16)
const field='min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900'
export default function Turnos({id,equipo,items,disponible}:{id:string;equipo:Equipo;items:Turno[];disponible:boolean}){
 const [draft,set]=useState<Turno|null>(null)
 const [person,select]=useState('')
 const [query,search]=useState('')
 const [status,report]=useState('')
 const [busy,start]=useTransition()
 const [today]=useState(()=>local(new Date().toISOString()).slice(0,10))
 useEffect(()=>{
  const selected=document.getElementById(location.hash.slice(1))
  if(selected instanceof HTMLDetailsElement){
   selected.open=true
   selected.scrollIntoView({block:'center'})
  }
 },[])
 const people=equipo.personas.filter(p=>p.nombre.toLowerCase().includes(query.toLowerCase()))
 const current=equipo.personas.find(p=>p.id===person)
 const roles=[...equipo.roles].sort((a,b)=>Number(current?.preferidas.includes(b.id)??false)-Number(current?.preferidas.includes(a.id)??false))
 const display=(a:Turno['asignaciones'][number])=>(equipo.roles.find(r=>r.id===a.funcion)?.nombre??'Función inactiva')+' · '+(equipo.personas.find(p=>p.id===a.persona)?.nombre??'Integrante inactivo')
 function edit(t?:Turno){
  report('');search('');select('')
  set(t?{...t,inicio:local(t.inicio)}:{id:'',titulo:ejemplosEquipo(equipo.nombre).actividad,inicio:today+'T09:00',asignaciones:[]})
  window.scrollTo({top:0})
 }
 return <section className="space-y-3">
 {!disponible&&<p role="status" className="text-sm text-amber-800">El calendario privado no está disponible. Los cambios no se guardarán.</p>}
 {equipo.lider&&!draft&&<button className="min-h-12 w-full rounded-xl bg-indigo-700 font-semibold text-white" onClick={()=>edit()}>+ Programar equipo</button>}
 {draft&&<form onSubmit={e=>{
  e.preventDefault()
  start(async()=>{
   try{
    const error=await guardarTurno(id,{...draft,inicio:draft.inicio+':00-06:00'})
    if(error){report(error);return}
    set(null);report('Turno guardado en el calendario del equipo.')
   }catch{report('No se pudo guardar. Vuelve a intentarlo.')}
  })
 }}>
 <fieldset disabled={busy} className="space-y-3 text-sm font-medium">
 <label className="block">Actividad<input className={field} required maxLength={90} value={draft.titulo} onChange={e=>set({...draft,titulo:e.target.value})}/></label>
 <label className="block">Fecha y hora<input className={field} required type="datetime-local" value={draft.inicio} onChange={e=>set({...draft,inicio:e.target.value})}/></label>
 <h3 className="pt-2 font-bold">¿Quién va a servir?</h3>
 <input className={field} placeholder="Buscar en el equipo" aria-label="Buscar integrante" value={query} onChange={e=>search(e.target.value)}/>
 <div className="flex snap-x gap-2 overflow-x-auto overscroll-x-contain px-1 py-2" aria-label="Integrantes">
 {people.map(p=>{
  const count=draft.asignaciones.filter(a=>a.persona===p.id).length
  return <button key={p.id} type="button" aria-pressed={person===p.id} onClick={()=>select(p.id)} className="group w-20 shrink-0 snap-start text-center text-xs">
   <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-indigo-100 text-base font-bold text-indigo-900 ring-indigo-600 ring-offset-2 group-aria-pressed:ring-2">
    {p.foto?<img alt="" className="size-14 rounded-full object-cover" src={p.foto}/>:p.nombre.split(' ').slice(0,2).map(n=>n[0]).join('')}
    {count>0&&<span className="absolute -bottom-1 right-0 rounded-full bg-teal-700 px-1.5 text-xs text-teal-50">{count}</span>}
   </span>
   <span className="mt-2 block break-words font-semibold">{p.nombre}</span>
  </button>
 })}
 {!people.length&&<p className="text-slate-600">No hay coincidencias.</p>}
 </div>
 {current&&<div className="space-y-2">
  <h3 className="font-semibold">Funciones de {current.nombre}</h3>
  {current.preferidas.length>0&&<p className="text-xs text-slate-600">Primero se muestran las funciones marcadas como disponibles.</p>}
  {!roles.length&&<p>Agrega una función en «Administrar funciones y disponibilidad».</p>}
  <div className="flex flex-wrap gap-2">{roles.map(r=>{
   const marked=draft.asignaciones.some(a=>a.persona===person&&a.funcion===r.id)
   return <button type="button" key={r.id} aria-pressed={marked} onClick={()=>set({...draft,asignaciones:marked?draft.asignaciones.filter(a=>a.persona!==person||a.funcion!==r.id):[...draft.asignaciones,{persona:person,funcion:r.id}]})}
    className="min-h-11 rounded-xl border border-slate-300 px-3 text-slate-800 aria-pressed:border-indigo-700 aria-pressed:bg-indigo-700 aria-pressed:text-indigo-50">
    {marked?'✓ ':current.preferidas.includes(r.id)?'★ ':''}{r.nombre}
   </button>
  })}</div>
 </div>}
 <h3 className="font-bold">Equipo del día · {new Set(draft.asignaciones.map(a=>a.persona)).size}</h3>
 {draft.asignaciones.map((a,i)=><button type="button" key={i} className="flex min-h-11 w-full items-center justify-between gap-2 border-b border-slate-200 text-left text-slate-900" onClick={()=>set({...draft,asignaciones:draft.asignaciones.filter((_,j)=>i!==j)})}>{display(a)}<span className="text-xs text-rose-700">Quitar</span></button>)}
 <div className="flex gap-4"><button type="button" onClick={()=>set(null)}>Cancelar</button><button disabled={!disponible||!draft.asignaciones.length} className="min-h-11 flex-1 rounded-xl bg-indigo-700 text-indigo-50 disabled:opacity-40">{busy?'Guardando…':'Guardar turno'}</button></div>
 </fieldset>
 </form>}
 <p role="status" className="text-sm">{status}</p>
 {['Próximos turnos','Anteriores'].map((label,i)=>{
  const rows=items.filter(t=>(local(t.inicio).slice(0,10)<today)===Boolean(i))
  if(!i)rows.reverse()
  return <div key={label}><h2 className="mb-2 font-semibold">{label}</h2>
   {!rows.length&&<p className="text-sm text-slate-500">Sin turnos.</p>}
   {rows.map(t=><details id={'turno-'+t.id} className="border-t border-slate-200 py-2" key={t.id}><summary className="cursor-pointer py-2 text-sm font-semibold">{new Date(t.inicio).toLocaleString('es-SV',{timeZone:'America/El_Salvador',dateStyle:'medium',timeStyle:'short'})} · {t.titulo}</summary>
   {t.asignaciones.map((a,j)=><p key={j} className={a.persona===equipo.usuario?'font-bold text-indigo-700':'text-sm leading-7'}>{display(a)}</p>)}
   {equipo.lider&&!draft&&<div className="flex gap-5 text-sm font-bold text-indigo-700"><button className="min-h-11" onClick={()=>edit(t)}>Editar</button><button onClick={()=>edit({...t,id:'',inicio:today+'T'+local(t.inicio).slice(11)+':00-06:00'})}>Repetir equipo</button></div>}
   </details>)}
  </div>
 })}
 </section>
}
