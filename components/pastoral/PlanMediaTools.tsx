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

export function ArtLibrary({onChoose,label='Biblioteca',upload}:{onChoose:(index:number,svg:SVGSVGElement)=>void;label?:string;upload?:(file:File)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [selected,select]=useState<number|null>(null)
 const [file,setFile]=useState<File>()
 const [search,setSearch]=useState('')
 const [visible,setVisible]=useState(false)
 const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const filtered=planFigures.map(({alt},index)=>({alt,index})).filter(f=>normalize(f.alt).includes(normalize(search.trim())))
 return <>
  <button type="button" onMouseDown={e=>e.preventDefault()} aria-label={label} title={label} onClick={e=>{select(null);setFile(undefined);setSearch('');setVisible(true);dialog.current?.showModal();const el=e.currentTarget;requestAnimationFrame(()=>{if(dialog.current)spring(dialog.current,el)})}} className="inline-flex min-h-10 items-center justify-center gap-1 text-xs font-semibold text-slate-800">
   <Images className="size-[18px]"/>{!upload&&label}
  </button>
  <dialog ref={dialog} aria-label="Biblioteca de imágenes" onClose={()=>setVisible(false)} className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl bg-white p-4 text-slate-900 shadow-2xl backdrop:bg-slate-950/40">
   <div className="flex items-center justify-between"><h3 className="font-semibold">Biblioteca · {planFigures.length} ilustraciones</h3><button type="button" className="grid size-10 place-items-center" aria-label="Cerrar imágenes" onClick={()=>dialog.current?.close()}><X className="size-5"/></button></div>
   {upload&&<label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-indigo-700"><Upload className="size-4"/>Desde mi dispositivo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e=>{const file=e.target.files?.[0];if(file){setFile(file);select(null)}e.target.value=''}}/></label>}
   <input type="search" value={search} onChange={e=>{select(null);setSearch(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}} aria-label="Buscar ilustraciones" placeholder="Buscar ilustraciones" className="my-2 h-11 w-full rounded-xl bg-slate-100 px-3 text-base text-slate-900"/>
   <div className="grid max-h-[min(50dvh,calc(90dvh-16rem))] grid-cols-3 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-4">
   {visible&&filtered.map(({index,alt})=><button key={index} type="button" aria-pressed={selected===index} data-art={index} className="rounded-xl p-1 text-xs text-slate-800 hover:bg-amber-50 aria-pressed:bg-amber-100 aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-amber-700" onClick={()=>{setFile(undefined);select(index)}}><PlanIllustration title={alt} index={index} className="w-full text-[#866038]"/>{alt}</button>)}
   {!filtered.length&&<p className="col-span-full py-6 text-center text-sm">Sin coincidencias.</p>}
   </div>
   <div className="flex items-center justify-between gap-2 pt-2">
    <span className="truncate text-xs">{file?.name??(selected===null?'Selecciona una imagen':planFigures[selected].alt)}</span>
    <button type="button" disabled={!file&&selected===null} className="min-h-11 rounded-full bg-rose-800 px-5 font-semibold text-[#fff] disabled:opacity-40" onClick={()=>{
      dialog.current?.close()
      if(file&&upload)upload(file)
      else if(selected!==null){
       const svg=dialog.current?.querySelector<SVGSVGElement>('[data-art="'+selected+'"] svg')
       if(!svg)return
       onChoose(selected,svg)
      }
    }}>Insertar</button>
   </div>
  </dialog>
 </>
}
