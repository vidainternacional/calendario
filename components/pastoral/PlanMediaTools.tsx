'use client'
import {useRef,useState,type ReactNode} from 'react'
import {spring} from './CanvasTools'
import {ImagePlus,FileText,Images,X,Upload} from 'lucide-react'
import {planFigures} from '@/lib/biblia/plan-figures'
import PlanIllustration from '@/components/biblia/PlanIllustration'

export function PlanMediaTools({art,pdf}:{art:ReactNode;pdf?:ReactNode}){
 const [panel,set]=useState('')
 return <div>
  <div className="flex items-center gap-4 border-y border-slate-100 py-2">
   {([['Arte',ImagePlus],['PDF',FileText]] as const).map(([label,Icon])=>
    <button key={label} type="button" aria-expanded={panel===label} onClick={()=>set(panel===label?'':label)} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 aria-expanded:text-rose-800">
     <span className="grid size-10 place-items-center rounded-full bg-slate-100"><Icon className="size-5"/></span>{label==='Arte'?'Identidad visual':'Libro PDF'}
    </button>)}
  </div>
  <div hidden={panel!=='Arte'} className="py-2">{art}</div>
  <div hidden={panel!=='PDF'} className="py-2">{pdf??<p className="text-sm text-slate-600">Guarda el plan como borrador para adjuntar el PDF autorizado.</p>}</div>
 </div>
}

export function ArtLibrary({onChoose,label='Biblioteca',upload,docked:embedded=false,inline=false,onChooseBackground,uploadBackground}:{onChoose:(index:number,svg:SVGSVGElement)=>void;label?:string;upload?:(file:File)=>void;docked?:boolean;inline?:boolean;onChooseBackground?:(index:number)=>void;uploadBackground?:(file:File)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const dock=useRef<HTMLDivElement>(null)
 const docked=embedded||inline
 const [selected,select]=useState<number|null>(null)
 const [file,setFile]=useState<File>()
 const [search,setSearch]=useState('')
 const [visible,setVisible]=useState(false)
 const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const filtered=planFigures.map(({alt},index)=>({alt,index})).filter(f=>normalize(f.alt).includes(normalize(search.trim())))
 const close=()=>{if(inline){select(null);setFile(undefined)}else if(docked)setVisible(false);else dialog.current?.close()}
 const pick=(background=false)=>{
  close()
  if(file){(background?uploadBackground:upload)?.(file);return}
  if(selected===null)return
  if(background){onChooseBackground?.(selected);return}
  const svg=(docked?dock.current:dialog.current)?.querySelector<SVGSVGElement>('[data-art="'+selected+'"] svg')
  if(svg)onChoose(selected,svg)
 }
 const contents=<>   <div className="flex items-center justify-between"><h3 className="font-semibold">Biblioteca · {planFigures.length} ilustraciones</h3>{!inline&&<button type="button" className="grid size-10 place-items-center" aria-label="Cerrar imágenes" onClick={close}><X className="size-5"/></button>}</div>
   {upload&&<label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-indigo-700"><Upload className="size-4"/>Desde mi dispositivo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e=>{const file=e.target.files?.[0];if(file){setFile(file);select(null)}e.target.value=''}}/></label>}
   <input type="search" value={search} onChange={e=>{select(null);setSearch(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}} aria-label="Buscar ilustraciones" placeholder="Buscar ilustraciones" className="my-2 h-11 w-full rounded-xl bg-slate-100 px-3 text-base text-slate-900"/>
   <div className={"grid grid-cols-3 gap-2 sm:grid-cols-4"+(docked?'':' max-h-[min(50dvh,calc(90dvh-16rem))] overflow-y-auto overscroll-contain')}>
   {(visible||inline)&&filtered.map(({index,alt})=>{
    const active=selected===index
    const tile=<button key={index} type="button" aria-pressed={active} data-art={index} className="rounded-xl p-1 text-xs text-slate-800 hover:bg-amber-50 aria-pressed:bg-amber-100 aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-amber-700" onClick={()=>{setFile(undefined);select(current=>inline&&current===index?null:index)}}><PlanIllustration title={alt} index={index} className="w-full text-[#866038]"/>{alt}</button>
    if(!inline)return tile
    return <div key={index} className="grid min-w-0 content-start gap-1">
      {tile}
      {active&&<button type="button" aria-label={'Insertar '+alt} className="min-h-11 w-full rounded-full bg-rose-800 px-1 text-xs font-semibold text-white" onClick={()=>pick()}>Insertar</button>}
      {active&&onChooseBackground&&<button type="button" aria-label={'Usar '+alt+' como fondo'} className="min-h-11 w-full rounded-full border border-indigo-200 px-1 text-xs font-semibold text-indigo-700" onClick={()=>pick(true)}>Usar como fondo</button>}
    </div>
   })}
   {!filtered.length&&<p className="col-span-full py-6 text-center text-sm">Sin coincidencias.</p>}
   </div>
   {(!inline||file)&&<div className="flex flex-wrap items-center justify-between gap-2 pt-2">
    <span className="truncate text-xs">{file?.name??(selected===null?'Selecciona una imagen':planFigures[selected].alt)}</span>
    <div className="flex flex-wrap gap-2">
     <button type="button" disabled={!file&&selected===null} className="min-h-11 rounded-full bg-rose-800 px-5 font-semibold text-[#fff] disabled:opacity-40" onClick={()=>pick()}>Insertar</button>
     {onChooseBackground&&<button type="button" disabled={!file&&selected===null||!!file&&!uploadBackground} className="min-h-11 rounded-full border border-indigo-200 px-4 font-semibold text-indigo-700 disabled:opacity-40" onClick={()=>pick(true)}>Usar como fondo</button>}
    </div>
   </div>}
 </>
 if(inline)return <div ref={dock} aria-label={label} className="w-full min-w-0">{contents}</div>
 return <>
  <button type="button" onMouseDown={e=>e.preventDefault()} aria-expanded={visible} aria-label={label} title={label} onClick={e=>{
   if(docked&&visible){close();return}
   select(null);setFile(undefined);setSearch('');setVisible(true)
   if(!docked)dialog.current?.showModal()
   const trigger=e.currentTarget
   requestAnimationFrame(()=>{const el=docked?dock.current:dialog.current;if(el)spring(el,trigger)})
  }} className="inline-flex min-h-10 items-center justify-center gap-1 text-xs font-semibold text-slate-800">
   <Images className="size-[18px]"/>{(docked||!upload)&&label}
  </button>
  {docked?<div ref={dock} hidden={!visible} aria-label="Biblioteca de imágenes" className="w-full min-w-0 border-t border-slate-100 p-2">{contents}</div>:
  <dialog ref={dialog} aria-label="Biblioteca de imágenes" onClose={()=>setVisible(false)} className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl bg-white p-4 text-slate-900 shadow-2xl backdrop:bg-slate-950/40">{contents}</dialog>}
 </>
}
