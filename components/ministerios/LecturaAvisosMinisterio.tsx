'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import {
  markPublicationRead,
  PUBLICATION_READ_EVENT,
  PUBLICATIONS_CONTENT_REFRESH_EVENT,
} from '@/components/avisos/usePublicationReads'

export function ContadorAvisos({ equipo }: { equipo: string }) {
  const [cantidad, setCantidad] = useState(0)
  useEffect(() => {
    const db = createClient() as unknown as SupabaseClient
    let version = 0
    async function actualizar() {
      if (document.hidden) return
      const turno = ++version
      // RLS de publicacion_lecturas solo expone las lecturas del usuario actual.
      const { count, error } = await db
        .from('publicaciones')
        .select('id,lecturas:publicacion_lecturas!publicacion_lecturas_publicacion_id_fkey()', {
          count: 'exact',
          head: true,
        })
        .eq('ministerio_id', equipo)
        .eq('estado', 'aprobado')
        .is('lecturas', null)
      if (turno === version && !error && count !== null) setCantidad(count)
    }
    void actualizar()
    const interval = setInterval(actualizar, 60000)
    const eventos = [PUBLICATION_READ_EVENT, PUBLICATIONS_CONTENT_REFRESH_EVENT, 'pageshow', 'focus', 'online']
    eventos.forEach((evento) => window.addEventListener(evento, actualizar))
    document.addEventListener('visibilitychange', actualizar)
    return () => {
      version++
      clearInterval(interval)
      eventos.forEach((evento) => window.removeEventListener(evento, actualizar))
      document.removeEventListener('visibilitychange', actualizar)
    }
  }, [equipo])
  if (!cantidad) return null
  return (
    <span className="absolute -right-2 -top-1 min-w-5 rounded-full bg-rose-700 px-1.5 text-center text-xs font-bold leading-5 text-[#fff]">
      <span aria-hidden="true">{cantidad > 99 ? '99+' : cantidad}</span>
      <span className="sr-only">
        {cantidad} {cantidad === 1 ? 'aviso sin leer' : 'avisos sin leer'}
      </span>
    </span>
  )
}

export function AvisoVisible({
  id,
  pendiente,
  children,
  className,
}: {
  id: string
  pendiente: boolean
  children: ReactNode
  className: string
}) {
  const ref = useRef<HTMLElement>(null)
  const [nuevo, setNuevo] = useState(pendiente)
  useEffect(() => {
    const nodo = ref.current
    if (!nuevo || !nodo) return
    let timer: number | undefined
    let visible = false
    const registrar = () => {
      window.clearTimeout(timer)
      if (visible && !document.hidden)
        timer = window.setTimeout(() => void markPublicationRead(id).catch(() => {}), 1000)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible =
          entry.isIntersecting &&
          entry.intersectionRect.height >= Math.min(60, entry.boundingClientRect.height / 2)
        registrar()
      },
      { threshold: [0, 0.1, 0.25, 0.5, 1], rootMargin: '-80px 0px -80px 0px' },
    )
    const leido = (e: Event) => {
      if ((e as CustomEvent).detail?.publicationId === id) setNuevo(false)
    }
    observer.observe(nodo)
    document.addEventListener('visibilitychange', registrar)
    window.addEventListener(PUBLICATION_READ_EVENT, leido)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', registrar)
      window.removeEventListener(PUBLICATION_READ_EVENT, leido)
    }
  }, [id, nuevo])
  return (
    <article ref={ref} className={className}>
      {nuevo && <span className="mb-1 ml-12 block text-xs font-bold text-rose-700">Sin leer</span>}
      {children}
    </article>
  )
}
