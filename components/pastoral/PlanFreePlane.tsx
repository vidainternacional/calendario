'use client'
import {useLayoutEffect,type RefObject} from 'react'

/** Observe rendered free objects (including text reflow and expanded citations) without
 * keeping their measured pixel height in the persisted document. */
export function usePlanFreeExtent(ref:RefObject<HTMLElement|null>,active=true){
 useLayoutEffect(()=>{
  if(!ref.current||!active)return
  const plane=ref.current
  let frame=0
  const observed=new Set<HTMLElement>()
  const resize=new ResizeObserver(schedule)
  function measure(){
   frame=0
   let bottom=0
   const children=new Set<HTMLElement>()
   for(const node of plane.children){
    if(!(node instanceof HTMLElement)||!node.hasAttribute('data-plan-free-object'))continue
    children.add(node)
    if(!observed.has(node)){observed.add(node);resize.observe(node)}
    if(!node.hidden)bottom=Math.max(bottom,node.offsetTop+Math.max(node.offsetHeight,node.scrollHeight))
   }
   for(const old of observed)if(!children.has(old)){resize.unobserve(old);observed.delete(old)}
   const value=Math.ceil(bottom)+'px'
   if(plane.style.getPropertyValue('--plan-free-extent')!==value)plane.style.setProperty('--plan-free-extent',value)
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  resize.observe(plane)
  const dom=new MutationObserver(records=>{
   if(records.some(record=>record.target!==plane||record.type!=='attributes'))schedule()
  })
  dom.observe(plane,{childList:true,subtree:true,attributes:true,attributeFilter:['style','hidden','data-plan-free-object']})
  measure()
  return ()=>{dom.disconnect();resize.disconnect();if(frame)cancelAnimationFrame(frame);plane.style.removeProperty('--plan-free-extent')}
 },[ref,active])
}
