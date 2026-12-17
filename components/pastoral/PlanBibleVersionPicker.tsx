'use client'
import {useEffect,useState} from 'react'
import {BIBLE_SOURCE_API} from '@/lib/biblia/plan-bible-source'
type Version={id:string;name:string;language:string}
const defaultVersion={id:'spa_r09',name:'Reina-Valera 1909',language:'spa'}
export default function PlanBibleVersionPicker({value,onChange}:{value:string;onChange:(id:string)=>void}){
 const [versions,setVersions]=useState<Version[]>([defaultVersion])
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading')
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  setStatus('loading')
  fetch(BIBLE_SOURCE_API+'/available_translations.json',{signal:controller.signal}).then(async response=>{
   if(!response.ok)throw Error('catalog')
   const data=await response.json()
   if(!Array.isArray(data.translations))throw Error('catalog')
   const list:Version[]=data.translations.filter((item:Version)=>item?.id&&item?.name&&['spa','es','eng','en'].includes(item.language))
   if(!controller.signal.aborted){setVersions([defaultVersion,...list.filter(item=>item.id!==defaultVersion.id)]);setStatus('ready')}
  }).catch(()=>{if(!controller.signal.aborted)setStatus('error')})
  return()=>controller.abort()
 },[retry])
 return <div className="space-y-2"><label className="block text-sm font-bold text-slate-800">Versión bíblica recomendada
 <select value={value} onChange={e=>onChange(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900">
 {!versions.some(item=>item.id===value)&&<option value={value}>{value} · Versión guardada</option>}
 {versions.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
 </select></label><p className="text-xs leading-5 text-slate-500">Será la versión inicial del plan. Cada lector podrá cambiarla sin alterar el contenido ni su progreso.</p>
 {status==='loading'&&<p className="text-xs text-slate-500">Cargando versiones disponibles…</p>}
 {status==='error'&&<button type="button" onClick={()=>setRetry(n=>n+1)} className="min-h-10 text-xs font-bold text-[#C0392B]">Reintentar catálogo de versiones</button>}
 </div>
}
