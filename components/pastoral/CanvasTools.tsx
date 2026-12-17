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
export type PlanFreePoint={x:number;y:number}
export function planFreePlaneBox(plane:HTMLElement){
 const rect=plane.getBoundingClientRect()
 const scale=rect.width/(plane.offsetWidth||plane.clientWidth)||1
 return {left:rect.left+plane.clientLeft*scale,top:rect.top+plane.clientTop*scale,width:Math.max(1,plane.clientWidth),scale}
}
export function planFreePointerPosition(box:ReturnType<typeof planFreePlaneBox>,point:Point,offset:Point,objectWidth:number,allowShrink=false):PlanFreePoint{
 const maxX=allowShrink?95:Math.max(0,Math.floor((box.width-objectWidth)*100/box.width+1e-6))
 return {
  x:Math.round(clamp((point.x-offset.x-box.left)*100/(box.width*box.scale),maxX)),
  y:Math.round(clamp((point.y-offset.y-box.top)/box.scale,12000)),
 }
}
type ImageGesture={
 start:Point;offset:Point;timer:number;id:number;drag:boolean;resize:boolean;distance:number;width:number;left:number;
 plane:HTMLElement;objectWidth:number;motion?:PlanFreePoint;previousZ:string
}
export function MoveImage({block,index,children,place,onFreePlace,locked=false,selected=false,tools}:{block:PlanContentBlock;index:number;children:ReactNode;locked?:boolean;selected?:boolean;tools?:ReactNode;place:(index:number,left:number,width:number)=>void;onFreePlace:(position:PlanFreePoint)=>void}){
 const points=useRef(new Map<number,Point>())
 const frame=useRef(0)
 const dragged=useRef(false)
 const current={...layout(block),...(block.freePosition?{left:block.freePosition.x}:{})}
 const maxWidth=Math.max(20,100-current.left)
 const gesture=useRef<ImageGesture|null>(null)
 useEffect(()=>()=>{window.cancelAnimationFrame(frame.current);clearTimeout(gesture.current?.timer)},[])
 function finish(e:PointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current,el=e.currentTarget
  if(!points.current.has(e.pointerId))return
  points.current.clear();gesture.current=null
  window.cancelAnimationFrame(frame.current);frame.current=0
  if(!g)return
  clearTimeout(g.timer)
  el.style.transform='';el.style.willChange=''
  const parent=el.parentElement
  if(parent)parent.style.zIndex=g.previousZ
  if(g.motion||g.resize||g.distance)dragged.current=true
  if(cancel)return
  if(g.motion&&!g.distance&&!g.resize){
   onFreePlace(planFreePointerPosition(planFreePlaneBox(g.plane),{x:e.clientX,y:e.clientY},g.offset,g.objectWidth))
   return
  }
  if(!g.resize&&!g.distance)return
  const width=Math.round(g.width)
  const left=Math.round(clamp(g.left,100-width))
  if(left!==current.left||width!==current.width)place(index,left,width)
 }
 return <div data-plan-image-footprint data-plan-image-selected={selected||undefined} style={{...(block.freePosition?{maxWidth:'100%',marginLeft:0,marginRight:0}:planImageLayout(block)),WebkitTouchCallout:'none'}} className={(locked?"touch-pan-y ":"touch-none ")+"relative w-full select-none bg-transparent "+(selected?"ring-1 ring-inset ring-indigo-400":"")}
 onClick={e=>{if(dragged.current){dragged.current=false;e.stopPropagation()}}} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{
  const target=e.target as Element
  const resize=!!target.closest('[data-plan-image-resize]')
  if(locked||e.button!==0||points.current.size>=2||(target.closest('[data-plan-object-tools]')&&!resize)||gesture.current?.resize)return
  const el=e.currentTarget,plane=el.closest<HTMLElement>('[data-plan-free-plane]')
  if(!plane)return
  el.setPointerCapture(e.pointerId)
  const start={x:e.clientX,y:e.clientY}
  points.current.set(e.pointerId,start)
  if(points.current.size===1){
   dragged.current=false
   const rect=el.getBoundingClientRect(),metrics=planFreePlaneBox(plane)
   const timer=resize?0:window.setTimeout(()=>{if(gesture.current?.id===e.pointerId){gesture.current.drag=true;el.style.willChange='transform';if(el.parentElement)el.parentElement.style.zIndex='15'}},300)
   gesture.current={...current,start,offset:{x:start.x-rect.left,y:start.y-rect.top},timer,id:e.pointerId,drag:false,resize,distance:0,plane,objectWidth:rect.width/metrics.scale,previousZ:el.parentElement?.style.zIndex??''}
   if(resize){el.style.willChange='transform';if(el.parentElement)el.parentElement.style.zIndex='15'}
  }else if(gesture.current&&points.current.size===2){
   clearTimeout(gesture.current.timer)
   gesture.current.distance=Math.max(1,distance([...points.current.values()]))
   gesture.current.motion=undefined
   el.style.willChange='transform'
   if(el.parentElement)el.parentElement.style.zIndex='15'
  }
 }} onPointerMove={e=>{
  const g=gesture.current,el=e.currentTarget
  if(!g||!points.current.has(e.pointerId))return
  const point={x:e.clientX,y:e.clientY}
  points.current.set(e.pointerId,point)
  const {width,left}=current
  const metrics=planFreePlaneBox(g.plane)
  if(g.resize){
    const delta=(e.clientX-g.start.x)*100/(metrics.width*metrics.scale)
    g.width=Math.max(20,clamp(width+delta,maxWidth))
  }else if(g.distance&&points.current.size===2){
    g.width=Math.max(20,clamp(width*distance([...points.current.values()])/g.distance,100))
    g.left=clamp(left+(width-g.width)/2,100-g.width)
  }else if(g.drag){
    if(!g.motion&&Math.hypot(point.x-g.start.x,point.y-g.start.y)<4)return
    g.motion=planFreePointerPosition(metrics,point,g.offset,g.objectWidth)
  }else{
    if(Math.hypot(e.clientX-g.start.x,e.clientY-g.start.y)>12)clearTimeout(g.timer)
    return
  }
  if(!frame.current)frame.current=requestAnimationFrame(()=>{
   frame.current=0
   el.style.transformOrigin='left top'
   if(g.motion&&!g.distance&&!g.resize){
    el.style.transform=''
    const base=el.getBoundingClientRect(),bounds=planFreePlaneBox(g.plane)
    const dx=(bounds.left-base.left)/bounds.scale+bounds.width*g.motion.x/100
    const dy=(bounds.top-base.top)/bounds.scale+g.motion.y
    el.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
   }else el.style.transform='translate3d('+(g.left-left)*100/width+'%,0,0) scale('+g.width/width+')'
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
