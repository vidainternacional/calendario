'use server'
import {after} from 'next/server'
import {notifyUser} from '@/lib/webpush'
import {createServiceClient} from '@/lib/supabase/service'
import type {InteraccionAutor} from '@/lib/estudios/novedades-ministeriales'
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
       // Preferencia voluntaria del destinatario; nunca se usa para autorizar acceso.
       // Si no se puede verificar, no enviar un push que el autor pudo haber silenciado.
       try{
       const service=createServiceClient()
       const {data,error}=await service.auth.admin.getUserById(video.autor_id)
       if(error||!data.user)return
       const muted=data.user.user_metadata?.vida_push_reacciones===false
       if((data.user.user_metadata?.['vida_video_push_'+kind]??!muted)===false)return
       await notifyUser(db,video.autor_id,{
         title:'Devocionales y mensajes',
         body:kind==='like'?'A alguien le gustó tu video.':'Tienes un nuevo comentario en tu video.',
         url:'/estudios/mensajes/'+video.id,
         tag:'video-'+video.id+'-'+kind,renotify:true
       }).catch(()=>console.warn('No se pudo entregar el aviso del video.'))
       }catch{console.warn('No se pudo comprobar la preferencia de avisos.')}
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

export async function preferenciaPushReacciones(){
 const {user}=await session()
 const meta=user.user_metadata
 const enabled=meta?.vida_push_reacciones!==false
 return {like:meta?.vida_video_push_like===undefined?enabled:meta.vida_video_push_like===true,
         comment:meta?.vida_video_push_comment===undefined?enabled:meta.vida_video_push_comment===true}
}
export async function guardarPreferenciaPushReacciones(kind:'like'|'comment',enabled:boolean):Promise<boolean>{
 if(typeof enabled!=='boolean'||(kind!=='like'&&kind!=='comment'))return false
 const {db}=await session()
 const {error}=await db.auth.updateUser({data:{['vida_video_push_'+kind]:enabled}})
 return !error
}
// Solo las publicaciones propias y sus interacciones accesibles por la RLS vigente.
// No se devuelve la identidad de quien reaccionó.
export async function listarInteraccionesAutor():Promise<{usuarioId:string|null;items:InteraccionAutor[];error?:boolean}>{
 const client=await createClient()
 const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||!user)return {usuarioId:null,items:[]}
 const db=client as unknown as SupabaseClient
 const items:InteraccionAutor[]=[]
 for(let desde=0;desde<10000;desde+=1000){
  const {data,error}=await db.from('vida_video_interacciones').select('id,video_id,texto,creado,vida_devocionales!inner(titulo,autor_id,publicado)').eq('vida_devocionales.autor_id',user.id).eq('vida_devocionales.publicado',true).neq('usuario',user.id).order('creado',{ascending:false}).order('id').range(desde,desde+999)
  if(error||!data)return {usuarioId:user.id,items:[],error:true}
  for(const row of data){
   const video=Array.isArray(row.vida_devocionales)?row.vida_devocionales[0]:row.vida_devocionales
   if(video&&String(video.autor_id)===user.id)items.push({id:String(row.id),videoId:String(row.video_id),titulo:String(video.titulo),creado:String(row.creado),tipo:row.texto===null?'like':'comment'})
  }
  if(data.length<1000)return {usuarioId:user.id,items}
 }
 return {usuarioId:user.id,items:[],error:true}
}
