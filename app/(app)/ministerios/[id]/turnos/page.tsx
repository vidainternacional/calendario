import {notFound} from 'next/navigation'
import Link from 'next/link'
import type {SupabaseClient} from '@supabase/supabase-js'
import {createClient} from '@/lib/supabase/server'
import {equipoDeTurnos,type Turno} from '@/app/actions/turnos'
import Turnos from '@/components/ministerios/Turnos'

export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const equipo=await equipoDeTurnos(id)
 if(!equipo)notFound()
 const db=await createClient() as unknown as SupabaseClient
 const {data,error}=await db.from('vida_turnos_ministerio').select('id,titulo,inicio,asignaciones').eq('ministerio_id',id).order('inicio',{ascending:false}).limit(500)
 return <main className="mx-auto max-w-xl px-4 pb-32 pt-[calc(env(safe-area-inset-top)+1rem)] text-slate-900">
  <Link className="block py-3 text-sm font-semibold text-indigo-700" href={'/ministerios/'+id}>‹ {equipo.nombre}</Link>
  <h1 className="text-3xl font-semibold tracking-tight">Programación</h1>
  <p className="my-2 text-sm text-slate-600">Solo tu ministerio puede ver estos turnos. Horario de El Salvador.</p>
  {equipo.lider&&<Link className="block py-3 text-sm font-semibold text-indigo-700" href={'/ministerios/'+id+'/programacion/equipo'}>Administrar funciones y disponibilidad ›</Link>}
  <Turnos id={id} equipo={equipo} items={(data??[]) as Turno[]} disponible={!error}/>
 </main>
}
