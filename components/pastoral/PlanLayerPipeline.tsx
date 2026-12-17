'use client'
import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from 'react'
import {Check,GripVertical,Layers,Unlink2} from 'lucide-react'
import type {PlanContentBlock} from '@/lib/biblia/plan-content-blocks'

type Props={
 items:readonly PlanContentBlock[]
 active:number|null
 busy:boolean
 onMove:(from:number,to:number)=>void
 onFuse:(indices:number[])=>void
 onUnfuse:(index:number)=>void
 children:(controls:{dragHandle:(i:number)=>ReactNode;fuseToggle:(i:number)=>ReactNode})=>ReactNode
}
type Drag={pointer:number;from:number;to:number;y:number}
const rowSelector='li[data-plan-layer-row]'
function verticalScroller(element:HTMLElement):HTMLElement|null{
 for(let el=element.parentElement;el;el=el.parentElement){
  if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight)return el
 }
 return null
}

export default function PlanLayerPipeline({items,active,busy,onMove,onFuse,onUnfuse,children}:Props){
 const root=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),frame=useRef(0)
 const [dragging,setDragging]=useState<number|null>(null),[selection,setSelection]=useState<number[]|null>(null)
 const [announcement,setAnnouncement]=useState('')
 const enabled=(index:number)=>Boolean(items[index]&&!items[index].layerLocked)
 const selected=selection?.filter(enabled)??[]
 const group=active===null?undefined:items[active]?.layerGroup
 const canSeparate=!!group&&active!==null&&enabled(active)&&!busy

 function markTarget(y:number){
  const d=drag.current,area=root.current
  if(!d||!area)return
  const rows=[...area.querySelectorAll<HTMLElement>(rowSelector)]
  const hovered=rows.find(row=>{const r=row.getBoundingClientRect();return y>=r.top&&y<=r.bottom})
  const nearest=hovered??rows.reduce<HTMLElement|undefined>((best,row)=>{
   const center=(el:HTMLElement)=>{const r=el.getBoundingClientRect();return r.top+r.height/2}
   return !best||Math.abs(y-center(row))<Math.abs(y-center(best))?row:best
  },undefined)
  for(const row of rows)delete row.dataset.planLayerDrop
  const index=Number(nearest?.dataset.planLayerRow)
  d.to=Number.isInteger(index)&&enabled(index)?index:d.from
  if(nearest&&d.to!==d.from)nearest.dataset.planLayerDrop=d.to>d.from?'after':'before'
 }
 function loop(){
  frame.current=0
  const d=drag.current,area=root.current
  if(!d||!area)return
  const scroller=verticalScroller(area)
  if(scroller){
   const rect=scroller.getBoundingClientRect(),edge=Math.min(32,rect.height/3)
   if(d.y>rect.bottom-edge)scroller.scrollTop+=Math.min(12,Math.ceil((d.y-rect.bottom+edge)/2))
   else if(d.y<rect.top+edge)scroller.scrollTop-=Math.min(12,Math.ceil((rect.top+edge-d.y)/2))
  }
  markTarget(d.y)
  frame.current=requestAnimationFrame(loop)
 }
 function finish(event:PointerEvent<HTMLButtonElement>,commit:boolean){
  const d=drag.current
  if(!d||d.pointer!==event.pointerId)return
  if(commit)markTarget(event.clientY)
  drag.current=null;setDragging(null)
  cancelAnimationFrame(frame.current);frame.current=0
  root.current?.querySelectorAll<HTMLElement>(rowSelector).forEach(row=>delete row.dataset.planLayerDrop)
  if(commit&&!busy&&d.from!==d.to&&enabled(d.from)&&enabled(d.to)){
   onMove(d.from,d.to);setSelection(null);setAnnouncement(`Capa ${d.from+1} movida a la posición ${d.to+1}.`)
  }
 }
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[])

 const dragHandle=(i:number)=><button type="button" disabled={busy||!enabled(i)} aria-label={`Arrastrar capa ${i+1}`} aria-pressed={dragging===i} title="Mantén pulsado y arrastra. También puedes usar las flechas."
 className="grid min-h-10 w-10 shrink-0 touch-none select-none place-items-center rounded-lg text-slate-600 enabled:cursor-grab aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700 disabled:opacity-30"
 onPointerDown={e=>{
  if(e.button!==0||drag.current||busy||!enabled(i))return
  e.preventDefault();e.stopPropagation()
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={pointer:e.pointerId,from:i,to:i,y:e.clientY};setDragging(i)
  frame.current=requestAnimationFrame(loop)
 }}
 onPointerMove={e=>{if(drag.current?.pointer===e.pointerId){drag.current.y=e.clientY;markTarget(e.clientY)}}}
 onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}>
 <GripVertical size={17} aria-hidden="true"/>
 </button>
 const fuseToggle=(i:number)=>selection!==null?<button type="button" aria-label={`Seleccionar capa ${i+1} para fusionar`} aria-pressed={selected.includes(i)} disabled={busy||!enabled(i)} className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700 disabled:opacity-30" onClick={()=>setSelection(prev=>prev?.includes(i)?prev.filter(x=>x!==i):[...(prev??[]),i])}><Check size={16} aria-hidden="true"/></button>:null

 return <div ref={root} className="min-w-0 [&_li[data-plan-layer-drop=before]]:border-t-2 [&_li[data-plan-layer-drop=before]]:border-indigo-500 [&_li[data-plan-layer-drop=after]]:border-b-2 [&_li[data-plan-layer-drop=after]]:border-indigo-500">
  <div role="group" aria-label="Fusionar capas" className="flex flex-wrap gap-1 px-1 pb-2 text-xs font-semibold text-slate-700">
   <button type="button" aria-pressed={selection!==null} disabled={busy||items.filter((_,i)=>enabled(i)).length<2} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-2 aria-pressed:bg-indigo-50 disabled:opacity-30" onClick={()=>setSelection(v=>v===null?[]:null)}><Layers size={16} aria-hidden="true"/>{selection===null?'Seleccionar para fusionar':'Cancelar selección'}</button>
   {selection!==null&&<button type="button" disabled={busy||selected.length<2} className="min-h-10 rounded-lg bg-indigo-700 px-3 text-[#ffffff] disabled:opacity-40" onClick={()=>{onFuse(selected);setSelection(null)}}>Fusionar {selected.length} capas</button>}
   {canSeparate&&<button type="button" className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-2" onClick={()=>{if(active!==null)onUnfuse(active)}}><Unlink2 size={16} aria-hidden="true"/>Separar capa</button>}
  </div>
  <p className="sr-only" role="status">{announcement}</p>
  {children({dragHandle,fuseToggle})}
 </div>
}
