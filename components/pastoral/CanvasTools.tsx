'use client'
import {useEffect,useRef,type ReactNode,type PointerEvent} from 'react'
import type {LucideIcon} from 'lucide-react'
import {planImageLayout,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'

export function spring(panel:HTMLElement,trigger:Element|null){
 if(!trigger||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=trigger.getBoundingClientRect(),b=panel.getBoundingClientRect()
 const origin=(a.x+a.width/2-b.x)+'px '+(a.y+a.height/2-b.y)+'px'
 panel.animate([{transformOrigin:origin,transform:'scale(.06)',opacity:0},{transformOrigin:origin,transform:'scale(1.025)',opacity:1,offset:.72},{transformOrigin:origin,transform:'scale(1)'}],{duration:320,easing:'ease-out'})
}
export function Menu({label,icon:Icon,children}:{label:string;icon:LucideIcon;children:ReactNode}){
 return <details name="day-tools" onToggle={e=>{
   const el=e.currentTarget
   if(el.open)spring(el.lastElementChild as HTMLElement,el.firstElementChild)
 }} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();e.currentTarget.open=false}}}>
  <summary aria-label={label} title={label} onMouseDown={e=>e.preventDefault()} className="grid h-10 cursor-pointer list-none place-items-center rounded-lg hover:bg-slate-100 [&::-webkit-details-marker]:hidden"><Icon size={18}/></summary>
  <div className="absolute inset-x-0 top-full z-30 flex max-h-[45dvh] flex-wrap items-center gap-3 overflow-y-auto rounded-b-2xl bg-white p-3 text-sm text-slate-900 shadow-lg" onClick={e=>{if((e.target as Element).closest('button'))e.currentTarget.closest('details')?.removeAttribute('open')}}>{children}</div>
 </details>
}
export function layout(b:PlanContentBlock){
 const width=b.width??(b.imageSize==='small'?40:b.imageSize==='medium'?70:100)
 return {width,left:b.left??(b.align==='left'?0:b.align==='right'?100-width:(100-width)/2)}
}
const clamp=(x:number,max:number)=>Math.max(0,Math.min(max,x))
type Point={x:number;y:number}
const distance=([a,b]:Point[])=>Math.hypot(a.x-b.x,a.y-b.y)
export function MoveImage({block,index,children,place,locked=false,selected=false,tools}:{block:PlanContentBlock;index:number;children:ReactNode;locked?:boolean;selected?:boolean;tools?:ReactNode;place:(index:number,left:number,width:number)=>void}){
 const points=useRef(new Map<number,Point>())
 const frame=useRef(0)
 const dragged=useRef(false)
 const current=layout(block)
 const maxWidth=Math.max(20,100-current.left)
 const gesture=useRef<{start:Point;timer:number;id:number;drag:boolean;resize:boolean;distance:number;width:number;left:number;top:number;dy:number}|null>(null)
 useEffect(()=>()=>{window.cancelAnimationFrame(frame.current);clearTimeout(gesture.current?.timer)},[])
 function finish(e:PointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current,el=e.currentTarget,root=el.closest<HTMLElement>('[data-plan-canvas]')
  if(!points.current.has(e.pointerId))return
  points.current.clear();gesture.current=null
  window.cancelAnimationFrame(frame.current);frame.current=0
  if(!g)return
  clearTimeout(g.timer)
  el.style.transform='';el.style.willChange=''
  const parent=el.parentElement
  if(parent)parent.style.zIndex=''
  if(g.drag||g.resize||g.distance)dragged.current=true
  if(!root||cancel||(!g.drag&&!g.resize&&!g.distance))return
  const y=g.top+g.dy
  const candidates=Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-plan-layer]:not([hidden])'))
   .map(el=>({el,i:Number(el.dataset.planLayer)})).filter(x=>x.i!==index)
  const prev=candidates.filter(({el})=>el.getBoundingClientRect().top+el.clientHeight/2<y).at(-1)
  const first=candidates[0]
  const dest=g.distance||g.resize?index:prev?prev.i+(prev.i<index?1:0):first?first.i-(first.i>index?1:0):index
  const width=Math.round(g.width)
  const left=Math.round(clamp(g.left,100-width))
  if(dest!==index||left!==current.left||width!==current.width)place(dest,left,width)
 }
 return <div data-plan-image-footprint data-plan-image-selected={selected||undefined} style={{...planImageLayout(block),WebkitTouchCallout:'none'}} className={(locked?"touch-pan-y ":"touch-none ")+"relative w-full select-none bg-transparent "+(selected?"ring-1 ring-inset ring-indigo-400":"")}
 onClick={e=>{if(dragged.current){dragged.current=false;e.stopPropagation()}}} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{
  const target=e.target as Element
  const resize=!!target.closest('[data-plan-image-resize]')
  if(locked||e.button!==0||points.current.size>=2||(target.closest('[data-plan-object-tools]')&&!resize)||gesture.current?.resize)return
  const el=e.currentTarget
  el.setPointerCapture(e.pointerId)
  const start={x:e.clientX,y:e.clientY}
  points.current.set(e.pointerId,start)
  if(points.current.size===1){
   dragged.current=false
   const timer=resize?0:window.setTimeout(()=>{if(gesture.current?.id===e.pointerId){gesture.current.drag=true;el.style.willChange='transform';if(el.parentElement)el.parentElement.style.zIndex='5'}},300)
   gesture.current={...layout(block),start,timer,id:e.pointerId,drag:false,resize,distance:0,dy:0,top:el.getBoundingClientRect().top+el.clientHeight/2}
   if(resize){el.style.willChange='transform';if(el.parentElement)el.parentElement.style.zIndex='5'}
  }else if(gesture.current&&points.current.size===2){
   clearTimeout(gesture.current.timer)
   gesture.current.distance=Math.max(1,distance([...points.current.values()]))
   gesture.current.dy=0
   el.style.willChange='transform'
   if(el.parentElement)el.parentElement.style.zIndex='5'
  }
 }} onPointerMove={e=>{
  const g=gesture.current,el=e.currentTarget
  if(!g||!points.current.has(e.pointerId))return
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const {width,left}=layout(block)
  if(g.resize){
    const delta=(e.clientX-g.start.x)*100/(el.parentElement?.clientWidth||1)
    g.width=Math.max(20,clamp(width+delta,maxWidth));g.dy=0
  }else if(g.distance&&points.current.size===2){
    g.width=Math.max(20,clamp(width*distance([...points.current.values()])/g.distance,100))
    g.left=clamp(left+(width-g.width)/2,100-g.width)
  }else if(g.drag){
    const dx=(e.clientX-g.start.x)*100/(el.parentElement?.clientWidth||1)
    g.left=clamp(left+dx,100-width);g.dy=e.clientY-g.start.y
  }else{
    if(Math.hypot(e.clientX-g.start.x,e.clientY-g.start.y)>12)clearTimeout(g.timer)
    return
  }
  if(!frame.current)frame.current=requestAnimationFrame(()=>{
   frame.current=0
   el.style.transformOrigin='left center'
   el.style.transform='translate3d('+(g.left-left)*100/width+'%,'+g.dy+'px,0) scale('+g.width/width+')'
  })
 }} onLostPointerCapture={e=>finish(e,true)} onPointerCancel={e=>finish(e,true)} onPointerUp={e=>finish(e)}>
  <div className="pointer-events-none [&_*]:pointer-events-none [&_svg]:block [&_svg]:w-full [&_img]:block [&_img]:w-full [&_img]:max-h-none">{children}</div>
  {selected&&tools}
  {selected&&!locked&&<div data-plan-image-resize data-plan-object-tools role="slider" tabIndex={0} aria-label="Ancho de imagen" aria-valuemin={20} aria-valuemax={maxWidth} aria-valuenow={current.width} aria-valuetext={current.width+'%'} className="absolute bottom-0 right-0 z-10 flex size-9 touch-none cursor-ew-resize items-end justify-end rounded-md p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700" onClick={e=>e.stopPropagation()} onKeyDown={e=>{
   let width=current.width
   if(e.key==='ArrowRight'||e.key==='ArrowUp')width+=e.shiftKey?5:1
   else if(e.key==='ArrowLeft'||e.key==='ArrowDown')width-=e.shiftKey?5:1
   else if(e.key==='Home')width=20
   else if(e.key==='End')width=maxWidth
   else return
   e.preventDefault();e.stopPropagation()
   width=Math.max(20,clamp(width,maxWidth))
   if(width!==current.width)place(index,current.left,width)
  }}><span aria-hidden="true" className="size-3 rounded-full border-2 border-white bg-indigo-700 shadow-sm"/></div>}
 </div>
}
