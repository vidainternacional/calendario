'use client'

import {useEffect,useRef,type PointerEvent} from 'react'
import {Move} from 'lucide-react'
import {planFreeTextPlacement} from '@/lib/biblia/plan-content-blocks'

type Position = ReturnType<typeof planFreeTextPlacement>
type Gesture = {
 id:number; startX:number; startY:number; x:number; y:number; top:number; left:number;
 width:number; originalTop:number; root:HTMLElement; box:HTMLElement; source:HTMLElement;
 scroll:HTMLElement|null; ghost?:HTMLElement; marker?:HTMLElement; position?:Position
}

export default function PlanFreeTextHandle({index,place,select}:{index:number;place:(position:Position)=>void;select:()=>void}){
 const gesture=useRef<Gesture|null>(null)
 const frame=useRef(0)
 const cleanup=()=>{
  window.cancelAnimationFrame(frame.current);frame.current=0
  const g=gesture.current
  g?.ghost?.remove();g?.marker?.remove()
  g?.box.removeAttribute('data-moving-text')
  gesture.current=null
  return g
 }
 useEffect(()=>()=>{cleanup()},[])

 function render(track=true){
  const g=gesture.current
  if(!g?.ghost||!g.marker)return
  const boundary=g.scroll?.getBoundingClientRect()
  if(track&&boundary&&g.scroll){
   const depth=42
   const speed=g.y<boundary.top+depth?-Math.min(16,(boundary.top+depth-g.y)/3):g.y>boundary.bottom-depth?Math.min(16,(g.y-boundary.bottom+depth)/3):0
   if(speed)g.scroll.scrollTop+=speed
  }
  const rootRect=g.root.getBoundingClientRect(),css=getComputedStyle(g.root)
  const padLeft=parseFloat(css.paddingLeft)||0,padRight=parseFloat(css.paddingRight)||0
  const width=Math.max(1,g.root.clientWidth-padLeft-padRight)
  const docTop=rootRect.top+g.root.clientTop+(parseFloat(css.paddingTop)||0)
  const top=g.top+(g.y-g.startY)-docTop
  const nodes=[...g.root.querySelectorAll<HTMLElement>(':scope > [data-plan-layer]:not([hidden])')]
  const rows=nodes.filter(el=>el!==g.box).map(el=>{
   const rect=el.getBoundingClientRect()
   return {index:Number(el.dataset.planLayer),top:rect.top-docTop,bottom:rect.bottom-docTop}
  })
  const boxRect=g.box.getBoundingClientRect()
  const horizontal=g.left+(Math.abs(g.x-g.startX)<8?0:(g.x-g.startX)*100/width)
  const currentTop=boxRect.top-docTop
  const position=planFreeTextPlacement({index,top,originalTop:currentTop,height:boxRect.height,originalGap:Math.max(0,g.originalTop),left:horizontal,width:g.width,rows})
  g.position=position
  Object.assign(g.ghost.style,{left:padLeft+width*position.left/100+'px',top:Math.max(0,top)+(parseFloat(css.paddingTop)||0)+'px',width:width*position.width/100+'px'})
  Object.assign(g.marker.style,{left:padLeft+'px',width:width+'px',top:position.marker+(parseFloat(css.paddingTop)||0)+'px'})
  if(track)frame.current=requestAnimationFrame(()=>render())
 }

 return <button type="button" aria-label="Mover párrafo" title="Arrastra el párrafo dentro de la hoja" data-plan-move-text
 className="absolute -top-5 left-0 z-10 grid size-11 touch-none select-none place-items-center rounded-full text-indigo-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-indigo-500"
 style={{WebkitTouchCallout:'none'}} onContextMenu={e=>e.preventDefault()}
 onPointerDown={(e:PointerEvent<HTMLButtonElement>)=>{
  if(e.button!==0||gesture.current)return
  const root=e.currentTarget.closest<HTMLElement>('[data-plan-canvas]')
  const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]')
  const source=box?.querySelector<HTMLElement>('[data-plan-note]')
  if(!root||!box||!source)return
  const css=getComputedStyle(root),rect=root.getBoundingClientRect(),bounds=box.getBoundingClientRect()
  const padLeft=parseFloat(css.paddingLeft)||0,padRight=parseFloat(css.paddingRight)||0
  const width=Math.max(1,root.clientWidth-padLeft-padRight)
  e.preventDefault();e.stopPropagation()
  e.currentTarget.setPointerCapture(e.pointerId)
  gesture.current={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,top:bounds.top,left:(bounds.left-rect.left-root.clientLeft-padLeft)*100/width,width:Math.min(100,Math.round(bounds.width*100/width)),originalTop:parseFloat(getComputedStyle(box).marginTop)||0,root,box,source,scroll:root.closest<HTMLElement>('[data-plan-day-scroll]')}
 }}
 onPointerMove={e=>{
  const g=gesture.current
  if(!g||g.id!==e.pointerId)return
  g.x=e.clientX;g.y=e.clientY
  if(g.ghost||Math.hypot(g.x-g.startX,g.y-g.startY)<7)return
  e.preventDefault()
  const ghost=g.source.cloneNode(true) as HTMLElement
  ghost.removeAttribute('data-plan-note');ghost.contentEditable='false';ghost.inert=true;ghost.setAttribute('aria-hidden','true');ghost.dataset.planMovingParagraph='true'
  Object.assign(ghost.style,{position:'absolute',zIndex:'12',pointerEvents:'none',margin:'0',background:'transparent',outline:'none',boxShadow:'none',opacity:'.84',color:getComputedStyle(g.source).color})
  const marker=document.createElement('div')
  marker.className='pointer-events-none absolute z-10 border-t-2 border-dashed border-indigo-500'
  marker.setAttribute('aria-hidden','true')
  g.ghost=ghost;g.marker=marker;g.box.dataset.movingText='true';g.root.append(marker,ghost)
  window.getSelection()?.removeAllRanges()
  render()
 }}
 onPointerUp={e=>{
  const active=gesture.current
  if(!active||active.id!==e.pointerId)return
  if(active.ghost){active.x=e.clientX;active.y=e.clientY;render(false)}
  const g=cleanup()
  e.stopPropagation()
  if(g?.position)place(g.position)
 }}
 onLostPointerCapture={()=>{cleanup()}} onPointerCancel={()=>{cleanup()}} onClick={e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)select()}}>
  <Move size={17} aria-hidden="true"/>
 </button>
}
