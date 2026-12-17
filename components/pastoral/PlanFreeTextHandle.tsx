'use client'

import {useEffect,useLayoutEffect,useRef,type PointerEvent} from 'react'
import {Move,MoveDiagonal} from 'lucide-react'
import {MAX_PLAN_TEXT_HEIGHT} from '@/lib/biblia/plan-content-blocks'
import {planFreePlaneBox,planFreePointerPosition,type PlanFreePoint} from './CanvasTools'

type Gesture = {
 id:number; startX:number; startY:number; x:number; y:number; offset:PlanFreePoint;
 width:number; root:HTMLElement; box:HTMLElement; source:HTMLElement;
 scroll:HTMLElement|null; ghost?:HTMLElement; position?:PlanFreePoint; previewWidth?:number
 live?:{origin:PlanFreePoint;transform:string;zIndex:string;willChange:string}
}

export default function PlanFreeTextHandle({place,select,natural=false,direct=false,label='Mover párrafo'}:{index?:number;direct?:boolean;place:(position:PlanFreePoint)=>void;select:()=>void;natural?:boolean;label?:string}){
 const handle=useRef<HTMLButtonElement>(null)
 const directAnchor=useRef<HTMLSpanElement>(null)
 const latest=useRef({place,natural})
 useLayoutEffect(()=>{latest.current={place,natural}},[place,natural])
 const gesture=useRef<Gesture|null>(null)
 const frame=useRef(0)
 const cleanup=()=>{
  window.cancelAnimationFrame(frame.current);frame.current=0
  const g=gesture.current
  if(g?.live){
   const {transform,zIndex,willChange}=g.live
   Object.assign(g.box.style,{transform,zIndex,willChange})
   g.box.removeAttribute('data-plan-moving-live')
  }
  g?.ghost?.remove()
  g?.box.removeAttribute('data-moving-text')
  gesture.current=null
  return g
 }
 useEffect(()=>()=>{cleanup()},[])
 function positionHandle(){
  const control=handle.current
  const box=control?.closest<HTMLElement>('[data-plan-move-block]')
  const page=box?.closest<HTMLElement>('[data-plan-book-margins]')??box?.closest<HTMLElement>('[data-plan-free-plane]')
  if(!control||!box||!page||gesture.current)return
  const b=box.getBoundingClientRect(),p=page.getBoundingClientRect()
  const size=control.getBoundingClientRect().width||48
  const unit=size/(control.offsetWidth||48)
  const viewport=window.visualViewport
  const visibleLeft=viewport?.offsetLeft??0,visibleTop=viewport?.offsetTop??0
  const left=Math.max(p.left,visibleLeft),right=Math.min(p.right,visibleLeft+(viewport?.width??window.innerWidth))
  const scroll=page.closest<HTMLElement>('[data-plan-day-scroll]')?.getBoundingClientRect()
  const top=Math.max(scroll?.top??visibleTop,visibleTop)
  const bottom=Math.min(scroll?.bottom??Infinity,visibleTop+(viewport?.height??window.innerHeight))
  const side=b.left-left>=size?'left':right-b.right>=size?'right':b.top-top>=size||b.top-top>=bottom-b.bottom?'above':'below'
  control.dataset.planMoveSide=side
  const safeX=Math.max(left,Math.min(right-size,b.left))
  Object.assign(control.style,{
   left:side==='left'?-size/unit+'px':side==='right'?'100%':(safeX-b.left)/unit+'px',
   top:side==='above'?-size/unit+'px':side==='below'?'100%':'0px',
  })
 }
 useLayoutEffect(()=>{positionHandle()})
 useLayoutEffect(()=>{
  const control=handle.current,box=control?.closest<HTMLElement>('[data-plan-move-block]')
  if(!box)return
  const page=box.closest<HTMLElement>('[data-plan-book-margins]'),scroller=box.closest<HTMLElement>('[data-plan-day-scroll]')
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(positionHandle):null
  observer?.observe(box);if(page)observer?.observe(page)
  scroller?.addEventListener('scroll',positionHandle,{passive:true})
  window.addEventListener('resize',positionHandle)
  window.visualViewport?.addEventListener('resize',positionHandle)
  return ()=>{observer?.disconnect();scroller?.removeEventListener('scroll',positionHandle);window.removeEventListener('resize',positionHandle);window.visualViewport?.removeEventListener('resize',positionHandle)}
 },[])

 function render(track=true){
  frame.current=0
  const g=gesture.current
  if(!g||!g.ghost&&!g.live)return
  const boundary=g.scroll?.getBoundingClientRect()
  let scrolled=false
  if(track&&boundary&&g.scroll){
   const depth=42
   const viewport=window.visualViewport
   const top=Math.max(boundary.top,viewport?.offsetTop??0)
   const bottom=Math.min(boundary.bottom,viewport?viewport.offsetTop+viewport.height:window.innerHeight)
   const speed=bottom<=top?0:g.y<top+depth?-Math.min(16,(top+depth-g.y)/3):g.y>bottom-depth?Math.min(16,(g.y-bottom+depth)/3):0
   if(speed){const before=g.scroll.scrollTop;g.scroll.scrollTop+=speed;scrolled=g.scroll.scrollTop!==before}
  }
  const metrics=planFreePlaneBox(g.root)
  const position=planFreePointerPosition(metrics,{x:g.x,y:g.y},g.offset,g.width,true)
  g.position=position
  // Stored positions use integer coordinates; the live preview does not.
  const x=Math.max(0,Math.min(metrics.width*.95,(g.x-g.offset.x-metrics.left)/metrics.scale))
  const y=Math.max(0,Math.min(12000,(g.y-g.offset.y-metrics.top)/metrics.scale))
  if(g.live){
   const {origin,transform}=g.live
   g.box.style.transform='translate3d('+(x-origin.x)+'px,'+(y-origin.y)+'px,0)'+(transform&&transform!=='none'?' '+transform:'')
  }else if(g.ghost){
   const width=Math.min(g.width,metrics.width-x)
   if(g.previewWidth!==width){g.ghost.style.width=width+'px';g.previewWidth=width}
   g.ghost.style.transform='translate3d('+x+'px,'+y+'px,0)'
  }
  if(track&&scrolled)frame.current=requestAnimationFrame(()=>render())
 }

 function createGhost(g:Gesture){
  const ghost=g.source.cloneNode(true) as HTMLElement
  if(ghost instanceof HTMLInputElement&&g.source instanceof HTMLInputElement)ghost.value=g.source.value
  ghost.removeAttribute('data-plan-note');ghost.removeAttribute('data-plan-free-source');ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));ghost.contentEditable='false';ghost.inert=true;ghost.setAttribute('aria-hidden','true');ghost.dataset.planMovingParagraph='true'
  Object.assign(ghost.style,{position:'absolute',left:'0',top:'0',zIndex:'100',pointerEvents:'none',margin:'0',background:'transparent',outline:'none',boxShadow:'none',opacity:'.84',willChange:'transform',color:getComputedStyle(g.source).color})
  g.ghost=ghost;g.box.dataset.movingText='true';g.root.append(ghost)
  if(latest.current.natural){
   // Measure visible rendered content before placing an un-sized block on the page.
   // Keep the original upper width bound so wrapping stays stable while dragging.
   Object.assign(ghost.style,{width:'max-content',maxWidth:g.width+'px',minWidth:'0',left:'0',top:'0'})
   const metrics=planFreePlaneBox(g.root)
   g.width=Math.max(1,Math.min(g.width,ghost.getBoundingClientRect().width/metrics.scale||g.width))
  }
  window.getSelection()?.removeAllRanges()
  render()
 }
 useLayoutEffect(()=>{
  if(!direct)return
  const box=directAnchor.current?.closest<HTMLElement>('[data-plan-move-block]')
  const root=box?.closest<HTMLElement>('[data-plan-free-plane]')
  const source=box?.querySelector<HTMLElement>('[data-plan-note]')
  if(!box||!root||!source)return
  const doc=box.ownerDocument
  const oldCallout=source.style.getPropertyValue('-webkit-touch-callout')
  source.style.setProperty('-webkit-touch-callout','none')
  let pointer:'touch'|'mouse'|null=null,ignoreClickUntil=0
  const stop=()=>{
   if(pointer==='mouse'){
    doc.removeEventListener('pointermove',mouseMove,true)
    doc.removeEventListener('pointerup',mouseUp,true)
    doc.removeEventListener('pointercancel',mouseCancel,true)
   }
   pointer=null
   return cleanup()
  }
  const start=(id:number,x:number,y:number,target:EventTarget|null,mode:'touch'|'mouse')=>{
   if(!(target instanceof Element)||target.closest('[data-plan-move-block]')!==box||target.closest('button,input,select,textarea,a,[data-plan-object-tools],[data-cita],[role="button"]')||source.isContentEditable||pointer)return
   ignoreClickUntil=0
   const bounds=box.getBoundingClientRect(),metrics=planFreePlaneBox(root)
   pointer=mode
   gesture.current={id,startX:x,startY:y,x,y,offset:{x:x-bounds.left,y:y-bounds.top},width:bounds.width/metrics.scale,root,box,source,scroll:root.closest<HTMLElement>('[data-plan-day-scroll]')}
  }
  const move=(id:number,x:number,y:number,e:Event)=>{
   const g=gesture.current
   if(g?.id!==id)return
   const travel=Math.hypot(x-g.startX,y-g.startY)
   if(source.isContentEditable&&!g.live){stop();return}
   if(!g.live&&travel<5)return
   // If scrolling has already won this touch, leave it to the browser.
   if(!g.live&&pointer==='touch'&&!e.cancelable){stop();return}
   if(e.cancelable)e.preventDefault()
   g.x=x;g.y=y
   if(!g.live){
    const bounds=box.getBoundingClientRect(),metrics=planFreePlaneBox(root)
    g.live={origin:{x:(bounds.left-metrics.left)/metrics.scale,y:(bounds.top-metrics.top)/metrics.scale},transform:box.style.transform,zIndex:box.style.zIndex,willChange:box.style.willChange}
    Object.assign(box.style,{zIndex:'100',willChange:'transform'})
    box.dataset.planMovingLive='true'
    window.getSelection()?.removeAllRanges()
   }
   if(!frame.current)frame.current=requestAnimationFrame(()=>render())
  }
  const finish=(id:number,x:number,y:number,e:Event)=>{
   const g=gesture.current
   if(g?.id!==id)return
   if(g.live){
    if(e.cancelable)e.preventDefault()
    ignoreClickUntil=Date.now()+450
   }
   if(g.live){
    if(frame.current)window.cancelAnimationFrame(frame.current)
    g.x=x;g.y=y;render(false)
   }
   const position=stop()?.position
   if(position)latest.current.place(position)
  }
  const touchStart=(e:TouchEvent)=>{
   if(e.touches.length!==1){if(pointer==='touch')stop();return}
   const t=e.changedTouches[0]
   if(t)start(t.identifier,t.clientX,t.clientY,e.target,'touch')
  }
  const touchMove=(e:TouchEvent)=>{if(pointer!=='touch')return;const t=Array.from(e.changedTouches).find(t=>t.identifier===gesture.current?.id);if(t)move(t.identifier,t.clientX,t.clientY,e)}
  const touchEnd=(e:TouchEvent)=>{if(pointer!=='touch')return;const t=Array.from(e.changedTouches).find(t=>t.identifier===gesture.current?.id);if(t)finish(t.identifier,t.clientX,t.clientY,e)}
  const touchCancel=(e:TouchEvent)=>{if(pointer==='touch'&&Array.from(e.changedTouches).some(t=>t.identifier===gesture.current?.id))stop()}
  const down=(e:globalThis.PointerEvent)=>{
   if(e.pointerType!=='mouse'||e.button!==0)return
   start(e.pointerId,e.clientX,e.clientY,e.target,'mouse')
   if(pointer==='mouse'){
    doc.addEventListener('pointermove',mouseMove,true)
    doc.addEventListener('pointerup',mouseUp,true)
    doc.addEventListener('pointercancel',mouseCancel,true)
   }
  }
  const mouseMove=(e:globalThis.PointerEvent)=>{if(pointer==='mouse')move(e.pointerId,e.clientX,e.clientY,e)}
  const mouseUp=(e:globalThis.PointerEvent)=>{if(pointer==='mouse')finish(e.pointerId,e.clientX,e.clientY,e)}
  const mouseCancel=(e:globalThis.PointerEvent)=>{if(pointer==='mouse'&&gesture.current?.id===e.pointerId)stop()}
  const suppress=(e:Event)=>{if(ignoreClickUntil>Date.now()){e.preventDefault();e.stopImmediatePropagation();ignoreClickUntil=0}}
  const context=(e:Event)=>{if(pointer==='touch'&&gesture.current)e.preventDefault()}
  const selection=(e:Event)=>{if(gesture.current?.live)e.preventDefault()}
  box.addEventListener('touchstart',touchStart,{passive:true})
  // Register on the original target ancestor before the gesture starts, not on
  // document where iOS/Chromium default touch listeners to passive.
  box.addEventListener('touchmove',touchMove,{passive:false})
  box.addEventListener('touchend',touchEnd,{passive:false})
  box.addEventListener('touchcancel',touchCancel)
  box.addEventListener('pointerdown',down)
  box.addEventListener('click',suppress,true)
  box.addEventListener('contextmenu',context)
  box.addEventListener('selectstart',selection)
  return ()=>{
   stop()
   if(oldCallout)source.style.setProperty('-webkit-touch-callout',oldCallout)
   else source.style.removeProperty('-webkit-touch-callout')
   box.removeEventListener('touchstart',touchStart);box.removeEventListener('touchmove',touchMove)
   box.removeEventListener('touchend',touchEnd);box.removeEventListener('touchcancel',touchCancel)
   box.removeEventListener('pointerdown',down)
   box.removeEventListener('click',suppress,true);box.removeEventListener('contextmenu',context);box.removeEventListener('selectstart',selection)
  }
 },[direct])
 if(direct)return <span ref={directAnchor} hidden data-plan-direct-text-move/>
 return <button ref={handle} type="button" aria-label={label} title="Arrastra dentro de la hoja" data-plan-move-text
 className="absolute left-full top-0 z-10 grid size-12 touch-none select-none place-items-center rounded-full text-indigo-700 cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-indigo-500"
 style={{WebkitTouchCallout:'none'}} onContextMenu={e=>e.preventDefault()}
 onPointerDown={(e:PointerEvent<HTMLButtonElement>)=>{
  if((e.pointerType==='mouse'&&e.button!==0)||gesture.current)return
  const root=e.currentTarget.closest<HTMLElement>('[data-plan-free-plane]')
  const box=e.currentTarget.closest<HTMLElement>('[data-plan-move-block]')
  const source=box?.querySelector<HTMLElement>('[data-plan-note], [data-plan-free-source]')
  if(!root||!box||!source)return
  const metrics=planFreePlaneBox(root),bounds=box.getBoundingClientRect()
  e.preventDefault();e.stopPropagation()
  try{if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId)}catch{/* Touch browsers may already own implicit capture. */}
  gesture.current={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,offset:{x:e.clientX-bounds.left,y:e.clientY-bounds.top},width:bounds.width/metrics.scale,root,box,source,scroll:root.closest<HTMLElement>('[data-plan-day-scroll]')}
 }}
 onPointerMove={e=>{
  const g=gesture.current
  if(!g||g.id!==e.pointerId)return
  g.x=e.clientX;g.y=e.clientY
  if(g.ghost){if(!frame.current)frame.current=requestAnimationFrame(()=>render());return}
  if(Math.hypot(g.x-g.startX,g.y-g.startY)<2)return
  e.preventDefault()
  createGhost(g)
 }}
 onPointerUp={e=>{
  const active=gesture.current
  if(!active||active.id!==e.pointerId)return
  if(active.ghost){
   if(frame.current)window.cancelAnimationFrame(frame.current)
   active.x=e.clientX;active.y=e.clientY;render(false)
  }
  const g=cleanup()
  e.stopPropagation()
  if(g?.position)place(g.position)
 }}
 onLostPointerCapture={e=>{if(gesture.current?.id===e.pointerId)cleanup()}} onPointerCancel={e=>{if(gesture.current?.id===e.pointerId)cleanup()}} onClick={e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)select()}}>
  <span className="grid size-5 place-items-center rounded-md border border-indigo-200 bg-white shadow-sm"><Move size={14} aria-hidden="true"/></span>
 </button>
}



