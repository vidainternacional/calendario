'use server'

import {createAdminClient,createClient} from '@/lib/supabase/server'
import {revalidatePath} from 'next/cache'
import type {SupabaseClient} from '@supabase/supabase-js'

export type Asignacion={persona:string;funcion:string}
export type Turno={id:string;inicio:string;titulo:string;asignaciones:Asignacion[]}

export async function equipoDeTurnos(id:string){
 const db=await createClient() as unknown as SupabaseClient
 const {data:{user}}=await db.auth.getUser()
 if(!user)return null
 const [{data:miembro},{data:cuenta},{data:ministerio}]=await Promise.all([
  db.from('ministerio_miembros').select('es_lider').eq('profile_id',user.id).eq('ministerio_id',id).maybeSingle(),
  db.from('profiles').select('activo,estado_cuenta').eq('id',user.id).single(),
  db.from('ministerios').select('nombre,activo').eq('id',id).single(),
 ])
 if(!miembro||!cuenta?.activo||cuenta.estado_cuenta!=='activo'||!ministerio?.activo||ministerio.nombre.trim().toLowerCase()==='alabanza')return null
 const admin=createAdminClient() as unknown as SupabaseClient
 const [{data:miembros},{data:funciones},{data:capacidades}]=await Promise.all([
  admin.from('ministerio_miembros').select('profile_id').eq('ministerio_id',id),
  admin.from('ministerio_capacidades').select('id,nombre').eq('ministerio_id',id).eq('activo',true).order('nombre'),
  admin.from('ministerio_miembro_capacidades').select('profile_id,capacidad_id').eq('ministerio_id',id)
 ])
 if(!miembros||!funciones||!capacidades)throw new Error('No se pudo consultar el equipo.')
 const {data:personas}=await admin.from('profiles').select('id,nombre_completo,avatar_url').in('id',miembros.map(m=>m.profile_id)).eq('activo',true).eq('estado_cuenta','activo').order('nombre_completo')
 if(!personas)throw new Error('No se pudo consultar el equipo.')
 return {lider:miembro.es_lider===true,nombre:String(ministerio.nombre),usuario:user.id,
  roles:funciones.map(f=>({id:String(f.id),nombre:String(f.nombre)})),
  personas:personas.map(p=>({id:String(p.id),foto:miembro.es_lider?p.avatar_url:null,nombre:String(p.nombre_completo||'Integrante'),preferidas:miembro.es_lider?capacidades.filter(c=>c.profile_id===p.id).map(c=>String(c.capacidad_id)):[]}))}
}

export async function guardarTurno(id:string,turno:Turno){
 const equipo=await equipoDeTurnos(id)
 if(!equipo?.lider)return 'Solo el líder puede gestionar turnos.'
 const inicio=new Date(turno.inicio)
 if(!Number.isFinite(inicio.getTime())||!turno.titulo.trim()||turno.titulo.length>90)return 'Revisa el título, la fecha y la hora.'
 if(!Array.isArray(turno.asignaciones)||!turno.asignaciones.length||turno.asignaciones.length>150)return 'Selecciona entre 1 y 150 asignaciones.'
 const asignaciones=turno.asignaciones.map(({persona,funcion})=>({persona,funcion}))
 if(asignaciones.some(a=>!equipo.personas.some(p=>p.id===a.persona)||!equipo.roles.some(r=>r.id===a.funcion))||new Set(asignaciones.map(a=>a.persona+a.funcion)).size!==asignaciones.length)return 'Revisa las funciones y los integrantes activos.'
 const db=await createClient() as unknown as SupabaseClient
 const table=db.from('vida_turnos_ministerio')
 const sinCapacidad=asignaciones.filter(a=>!equipo.personas.find(p=>p.id===a.persona)?.preferidas.includes(a.funcion))
 const repetidas=asignaciones.filter(a=>asignaciones.some(b=>a.persona===b.persona&&a.funcion!==b.funcion))
 if(repetidas.length&&!turno.id)return 'Elige una sola función por persona.'
 if(sinCapacidad.length||repetidas.length){
  // Una capacidad retirada no borra una asignación histórica, pero no permite añadir otra.
  if(!turno.id)return 'Configura primero las capacidades de cada integrante.'
  const {data:previo,error}=await table.select('asignaciones').eq('id',turno.id).eq('ministerio_id',id).maybeSingle()
  const anteriores=Array.isArray(previo?.asignaciones)?previo.asignaciones as Asignacion[]:[]
  if(error||[...sinCapacidad,...repetidas].some(a=>!anteriores.some(b=>b.persona===a.persona&&b.funcion===a.funcion)))return 'Revisa las capacidades disponibles de cada integrante.'
 }
 const row={titulo:turno.titulo.trim(),inicio:inicio.toISOString(),asignaciones}
 const {error,data}=await (turno.id?table.update(row).eq('id',turno.id).eq('ministerio_id',id):table.insert({...row,ministerio_id:id})).select('id').single()
 if(error||!data)return error?.code==='23505'?'Ya hay un turno a esa hora. Abre el turno para editarlo.':'No se pudo guardar el turno.'
 revalidatePath('/ministerios/'+id+'/turnos')
 revalidatePath('/calendario')
 return ''
}
