'use client'
import {useEffect,useState,useTransition} from 'react'
import {guardarTurno,type equipoDeTurnos,type Turno} from '@/app/actions/turnos'

type Equipo=NonNullable<Awaited<ReturnType<typeof equipoDeTurnos>>>
const local=(date:string)=>new Date(new Date(date).valueOf()-21600000).toISOString().slice(0,16)
const field='min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900'
export default function Turnos({id,equipo,items,disponible}:{id:string;equipo:Equipo;items:Turno[];disponible:boolean}){
 const [draft,set]=useState<Turno|null>(null)
 const [role,select]=useState(equipo.roles[0]?.id??'')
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
 const people=equipo.personas.filter(p=>p.nombre.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>Number(b.preferidas.includes(role))-Number(a.preferidas.includes(role)))
 const display=(a:Turno['asignaciones'][number])=>(equipo.roles.find(r=>r.id===a.funcion)?.nombre??'Función inactiva')+' · '+(equipo.personas.find(p=>p.id===a.persona)?.nombre??'Integrante inactivo')
 function edit(t?:Turno){
  report('');search('')
  set(t?{...t,inicio:local(t.inicio)}:{id:'',titulo:'Servicio',inicio:today+'T09:00',asignaciones:[]})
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
 <label className="block">Servicio<input className={field} required maxLength={90} value={draft.titulo} onChange={e=>set({...draft,titulo:e.target.value})}/></label>
 <label className="block">Fecha y hora<input className={field} required type="datetime-local" value={draft.inicio} onChange={e=>set({...draft,inicio:e.target.value})}/></label>
 <label className="block">Función<select className={field} value={role} onChange={e=>select(e.target.value)}>{equipo.roles.map(r=><option key={r.id} value={r.id}>{r.nombre}</option>)}</select></label>
 {!role?<p>Agrega una función en «Administrar funciones y disponibilidad».</p>:<>
 <input className={field} placeholder="Buscar en el equipo" aria-label="Buscar integrante" value={query} onChange={e=>search(e.target.value)}/>
 <div className="max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-xl bg-white px-3 text-slate-900">{people.map(p=>{
  const marked=draft.asignaciones.some(a=>a.persona===p.id&&a.funcion===role)
  return <label key={p.id} className="flex min-h-12 items-center gap-3"><input type="checkbox" className="size-5" checked={marked} onChange={()=>set({...draft,asignaciones:marked?draft.asignaciones.filter(a=>a.persona!==p.id||a.funcion!==role):[...draft.asignaciones,{persona:p.id,funcion:role}]})}/>{p.nombre}{p.preferidas.includes(role)&&<span className="ml-auto text-xs text-teal-800">Disponible</span>}</label>
 })}</div></>}
 {draft.asignaciones.map((a,i)=><button type="button" key={i} className="block py-2 text-left text-indigo-800" onClick={()=>set({...draft,asignaciones:draft.asignaciones.filter((_,j)=>i!==j)})}>{display(a)} · Quitar</button>)}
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
