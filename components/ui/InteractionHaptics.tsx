'use client'
import { useEffect } from 'react'
import { hapticFeedback } from '@/lib/ui/interaction-feedback'

/** Un solo delegado para navegación y controles; nunca campos de escritura. */
export default function InteractionHaptics(){
  useEffect(()=>{
    const click=(event:MouseEvent)=>{
      if(!event.isTrusted||event.defaultPrevented)return
      const target=event.target instanceof Element?event.target:null
      const control=target?.closest<HTMLElement>('button,a[href],summary,[role="button"],[role="switch"],[role="tab"],input[type="checkbox"],input[type="radio"]')
      if(!control||control.closest('[inert],[data-haptics="off"],:disabled,[aria-disabled="true"]'))return
      hapticFeedback(control.matches('[aria-pressed],[aria-expanded],[role="switch"],[role="tab"],input')?'selection':'tap')
    }
    document.addEventListener('click',click)
    return()=>document.removeEventListener('click',click)
  },[])
  return null
}
