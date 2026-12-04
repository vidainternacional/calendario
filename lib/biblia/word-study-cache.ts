'use client'
import { cargarPalabrasDelVersiculo } from '@/app/actions/biblia-palabras'
import type { WordStudyResult } from './word-study-candidates'
const cache=new Map<string,{at:number;request:Promise<WordStudyResult>}>()
let active=0
const waiting:Array<()=>void>=[]
async function limited(reference:string,shouldRead?:()=>boolean){
  if(active>=2)await new Promise<void>(resolve=>waiting.push(resolve))
  else active++
  try{if(shouldRead&&!shouldRead())throw new Error('Lectura fuera de vista');return await cargarPalabrasDelVersiculo(reference)}finally{const next=waiting.shift();if(next)next();else active--}
}
/** Solo los versículos visibles; límite de concurrencia y caché editorial breve. */
export function loadStudyWords(reference:string,shouldRead?:()=>boolean){
  const current=cache.get(reference)
  if(current&&Date.now()-current.at<300000)return current.request
  if(cache.size>=64)cache.delete(cache.keys().next().value!)
  const request=limited(reference,shouldRead).then(result=>{if(result.status==='error')cache.delete(reference);return result}).catch(error=>{cache.delete(reference);throw error})
  cache.set(reference,{at:Date.now(),request});return request
}
