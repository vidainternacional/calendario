'use client'

import {useEffect,useRef,useState} from 'react'
import {Check,Share2} from 'lucide-react'

export default function PlanShareButton({planId,title}:{planId:string;title:string}){
 const [copied,setCopied]=useState(false)
 const [manualLink,setManualLink]=useState('')
 const field=useRef<HTMLInputElement>(null)
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[])
 useEffect(()=>{if(manualLink){field.current?.focus();field.current?.select()}},[manualLink])

 async function share(){
  const url=new URL('/hoy/planes',window.location.origin)
  url.searchParams.set('plan',planId)
  const href=url.toString()
  if(typeof navigator.share==='function'){
   try{await navigator.share({title,url:href});return}
   catch(error){if(error instanceof Error&&error.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(href)
   setManualLink('')
   setCopied(true)
   if(timer.current)clearTimeout(timer.current)
   timer.current=setTimeout(()=>setCopied(false),2500)
  }catch{setManualLink(href)}
 }
 return <>
   <button type="button" aria-label={'Compartir '+title} onClick={()=>void share()} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600">
     {copied?<Check size={14} aria-hidden="true"/>:<Share2 size={14} aria-hidden="true"/>}{copied?'Copiado':'Compartir'}
   </button>
   <span role="status" className="sr-only">{copied?'Enlace copiado.':''}</span>
   {manualLink&&<label className="block text-xs text-slate-600">Copia este enlace<input ref={field} type="url" readOnly value={manualLink} onFocus={e=>e.currentTarget.select()} className="mt-1 block min-h-10 w-full rounded-md border border-slate-300 bg-white px-1 text-sm text-slate-900"/></label>}
 </>
}
