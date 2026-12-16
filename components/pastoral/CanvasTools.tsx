'use client'
import {useRef,type ReactNode,type PointerEvent} from 'react'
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
const clamp=(x:number,max:number)=>Math.max(0,Math.min(max,Math.round(x)))
type Point={x:number;y:number}
const distance=([a,b]:Point[])=>Math.hypot(a.x-b.x,a.y-b.y)
export function MoveImage({block,index,children,place}:{block:PlanContentBlock;index:number;children:ReactNode;place:(index:number,left:number,width:number)=>void}){
 const points=useRef(new Map<number,Point>())
 const gesture=useRef<{start:Point;timer:number;drag:boolean;distance:number;width:number;left:number;top:number}|null>(null)
 function finish(e:PointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current,el=e.currentTarget,root=el.closest<HTMLElement>('[data-plan-canvas]')
  points.current.clear()
  gesture.current=null
  if(!g)return
  clearTimeout(g.timer)
  el.style.transform='';el.style.boxShadow='';el.style.zIndex=''
  if(!root||cancel||(!g.drag&&!g.distance))return
  const y=g.top+e.clientY-g.start.y
  const dest=g.distance?index:Array.from(root.children).filter((node,j)=>j!==index&&node.getBoundingClientRect().top+node.clientHeight/2<y).length
  place(dest,g.left,g.width)
 }
 return <div style={{...planImageLayout(block),WebkitTouchCallout:'none'}} className="relative w-full touch-none select-none [&_*]:pointer-events-none [&_svg]:w-full [&_img]:w-full [&_img]:max-h-none [&_figure]:max-w-none"
 onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{
  const el=e.currentTarget
  el.setPointerCapture(e.pointerId)
  const start={x:e.clientX,y:e.clientY}
  points.current.set(e.pointerId,start)
  if(points.current.size===1){
   const timer=window.setTimeout(()=>{if(gesture.current){gesture.current.drag=true;el.style.boxShadow='0 8px 24px #142e5026';el.style.zIndex='5'}},300)
   gesture.current={...layout(block),start,timer,drag:false,distance:0,top:el.getBoundingClientRect().top+el.clientHeight/2}
  }else if(gesture.current&&points.current.size===2){
   clearTimeout(gesture.current.timer)
   gesture.current.distance=Math.max(1,distance([...points.current.values()]))
  }
 }} onPointerMove={e=>{
  const g=gesture.current,el=e.currentTarget
  if(!g||!points.current.has(e.pointerId))return
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const {width,left}=layout(block)
  if(g.distance){
    g.width=Math.max(20,clamp(width*distance([...points.current.values()])/g.distance,100))
    g.left=clamp(left+(width-g.width)/2,100-g.width)
  }else if(g.drag){
    const dx=(e.clientX-g.start.x)*100/(el.parentElement?.clientWidth||1)
    g.left=clamp(left+dx,100-width)
  }else return
  el.style.transformOrigin='left center'
  el.style.transform='translate('+(g.left-left)*100/width+'%,'+(g.distance?0:e.clientY-g.start.y)+'px) scale('+g.width/width+')'
 }} onPointerCancel={e=>finish(e,true)} onPointerUp={e=>finish(e)}>{children}</div>
}
