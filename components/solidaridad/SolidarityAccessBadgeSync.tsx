'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {usePendingIndicators} from '@/components/notificaciones/usePendingIndicators'

const SELECTOR = 'a[href="/ayuda-solidaria"], a[href="/pastoral/ayuda-solidaria"]'

export default function SolidarityAccessBadgeSync() {
  const {pendingAyudaSolidaria}=usePendingIndicators()
  const [targets, setTargets] = useState<HTMLAnchorElement[]>([])

  useEffect(() => {
    let frame = 0

    const sync = () => {
      const next = Array.from(document.querySelectorAll<HTMLAnchorElement>(SELECTOR))
      next.forEach((element) => element.classList.add('relative'))
      setTargets((current) => {
        if (current.length === next.length && current.every((element, index) => element === next[index])) {
          return current
        }
        return next
      })
    }

    const scheduleSync = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        sync()
      })
    }

    sync()
    const observer = new MutationObserver(scheduleSync)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      {pendingAyudaSolidaria>0&&targets.map((target, index) => createPortal(
        <span aria-label={`${pendingAyudaSolidaria} pendientes de Ayuda Solidaria`} className="absolute right-2 top-2 z-20 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white ring-2 ring-white">{pendingAyudaSolidaria>99?'99+':pendingAyudaSolidaria}</span>,
        target,
        `${target.getAttribute('href') || 'ayuda'}:${index}`,
      ))}
    </>
  )
}
