'use server'
import {after} from 'next/server'
import {notifyUser} from '@/lib/webpush'
import {createClient} from '@/lib/supabase/server'
import type {SupabaseClient} from '@supabase/supabase-js'
import {revalidatePath} from 'next/cache'

async function session(){
 const db=await createClient() as unknown as SupabaseClient
 const {data:{user}}=await db.auth.getUser()
 if(!user)throw new Error('Inicia sesión para continuar.')
 return {db,user}
}
export async function interactuarVideo(id:string,kind:'like'|'unlike'|'comment'|'remove',value=''){
 const {db,user}=await session()
 if(!['like','comment','unlike','remove'].includes(kind))return false
 const table=db.from('vida_video_interacciones')
 const texto=value.trim()
 if(kind==='comment'&&(!texto||texto.length>1000))return false
 const result=kind==='like'||kind==='comment'?
   await table.insert({video_id:id,texto:kind==='comment'?texto:null}):
   kind==='unlike'?await table.delete().eq('usuario',user.id).eq('video_id',id).is('texto',null):
   await table.delete().eq('usuario',user.id).eq('video_id',id).eq('id',texto)
 if(result.error)return false
 if(kind==='like'||kind==='comment'){
   const {data:video}=await db.from('vida_devocionales').select('id,autor_id').eq('id',id).eq('publicado',true).maybeSingle()
   if(video?.autor_id&&video.autor_id!==user.id){
     after(async()=>{
       await notifyUser(db,video.autor_id,{
         title:'Devocionales y mensajes',
         body:kind==='like'?'A alguien le gustó tu video.':'Tienes un nuevo comentario en tu video.',
         url:'/estudios/mensajes/'+video.id,
         tag:'video-'+video.id+'-'+kind,renotify:true
       }).catch(()=>console.warn('No se pudo entregar el aviso del video.'))
     })
   }
 }
 revalidatePath('/estudios/mensajes')
 revalidatePath('/estudios/mensajes/'+id)
 return true
}
export async function enviarSeguimiento(id:string,pastoral:boolean,text:string){
 const {db}=await session()
 const texto=text.trim()
 if(!texto||texto.length>2000||typeof pastoral!=='boolean')return false
 const {error}=await db.from('vida_buzon_mensajes').insert({pregunta_id:id,pastoral,texto})
 if(error)return false
 for(const path of ['/preguntas','/pastoral/preguntas','/admin/preguntas'])revalidatePath(path)
 return true
}

export async function bandeja(pastoral:boolean){
 const {db,user}=await session()
 const {data:perfil}=await db.from('profiles').select('rol,es_pastor_general,activo,estado_cuenta').eq('id',user.id).single()
 const autorizado=perfil?.es_pastor_general||['administrador','pastor'].includes(perfil?.rol)
 if(!perfil?.activo||perfil.estado_cuenta!=='activo'||(pastoral&&!autorizado))return []
 let query=db.from('preguntas_congregacion').select('id,profile_id,texto,estado,es_anonima,respuesta,created_at,updated_at,profiles:profile_id(nombre_completo,telefono),vida_buzon_mensajes(texto,pastoral,creado)')
 if(pastoral)query=query.neq('estado','archivada')
 const {data,error}=await query.order('updated_at',{ascending:false})
 if(error)throw new Error('No se pudo abrir la bandeja.')
 const items=await Promise.all(data.map(async pregunta=>{
   if(!pastoral&&pregunta.profile_id!==user.id){
     if(!pregunta.es_anonima)return null
     if(autorizado){
       const owner=await db.rpc('es_propietario_pregunta_congregacion',{p_pregunta_id:pregunta.id})
       if(owner.data!==true)return null
     }
   }
   const safe=pregunta.es_anonima ? { ...pregunta, profiles: null } : pregunta
   const profile=Array.isArray(safe.profiles)?safe.profiles[0]:safe.profiles
   const messages=[{texto:pregunta.texto,pastoral:false,creado:pregunta.created_at}]
   if(pregunta.respuesta)messages.push({texto:pregunta.respuesta,pastoral:true,creado:pregunta.updated_at})
   messages.push(...pregunta.vida_buzon_mensajes.sort((a,b)=>a.creado.localeCompare(b.creado)))
   return {id:String(pregunta.id),estado:String(pregunta.estado),nombre:pastoral?(profile?.nombre_completo||'Pregunta anónima'):(pregunta.es_anonima?'Buzón anónimo':'Equipo pastoral'),telefono:pastoral?profile?.telefono:null,messages}
 }))
 return items.filter(item=>item!==null).sort((a,b)=>b.messages.at(-1)!.creado.localeCompare(a.messages.at(-1)!.creado))
}
