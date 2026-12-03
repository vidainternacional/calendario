'use client'

import { useEffect, useRef, useState } from 'react'
import { selectedVerseText } from '@/lib/biblia/verse-compare'

type Translation = { id: string; name: string; shortName?: string }
type Result = { status: 'ready'; text: string; copyright: string } | { status: 'missing' | 'error' }

function VersionText({ translation, book, chapter, verse, enabled }: { translation: string; book: string; chapter: number; verse: number; enabled: boolean }) {
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!enabled || result) return
    const controller = new AbortController()
    let active = true
    fetch(`https://bible.helloao.org/api/${encodeURIComponent(translation)}/${encodeURIComponent(book)}/${chapter}.json`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error('version')
        const payload = await response.json()
        if (!active) return
        const text = selectedVerseText(payload, verse)
        setResult(text ? { status: 'ready', text, copyright: typeof payload.meta?.copyright === 'string' ? payload.meta.copyright : '' } : { status: 'missing' })
      }).catch(() => { if (active) setResult({ status: 'error' }) })
    return () => { active = false; controller.abort() }
  }, [translation, book, chapter, verse, attempt, enabled, result])
  return <div aria-live="polite">
    {!result ? <p className="text-sm opacity-75">Cargando versión…</p> : result.status === 'ready' ? <><p className="whitespace-pre-wrap break-words text-base leading-7">{result.text}</p>{result.copyright && <p className="mt-2 text-[10px] leading-4 opacity-65">{result.copyright}</p>}</> : result.status === 'missing' ? <p className="text-sm opacity-75">Este versículo no está disponible en esta versión. La numeración puede variar entre ediciones.</p> : <><p className="text-sm opacity-75">No se pudo cargar esta versión.</p><button type="button" className="min-h-11 text-sm font-semibold underline" onClick={() => { setResult(null); setAttempt(value => value + 1) }}>Reintentar versión</button></>}
  </div>
}

export default function BibleVerseCompare({ reference, book, chapter, verse, current, text, translations, mode, onClose }: {
  reference: string; book: string; chapter: number; verse: number; current: Translation; text: string
  translations: Translation[]; mode: 'claro' | 'sepia' | 'oscuro'; onClose: () => void
}) {
  const versions = [current, ...translations.filter(translation => translation.id !== current.id)]
  const [activeIndex, setActiveIndex] = useState(0)
  const carousel = useRef<HTMLDivElement>(null)
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (scrollTimer.current) clearTimeout(scrollTimer.current) }, [])
  const goTo = (index: number) => {
    if (index < 0 || index >= versions.length) return
    if (scrollTimer.current) clearTimeout(scrollTimer.current)
    setActiveIndex(index)
    carousel.current?.scrollTo({ left: index * carousel.current.clientWidth, behavior: 'auto' })
  }
  useEffect(() => {
    const element = carousel.current
    if (!element) return
    const observer = new ResizeObserver(() => element.scrollTo({ left: activeIndex * element.clientWidth, behavior: 'auto' }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [activeIndex])
  const control = mode === 'oscuro' ? 'border-slate-600 bg-slate-900 text-slate-100' : mode === 'sepia' ? 'border-[#cdb991] bg-[#fff8e8] text-[#493c2d]' : 'border-slate-200 bg-white text-slate-900'
  return <section aria-label={`Comparar ${reference}`} className="my-3 min-w-0 border-t border-current/15 px-2 py-3 font-sans">
    <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-bold">{reference}</h3><button type="button" onClick={onClose} className="min-h-11 px-2 text-xs font-semibold">Cerrar comparación</button></div>
    <label className="mb-3 block text-xs font-semibold">Versión de este versículo
      <select aria-label="Versión de este versículo" value={activeIndex} onChange={event => goTo(Number(event.target.value))} className={`mt-1 h-11 w-full min-w-0 rounded-xl border px-3 text-sm ${control}`}>
        {versions.map((translation, index) => <option key={translation.id} value={index}>{translation.name}</option>)}
      </select>
    </label>
    <div ref={carousel} dir="ltr" aria-label="Versiones del versículo, desliza a los lados" className="flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain" onScroll={() => {
      if (scrollTimer.current) clearTimeout(scrollTimer.current)
      scrollTimer.current = setTimeout(() => {
        const element = carousel.current
        if (element?.clientWidth) setActiveIndex(Math.max(0, Math.min(versions.length - 1, Math.round(element.scrollLeft / element.clientWidth))))
      }, 120)
    }}>
      {versions.map((translation, index) => <div key={`${translation.id}:${book}:${chapter}:${verse}`} aria-hidden={activeIndex !== index} inert={activeIndex !== index} className="w-full min-w-0 shrink-0 snap-start px-1 pb-2" dir="auto">
        <p className="mb-2 text-xs font-bold">{translation.name}</p>
        {index === 0 ? <p className="whitespace-pre-wrap break-words text-base leading-7">{text}</p> : <VersionText translation={translation.id} book={book} chapter={chapter} verse={verse} enabled={activeIndex === index} />}
      </div>)}
    </div>
    <div className="mt-2 flex items-center justify-between gap-2 text-xs"><button type="button" aria-label="Versión anterior" disabled={activeIndex === 0} onClick={() => goTo(activeIndex - 1)} className="min-h-11 px-2 font-semibold disabled:opacity-35">← Anterior</button><span aria-live="polite">{activeIndex + 1} / {versions.length}</span><button type="button" aria-label="Versión siguiente" disabled={activeIndex === versions.length - 1} onClick={() => goTo(activeIndex + 1)} className="min-h-11 px-2 font-semibold disabled:opacity-35">Siguiente →</button></div>
    <p className="mt-1 text-xs opacity-75">Desliza para comparar. Solo cambia este versículo; al cerrar vuelve la lectura original.</p>
  </section>
}
