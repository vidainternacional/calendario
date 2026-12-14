'use client'
import { useEffect,useRef,useState } from 'react'
import { MARKS_CHANGED,markerHex,markerPreferences,readHighlights,restyleHighlights,type MarkerPreferences } from '@/lib/biblia/highlights'
import { leerNotasBiblicasLocales,guardarNotasBiblicasLocales,reemplazarNotasBiblicasLocalesDesdeServidor,type NotaBiblicaLocal } from '@/lib/biblia/notes-local'
import { obtenerNotasBiblicasRemotasMezcladas } from '@/lib/biblia/notes-remote'

export default function BibleMarkerRestyle({userId,pen,controlClass}:{userId?:string;pen:MarkerPreferences;controlClass:string}){
  const [notes,setNotes]=useState<NotaBiblicaLocal[]>([]),[scope,setScope]=useState('color'),[source,setSource]=useState('#10b981'),[busy,setBusy]=useState(false),[status,setStatus]=useState('')
  const owner=useRef(userId)
  useEffect(()=>{owner.current=userId;const refresh=()=>{try{setNotes(userId?leerNotasBiblicasLocales(userId):[])}catch{setNotes([])}};void Promise.resolve().then(refresh);window.addEventListener(MARKS_CHANGED,refresh);return()=>{owner.current=undefined;window.removeEventListener(MARKS_CHANGED,refresh)}},[userId])
  const colors=[...new Set(notes.flatMap(readHighlights).map(mark=>markerHex(mark.pen??markerPreferences({color:mark.settings.color}))))]
  const count=notes.flatMap(readHighlights).filter(mark=>scope==='all'||markerHex(mark.pen??markerPreferences({color:mark.settings.color}))===source).length
  const apply=async()=>{
    if(!userId||busy)return
    setBusy(true);setStatus('')
    try{
      const local=leerNotasBiblicasLocales(userId),snapshot=JSON.stringify(local)
      const remote=await obtenerNotasBiblicasRemotasMezcladas(userId,local)
      if(owner.current!==userId)return
      if(remote.error)throw Error('No se pudieron consultar tus marcas. Intenta de nuevo al tener conexión.')
      if(JSON.stringify(leerNotasBiblicasLocales(userId))!==snapshot)throw Error('Tus marcas cambiaron durante la consulta. Revisa y vuelve a aplicar.')
      const base=remote.actualizadas?remote.notas:local
      const result=restyleHighlights(base,pen,scope==='all'?null:source)
      if(!result.count){setStatus('No hay marcas que coincidan con el color elegido.');return}
      if(remote.actualizadas)reemplazarNotasBiblicasLocalesDesdeServidor(base,userId)
      if(!guardarNotasBiblicasLocales(result.notes,userId))throw Error('No se pudo guardar el cambio de estilo.')
      setNotes(result.notes);window.dispatchEvent(new Event(MARKS_CHANGED));setStatus(`Estilo aplicado a ${result.count} marca${result.count===1?'':'s'}.`)
    }catch(error){if(owner.current===userId)setStatus(error instanceof Error?error.message:'No se pudo aplicar el estilo.')}
    finally{if(owner.current===userId)setBusy(false)}
  }
  return <details className="border-t border-current/15 pt-2"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Cambiar marcas existentes</summary><div className="space-y-3 py-2">
    <p className="text-xs opacity-75">El estilo de arriba se aplicará solo al grupo que elijas. Las demás marcas conservan su estilo.</p>
    <label className="block">Aplicar a<select aria-label="Marcas que cambiarán" className={`mt-1 h-11 w-full rounded-xl border px-3 ${controlClass}`} value={scope} onChange={event=>{setScope(event.target.value);setStatus('')}}><option value="color">Solo las de un color</option><option value="all">Todas mis marcas</option></select></label>
    {scope==='color'&&<><label className="flex min-h-11 items-center justify-between gap-3">Color que quieres reemplazar<input aria-label="Color anterior de las marcas" type="color" value={source} onChange={event=>{setSource(event.target.value);setStatus('')}} className="h-11 w-14 cursor-pointer rounded-lg bg-transparent"/></label>{colors.length>0&&<div className="flex flex-wrap gap-2" aria-label="Colores guardados">{colors.map(color=><button type="button" key={color} aria-label={`Reemplazar color ${color}`} aria-pressed={source===color} title={color} onClick={()=>{setSource(color);setStatus('')}} className={`h-11 w-11 rounded-full border ${source===color?'ring-2 ring-current ring-offset-2':'border-current/30'}`} style={{backgroundColor:color}}/>)}</div>}</>}
    <p className="text-xs">{count} marca{count===1?'':'s'} guardada{count===1?'':'s'} coincide{count===1?'':'n'}.</p>
    <button type="button" disabled={!userId||busy} onClick={()=>void apply()} className="min-h-11 rounded-xl bg-violet-600 px-4 font-semibold text-white disabled:opacity-40">{busy?'Aplicando…':'Aplicar estilo a estas marcas'}</button>
    {status&&<p role="status" className="text-sm">{status}</p>}
  </div></details>
}
