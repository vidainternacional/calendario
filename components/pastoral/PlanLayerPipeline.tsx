'use client'
import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {BookOpen,Check,GripVertical,Heading,Image as ImageIcon,Layers,Pencil,Type,Unlink2} from 'lucide-react'
import {MAX_PLAN_LAYER_LABEL,PLAN_LAYER_COLORS,planInlineCitationLayers,type PlanLayerColor,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'

type Props={
 items:readonly PlanContentBlock[]
 active:number|null
 busy:boolean
 revision:string
 page:number
 onMove:(from:number,to:number)=>void
 onFuse:(indices:number[])=>void
 onUnfuse:(index:number)=>void
 onDecorate:(index:number,details:Pick<PlanContentBlock,'layerLabel'|'layerColor'>)=>void
 children:(controls:{dragHandle:(i:number)=>ReactNode;fuseToggle:(i:number)=>ReactNode;decorateToggle:(i:number)=>ReactNode;decoratePanel:(i:number)=>ReactNode})=>ReactNode
}
type Drag={pointer:number;from:number;to:number;x:number;y:number;offsetX:number;offsetY:number;width:number;startX:number;startY:number;ready:boolean;timer:number;type:string;marked?:HTMLElement}
const layerStyle={text:{Icon:Type,label:'Texto'},heading:{Icon:Heading,label:'Subtítulo'},image:{Icon:ImageIcon,label:'Ilustración'},citation:{Icon:BookOpen,label:'Pasaje bíblico'}}
const rowSelector='li[data-plan-layer-row]'
function verticalScroller(element:HTMLElement):HTMLElement|null{
 for(let el=element.parentElement;el;el=el.parentElement){
  if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight)return el
 }
 return null
}

