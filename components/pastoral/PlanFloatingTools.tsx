'use client'

import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {X} from 'lucide-react'

export default function PlanFloatingTools({anchor,id,title,close,children}:{anchor:HTMLElement|null;id?:string;title:string;close:()=>void;children:ReactNode}){
 const card=useRef<HTMLElement>(null)
 const content=useRef<HTMLDivElement>(null)
 const closeRef=useRef(close)
 closeRef.current=close
 const workspace=anchor?.closest<HTMLElement>('[data-plan-day-workspace]')
 useLayoutEffect(()=>{
  const panel=card.current,body=content.current
  if(!panel||!body||!anchor)return
  const view=window.visualViewport,space=8
  let frame=0
  const position=()=>{
   frame=0
   const b=anchor.getBoundingClientRect(),shell=workspace?.getBoundingClientRect()
   const left=Math.max(view?.offsetLeft??0,shell?.left??0)+space
   const right=Math.min((view?.offsetLeft??0)+(view?.width??window.innerWidth),shell?.right??window.innerWidth)-space
   const top=Math.max(view?.offsetTop??0,shell?.top??0)+space
   const bottom=Math.min((view?.offsetTop??0)+(view?.height??window.innerHeight),shell?.bottom??window.innerHeight)-space
   const width=Math.min(440,Math.max(0,right-left))
   panel.style.width=width+'px'
   const below=Math.max(0,bottom-Math.max(top,b.bottom+space)),above=Math.max(0,Math.min(bottom,b.top-space)-top)
   // El contenido permanece accesible aunque cambie la altura al salir el teclado.
   const wanted=Math.min(420,body.scrollHeight+48)
   const preferBelow=below>=wanted||below>=above
   const room=preferBelow?below:above
   const float=room>=108
   const height=Math.min(wanted,float?room:Math.max(0,bottom-top))
   const maxTop=Math.max(top,bottom-height)
   const y=float?(preferBelow?Math.max(top,b.bottom+space):Math.min(bottom,b.top-space)-height):maxTop
   const x=Math.min(Math.max(left,b.left+(b.width-width)/2),Math.max(left,right-width))
   Object.assign(panel.style,{left:x+'px',top:Math.min(maxTop,Math.max(top,y))+'px',width:width+'px',maxHeight:height+'px',visibility:'visible',
    transformOrigin:(Math.max(0,Math.min(width,b.left+b.width/2-x)))+'px '+(preferBelow?'top':'bottom')})
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(position)}
  position()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:160,easing:'ease-out'})
  const watch=new ResizeObserver(schedule);watch.observe(anchor);watch.observe(body);if(workspace)watch.observe(workspace)
  view?.addEventListener('resize',schedule);view?.addEventListener('scroll',schedule)
  window.addEventListener('resize',schedule);document.addEventListener('scroll',schedule,true)
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!panel.contains(e.target)&&!anchor.contains(e.target))closeRef.current()}
  const escape=(e:KeyboardEvent)=>{
   if(e.key!=='Escape'||!panel.isConnected)return
   e.preventDefault();e.stopImmediatePropagation()
   if(panel.contains(document.activeElement))anchor.focus({preventScroll:true})
   closeRef.current()
  }
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape,true)
  return ()=>{
   cancelAnimationFrame(frame);watch.disconnect()
   view?.removeEventListener('resize',schedule);view?.removeEventListener('scroll',schedule)
   window.removeEventListener('resize',schedule);document.removeEventListener('scroll',schedule,true)
   document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape,true)
  }
 },[anchor,workspace])
 if(!anchor||typeof document==='undefined')return null
 return createPortal(<section ref={card} id={id} role="dialog" aria-label={title} data-plan-floating-tools className="fixed z-[1050] flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl" style={{visibility:'hidden'}}>
  <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3">
   <h3 className="truncate text-sm font-bold">{title}</h3>
   <button type="button" aria-label={'Cerrar '+title} title="Cerrar" onMouseDown={e=>e.preventDefault()} onClick={close} className="grid size-10 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><X size={18}/></button>
  </div>
  <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain"><div ref={content} className="min-w-0 p-2">{children}</div></div>
 </section>,workspace??document.body)
}