type TextSize={width:number;minHeight?:number;horizontal?:boolean}
type ResizeGesture={
 id:number;box:HTMLElement;startX:number;startY:number;available:number;scale:number;
 width:string;free:boolean;startWidth:number;
 maxWidth:string;minHeight:string;startHeight:number;size:TextSize
}
export function PlanTextResizeHandle({left,width,minHeight,natural=false,change}:{left:number;width:number;minHeight?:number;natural?:boolean;change:(size:TextSize)=>void}){
 const gesture=useRef<ResizeGesture|null>(null)
 const frame=useRef(0)
 const maxWidth=Math.max(20,100-left)
 const clampWidth=(n:number)=>Math.max(20,Math.min(maxWidth,Math.round(n)))
 const clampHeight=(n:number)=>Math.max(0,Math.min(MAX_PLAN_TEXT_HEIGHT,Math.round(n)))||undefined
 const restore=(g:ResizeGesture)=>{g.box.style.maxWidth=g.maxWidth;g.box.style.minHeight=g.minHeight;g.box.style.width=g.width}
 const finish=(commit:boolean)=>{
  const g=gesture.current
  if(!g)return
  if(frame.current)window.cancelAnimationFrame(frame.current)
  frame.current=0
  gesture.current=null;restore(g)
  if(commit&&(g.size.horizontal||g.size.width!==width||g.size.minHeight!==minHeight))change(g.size)
 }
 useEffect(()=>()=>{const g=gesture.current;if(frame.current)window.cancelAnimationFrame(frame.current);if(g)restore(g)},[])
 const resize=(g:ResizeGesture,x:number,y:number,preview:boolean)=>{
   const dx=(x-g.startX)/g.scale,dy=(y-g.startY)/g.scale
   const horizontal=Math.abs(dx)>=2
   g.size={
    width:horizontal?clampWidth(g.startWidth+dx*100/g.available):width,
    horizontal,
    minHeight:Math.abs(dy)<2?minHeight:clampHeight(g.startHeight+dy),
   }
   if(!preview)return
   if(frame.current)window.cancelAnimationFrame(frame.current)
   frame.current=requestAnimationFrame(()=>{
    frame.current=0
    if(g.free){g.box.style.width=horizontal?g.size.width+'%':g.width;g.box.style.maxWidth=horizontal?Math.max(0,100-left)+'%':g.maxWidth}
    else g.box.style.maxWidth=horizontal?g.size.width+'%':g.maxWidth
    g.box.style.minHeight=Math.abs(dy)<2?g.minHeight:g.size.minHeight===undefined?'':g.size.minHeight+'px'
   })
 }
 const label='Cambiar ancho y alto del cuadro de texto con las flechas'
 return <div data-plan-text-resize="both" data-plan-object-tools
  role="group" tabIndex={0} aria-label={label} title={label}
  className="absolute -bottom-3 -right-3 z-10 grid size-11 touch-none select-none cursor-nwse-resize place-items-center rounded-md text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700"
  style={{WebkitTouchCallout:'none'}}
  onContextMenu={e=>e.preventDefault()} onClick={e=>e.stopPropagation()}
  onPointerDown={e=>{
   if((e.pointerType==='mouse'&&e.button!==0)||gesture.current)return
   const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]'),canvas=box?.closest<HTMLElement>('[data-plan-free-plane]')
   if(!box||!canvas)return
   const metrics=planFreePlaneBox(canvas)
   if(canvas.clientWidth<=0)return
   e.preventDefault();e.stopPropagation()
   if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId)
   gesture.current={id:e.pointerId,box,startX:e.clientX,startY:e.clientY,available:metrics.width,scale:metrics.scale,startWidth:natural?box.getBoundingClientRect().width*100/(metrics.width*metrics.scale):width,width:box.style.width,free:getComputedStyle(box).position==='absolute',maxWidth:box.style.maxWidth,minHeight:box.style.minHeight,startHeight:Math.min(MAX_PLAN_TEXT_HEIGHT,box.offsetHeight),size:{width,minHeight}}
  }}
  onPointerMove={e=>{
   const g=gesture.current
   if(!g||g.id!==e.pointerId)return
   resize(g,e.clientX,e.clientY,true)
  }}
  onPointerUp={e=>{const g=gesture.current;if(g?.id===e.pointerId){e.stopPropagation();resize(g,e.clientX,e.clientY,false);finish(true)}}}
  onPointerCancel={e=>{if(gesture.current?.id===e.pointerId)finish(false)}} onLostPointerCapture={e=>{if(gesture.current?.id===e.pointerId)finish(false)}}
  onKeyDown={e=>{
   const step=e.shiftKey?10:2,px=e.shiftKey?24:8
   let next:TextSize={width,minHeight}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]')
    const plane=box?.closest<HTMLElement>('[data-plan-free-plane]')
    const metrics=plane?planFreePlaneBox(plane):null
    const base=natural&&box&&metrics?box.getBoundingClientRect().width*100/(metrics.width*metrics.scale):width
    next={...next,width:clampWidth(base+(e.key==='ArrowLeft'?-step:step)),horizontal:true}
   }
   else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]')
    next.minHeight=clampHeight((minHeight??box?.offsetHeight??0)+(e.key==='ArrowDown'?px:-px))
   }
   else if(e.key==='Home')next.minHeight=undefined
   else return
   e.preventDefault();e.stopPropagation()
   if((natural&&next.horizontal)||next.width!==width||next.minHeight!==minHeight)change(next)
  }}><span className="grid size-5 place-items-center rounded-md border border-indigo-200 bg-white shadow-sm"><MoveDiagonal size={14} aria-hidden="true"/></span></div>
}