export default function PlanLayerPipeline({items,active,busy,revision,page,onMove,onFuse,onUnfuse,onDecorate,children}:Props){
 const root=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),frame=useRef(0),ghost=useRef<HTMLDivElement>(null)
 const [dragging,setDragging]=useState<number|null>(null),[selection,setSelection]=useState<number[]|null>(null)
 const [draft,setEditing]=useState<{index:number;revision:string;page:number;label:string;color:PlanLayerColor|''}|null>(null)
 const editing=draft?.revision===revision&&draft.page===page?draft:null
 const [announcement,setAnnouncement]=useState('')
 const enabled=(index:number)=>Boolean(items[index]&&!items[index].layerLocked)
 const selected=selection?.filter(enabled)??[]
 const group=active===null?undefined:items[active]?.layerGroup
 const canSeparate=!!group&&active!==null&&enabled(active)&&!busy

 function markTarget(y:number){
  const d=drag.current,area=root.current
  if(!d?.ready||!area)return
  const scrollBounds=verticalScroller(area)?.getBoundingClientRect()
  if(scrollBounds)y=Math.max(scrollBounds.top+1,Math.min(scrollBounds.bottom-1,y))
  const rows=[...area.querySelectorAll<HTMLElement>(rowSelector)]
  const hovered=rows.find(row=>{const r=row.getBoundingClientRect();return y>=r.top&&y<=r.bottom})
  const nearest=hovered??rows.reduce<HTMLElement|undefined>((best,row)=>{
   const center=(el:HTMLElement)=>{const r=el.getBoundingClientRect();return r.top+r.height/2}
   return !best||Math.abs(y-center(row))<Math.abs(y-center(best))?row:best
  },undefined)
  const index=Number(nearest?.dataset.planLayerRow)
  d.to=Number.isInteger(index)&&enabled(index)?index:d.from
  const next=nearest&&d.to!==d.from?nearest:undefined
  if(d.marked!==next&&d.marked)delete d.marked.dataset.planLayerDrop
  if(next)next.dataset.planLayerDrop=d.to>d.from?'after':'before'
  d.marked=next
 }
 function positionGhost(d:Drag){
  const el=ghost.current
  if(!el)return
  const width=Math.max(0,Math.min(d.width,window.innerWidth-8))
  const x=Math.max(4,Math.min(d.x-d.offsetX,window.innerWidth-width-4))
  const y=Math.max(4,Math.min(d.y-d.offsetY,window.innerHeight-el.offsetHeight-4))
  el.style.width=width+'px'
  el.style.transform=`translate3d(${x}px,${y}px,0)`
  el.style.visibility='visible'
 }
 function loop(){
  frame.current=0
  const d=drag.current,area=root.current
  if(!d?.ready||!area)return
  const scroller=verticalScroller(area)
  if(scroller){
   const rect=scroller.getBoundingClientRect(),edge=Math.min(32,rect.height/3)
   if(d.y>rect.bottom-edge)scroller.scrollTop+=Math.min(12,Math.ceil((d.y-rect.bottom+edge)/2))
   else if(d.y<rect.top+edge)scroller.scrollTop-=Math.min(12,Math.ceil((rect.top+edge-d.y)/2))
  }
  positionGhost(d)
  markTarget(d.y)
  frame.current=requestAnimationFrame(loop)
 }
 function finish(event:PointerEvent<HTMLButtonElement>,commit:boolean){
  const d=drag.current
  if(!d||d.pointer!==event.pointerId)return
  clearTimeout(d.timer)
  if(commit&&d.ready)markTarget(event.clientY)
  drag.current=null;setDragging(null)
  cancelAnimationFrame(frame.current);frame.current=0
  root.current?.querySelectorAll<HTMLElement>(rowSelector).forEach(row=>delete row.dataset.planLayerDrop)
  if(commit&&d.ready&&!busy&&d.from!==d.to&&enabled(d.from)&&enabled(d.to)){
   setEditing(null);onMove(d.from,d.to);setSelection(null);setAnnouncement(`Capa ${d.from+1} movida a la posición ${d.to+1}.`)
  }
 }
 useEffect(()=>()=>{cancelAnimationFrame(frame.current);clearTimeout(drag.current?.timer)},[])

 const dragHandle=(i:number)=><button type="button" disabled={busy||!enabled(i)} aria-label={`Arrastrar capa ${i+1}`} aria-pressed={dragging===i} data-plan-layer-drag="" title="Mantén pulsado y arrastra. También puedes usar las flechas."
 className="grid min-h-10 w-10 shrink-0 touch-none select-none place-items-center rounded-lg text-slate-600 enabled:cursor-grab aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700 disabled:opacity-30"
 style={{WebkitTouchCallout:'none'}}
 onContextMenu={e=>e.preventDefault()}
 onDragStart={e=>e.preventDefault()}
 onPointerDown={e=>{
  if((e.pointerType==='mouse'&&e.button!==0)||drag.current||busy||!enabled(i))return
  e.preventDefault();e.stopPropagation()
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{return}
  const card=e.currentTarget.parentElement?.getBoundingClientRect()??e.currentTarget.getBoundingClientRect()
  const gesture:Drag={pointer:e.pointerId,from:i,to:i,x:e.clientX,y:e.clientY,offsetX:e.clientX-card.left,offsetY:e.clientY-card.top,width:card.width,startX:e.clientX,startY:e.clientY,ready:false,timer:0,type:e.pointerType}
  drag.current=gesture
  if(e.pointerType!=='mouse')gesture.timer=window.setTimeout(()=>{
   if(drag.current!==gesture)return
   gesture.ready=true;setDragging(i);frame.current=requestAnimationFrame(loop)
  },230)
 }}
 onPointerMove={e=>{
  const d=drag.current
  if(!d||d.pointer!==e.pointerId)return
  d.x=e.clientX;d.y=e.clientY
  if(!d.ready){
   const travel=Math.hypot(e.clientX-d.startX,e.clientY-d.startY)
   if(d.type==='mouse'&&travel>=4){d.ready=true;setDragging(d.from);frame.current=requestAnimationFrame(loop)}
   else if(d.type!=='mouse'&&travel>14){finish(e,false);return}
  }
  if(d.ready){positionGhost(d);markTarget(e.clientY)}
 }}
 onKeyDown={e=>{
  if((e.key!=='ArrowUp'&&e.key!=='ArrowDown')||busy||!enabled(i))return
  const target=i+(e.key==='ArrowUp'?-1:1)
  if(!enabled(target))return
  e.preventDefault();e.stopPropagation();setEditing(null);onMove(i,target);setSelection(null)
  setAnnouncement(`Capa ${i+1} movida a la posición ${target+1}.`)
 }}
 onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}>
 <GripVertical size={17} aria-hidden="true"/>
 </button>
 const fuseToggle=(i:number)=>selection!==null?<button type="button" aria-label={`Seleccionar capa ${i+1} para fusionar`} aria-pressed={selected.includes(i)} disabled={busy||!enabled(i)} className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700 disabled:opacity-30" onClick={()=>setSelection(prev=>prev?.includes(i)?prev.filter(x=>x!==i):[...(prev??[]),i])}><Check size={16} aria-hidden="true"/></button>:null

 const decorateToggle=(i:number)=><button type="button" disabled={busy||!enabled(i)} aria-label={`Nombre y color de capa ${i+1}`} aria-expanded={editing?.index===i} className="grid size-8 shrink-0 place-items-center rounded-md text-slate-600 disabled:opacity-30" onClick={()=>setEditing(editing?.index===i?null:{index:i,revision,page,label:items[i].layerLabel??'',color:items[i].layerColor??''})}><Pencil size={15} aria-hidden="true"/></button>
 function saveDecoration(i:number,label:string,color:PlanLayerColor|''){
  if(!busy&&enabled(i))onDecorate(i,{layerLabel:label.replace(/[\u0000-\u001f\u007f]/g,' ').trim()||undefined,layerColor:color||undefined})
  setEditing(null)
 }
 const decoratePanel=(i:number)=>editing?.index===i&&enabled(i)?<div role="group" aria-label="Personalizar capa" className="mt-1 flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900">
   <label className="grid min-w-0 flex-1 gap-1">Nombre<input type="text" maxLength={MAX_PLAN_LAYER_LABEL} value={editing.label} placeholder="Nombre automático" className="min-h-9 min-w-0 rounded border border-slate-300 bg-white px-2 text-slate-900" onChange={e=>setEditing({...editing,label:e.target.value})} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();saveDecoration(i,editing.label,editing.color)}if(e.key==='Escape'){e.stopPropagation();setEditing(null)}}}/></label>
   <label className="grid gap-1">Color<select value={editing.color} className="min-h-9 rounded border border-slate-300 bg-white px-2 text-slate-900" onChange={e=>setEditing({...editing,color:e.target.value as PlanLayerColor|''})}><option value="">Sin color</option>{Object.entries(PLAN_LAYER_COLORS).map(([value,color])=><option key={value} value={value}>{color.label}</option>)}</select></label>
   <div className="flex w-full justify-end gap-2"><button type="button" className="min-h-9 px-2" onClick={()=>saveDecoration(i,'','')} disabled={busy}>Restablecer</button><button type="button" className="min-h-9 px-2" onClick={()=>setEditing(null)}>Cancelar</button><button type="button" className="min-h-9 rounded bg-indigo-700 px-3 text-[#ffffff]" disabled={busy} onClick={()=>saveDecoration(i,editing.label,editing.color)}>Guardar</button></div>
 </div>:null
 const carried=dragging===null?undefined:items[dragging]
 const carriedExcerpt=carried&&(carried.kind==='image'?carried.caption:planInlineCitationLayers(carried).reduceRight((value,citation)=>value.slice(0,citation.from)+citation.label+value.slice(citation.to),carried.value))
 const carriedStyle=carried?layerStyle[carried.kind]:undefined
 return <div ref={root} className="min-w-0 [&_li:has(>div>button[data-plan-layer-drag][aria-pressed=true])>div]:opacity-40 [&_li[data-plan-layer-drop=before]]:border-t-2 [&_li[data-plan-layer-drop=before]]:border-indigo-500 [&_li[data-plan-layer-drop=after]]:border-b-2 [&_li[data-plan-layer-drop=after]]:border-indigo-500">
  <div role="group" aria-label="Fusionar capas" className="flex flex-wrap gap-1 px-1 pb-2 text-xs font-semibold text-slate-700">
   <button type="button" aria-pressed={selection!==null} disabled={busy||items.filter((_,i)=>enabled(i)).length<2} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-2 aria-pressed:bg-indigo-50 disabled:opacity-30" onClick={()=>setSelection(v=>v===null?[]:null)}><Layers size={16} aria-hidden="true"/>{selection===null?'Seleccionar para fusionar':'Cancelar selección'}</button>
   {selection!==null&&<button type="button" disabled={busy||selected.length<2} className="min-h-10 rounded-lg bg-indigo-700 px-3 text-[#ffffff] disabled:opacity-40" onClick={()=>{onFuse(selected);setSelection(null)}}>Fusionar {selected.length} capas</button>}
   {canSeparate&&<button type="button" className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-2" onClick={()=>{if(active!==null)onUnfuse(active)}}><Unlink2 size={16} aria-hidden="true"/>Separar capa</button>}
  </div>
  <p className="sr-only" role="status">{announcement}</p>
  {children({dragHandle,fuseToggle,decorateToggle,decoratePanel})}
  {carried&&carriedStyle&&dragging!==null&&createPortal(
   <div aria-hidden="true" data-plan-layer-ghost="" ref={el=>{ghost.current=el;if(el&&drag.current)positionGhost(drag.current)}} className="pointer-events-none fixed top-0 left-0 z-[2147483647] flex min-h-12 select-none items-center gap-2 rounded-xl border border-indigo-400 bg-white px-3 text-xs text-slate-900 shadow-xl" style={{visibility:'hidden',borderLeftWidth:carried.layerColor?4:undefined,borderLeftColor:carried.layerColor?PLAN_LAYER_COLORS[carried.layerColor].hex:undefined}}>
    <GripVertical size={17} className="shrink-0 text-indigo-700"/>
    <carriedStyle.Icon size={17} className="shrink-0 text-indigo-700"/>
    <strong className="max-w-[55%] shrink-0 truncate">{dragging+1}. {carried.layerLabel??carriedStyle.label}</strong>
    {carried.layerGroup&&<Layers size={13} className="shrink-0 text-indigo-700"/>}
    <span className="truncate text-slate-600">{carriedExcerpt?.trim().slice(0,96)||'Sin contenido'}</span>
   </div>,document.body
  )}
 </div>
}
