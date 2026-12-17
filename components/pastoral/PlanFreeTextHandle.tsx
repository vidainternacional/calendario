'use client'

import {useEffect,useRef,type PointerEvent} from 'react'
import {Move,MoveDiagonal,MoveHorizontal,MoveVertical} from 'lucide-react'
import {MAX_PLAN_TEXT_HEIGHT,planFreeTextPlacement} from '@/lib/biblia/plan-content-blocks'

type Position = ReturnType<typeof planFreeTextPlacement>
type Gesture = {
 id:number; startX:number; startY:number; x:number; y:number; top:number; left:number;
 width:number; originalTop:number; root:HTMLElement; box:HTMLElement; source:HTMLElement;
 scroll:HTMLElement|null; ghost?:HTMLElement; position?:Position
}

export default function PlanFreeTextHandle({index,place,select}:{index:number;place:(position:Position)=>void;select:()=>void}){
 const gesture=useRef<Gesture|null>(null)
 const frame=useRef(0)
 const cleanup=()=>{
  window.cancelAnimationFrame(frame.current);frame.current=0
  const g=gesture.current
  g?.ghost?.remove()
  g?.box.removeAttribute('data-moving-text')
  gesture.current=null
  return g
 }
 useEffect(()=>()=>{cleanup()},[])

 function render(track=true){
  const g=gesture.current
  if(!g?.ghost)return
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
  g.ghost=ghost;g.box.dataset.movingText='true';g.root.append(ghost)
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



type TextSize={width:number;minHeight?:number}
type Axis='width'|'height'|'both'
type ResizeGesture={
 id:number;axis:Axis;box:HTMLElement;startX:number;startY:number;available:number;scale:number;
 maxWidth:string;minHeight:string;startHeight:number;size:TextSize
}
export function PlanTextResizeHandle({left,width,minHeight,change}:{left:number;width:number;minHeight?:number;change:(size:TextSize)=>void}){
 const gesture=useRef<ResizeGesture|null>(null)
 const maxWidth=Math.max(20,100-left)
 const clampWidth=(n:number)=>Math.max(20,Math.min(maxWidth,Math.round(n)))
 const clampHeight=(n:number)=>Math.max(0,Math.min(MAX_PLAN_TEXT_HEIGHT,Math.round(n)))||undefined
 const restore=(g:ResizeGesture)=>{g.box.style.maxWidth=g.maxWidth;g.box.style.minHeight=g.minHeight}
 const finish=(commit:boolean)=>{
  const g=gesture.current
  if(!g)return
  gesture.current=null;restore(g)
  if(commit&&(g.size.width!==width||g.size.minHeight!==minHeight))change(g.size)
 }
 useEffect(()=>()=>{const g=gesture.current;if(g)restore(g)},[])
 const handles=[
  {axis:'width',label:'Cambiar ancho del cuadro de texto',position:'right-0 top-1/2 -translate-y-1/2 cursor-ew-resize',Icon:MoveHorizontal},
  {axis:'height',label:'Cambiar alto del cuadro de texto',position:'bottom-0 left-1/2 -translate-x-1/2 cursor-ns-resize',Icon:MoveVertical},
  {axis:'both',label:'Cambiar ancho y alto del cuadro de texto con las flechas',position:'bottom-0 right-0 cursor-nwse-resize',Icon:MoveDiagonal},
 ] as const
 return <>{handles.map(({axis,label,position,Icon})=><div key={axis} data-plan-text-resize={axis} data-plan-object-tools
  role={axis==='both'?'group':'slider'} tabIndex={0} aria-label={label}
  aria-valuemin={axis==='width'?20:axis==='height'?0:undefined} aria-valuemax={axis==='width'?maxWidth:axis==='height'?MAX_PLAN_TEXT_HEIGHT:undefined}
  aria-valuenow={axis==='width'?width:axis==='height'?minHeight??0:undefined}
  aria-valuetext={axis==='width'?width+'%':axis==='height'?(minHeight?minHeight+' px mínimo':'Automático'):undefined}
  title={label} className={'absolute z-10 grid size-9 touch-none select-none place-items-center rounded-md text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700 '+position}
  style={{WebkitTouchCallout:'none'}}
  onContextMenu={e=>e.preventDefault()} onClick={e=>e.stopPropagation()}
  onPointerDown={e=>{
   if(e.button!==0||gesture.current)return
   const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]'),canvas=box?.closest<HTMLElement>('[data-plan-canvas]')
   if(!box||!canvas)return
   const styles=getComputedStyle(canvas)
   const available=canvas.clientWidth-(parseFloat(styles.paddingLeft)||0)-(parseFloat(styles.paddingRight)||0)
   if(available<=0)return
   const scale=canvas.getBoundingClientRect().width/(canvas.offsetWidth||canvas.clientWidth)||1
   e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId)
   gesture.current={id:e.pointerId,axis,box,startX:e.clientX,startY:e.clientY,available,scale,maxWidth:box.style.maxWidth,minHeight:box.style.minHeight,startHeight:Math.min(MAX_PLAN_TEXT_HEIGHT,box.offsetHeight),size:{width,minHeight}}
  }}
  onPointerMove={e=>{
   const g=gesture.current
   if(!g||g.id!==e.pointerId)return
   const dx=(e.clientX-g.startX)/g.scale,dy=(e.clientY-g.startY)/g.scale
   g.size={
    width:g.axis==='height'?width:clampWidth(width+dx*100/g.available),
    minHeight:g.axis==='width'||Math.abs(dy)<2?minHeight:clampHeight(g.startHeight+dy),
   }
   if(g.axis!=='height')g.box.style.maxWidth=g.size.width+'%'
   if(g.axis!=='width')g.box.style.minHeight=Math.abs(dy)<2?g.minHeight:g.size.minHeight===undefined?'':g.size.minHeight+'px'
  }}
  onPointerUp={e=>{if(gesture.current?.id===e.pointerId){e.stopPropagation();finish(true)}}}
  onPointerCancel={e=>{if(gesture.current?.id===e.pointerId)finish(false)}} onLostPointerCapture={e=>{if(gesture.current?.id===e.pointerId)finish(false)}}
  onKeyDown={e=>{
   const step=e.shiftKey?10:2,px=e.shiftKey?24:8
   let next:TextSize={width,minHeight}
   if(axis!=='height'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))next.width=clampWidth(width+(e.key==='ArrowLeft'?-step:step))
   else if(axis!=='width'&&(e.key==='ArrowUp'||e.key==='ArrowDown'||(axis==='height'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')))){
    const box=e.currentTarget.closest<HTMLElement>('[data-plan-text-box]')
    next.minHeight=clampHeight((minHeight??box?.offsetHeight??0)+(e.key==='ArrowDown'||e.key==='ArrowRight'?px:-px))
   }
   else if(axis!=='both'&&(e.key==='Home'||e.key==='End')){
    if(axis==='width')next.width=e.key==='Home'?20:maxWidth
    else next.minHeight=e.key==='Home'?undefined:MAX_PLAN_TEXT_HEIGHT
   }
   else return
   e.preventDefault();e.stopPropagation()
   if(next.width!==width||next.minHeight!==minHeight)change(next)
  }}><span className="grid size-5 place-items-center rounded-md border border-indigo-200 bg-white shadow-sm"><Icon size={14} aria-hidden="true"/></span></div>)}</>
}
