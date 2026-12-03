'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
    {!result ? <p className="text-sm opacity-75">Cargando versión…</p> : result.status === 'ready' ? <><p className="whitespace-pre-wrap break-words text-inherit"><sup className="mr-1.5 text-[11px] font-black text-[#C0392B]">{verse}</sup>{result.text}</p>{result.copyright && <p className="mt-2 text-[10px] leading-4 opacity-65">{result.copyright}</p>}</> : result.status === 'missing' ? <p className="text-sm opacity-75">Este versículo no está disponible en esta versión. La numeración puede variar entre ediciones.</p> : <><p className="text-sm opacity-75">No se pudo cargar esta versión.</p><button type="button" className="min-h-11 text-sm font-semibold underline" onClick={() => { setResult(null); setAttempt(value => value + 1) }}>Reintentar versión</button></>}
  </div>
}

export default function BibleVerseCompare({ reference, textContainer, book, chapter, verse, current, text, translations, mode, onClose }: {
  reference: string; textContainer: HTMLElement | null; book: string; chapter: number; verse: number; current: Translation; text: string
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
  }, [activeIndex, textContainer])
  const control = mode === 'oscuro' ? 'border-slate-600 bg-slate-700 text-slate-100' : mode === 'sepia' ? 'border-[#cdb991] bg-[#ead9b5] text-[#493c2d]' : 'border-slate-200 bg-slate-100 text-slate-800'
  const optionClass = mode === 'oscuro' ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'
  const verseSlides = <div ref={carousel} dir="ltr" aria-label="Versiones del versículo, desliza a los lados" className="flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain" onScroll={() => {
    if (scrollTimer.current) clearTimeout(scrollTimer.current)
    scrollTimer.current = setTimeout(() => {
      const element = carousel.current
      if (element?.clientWidth) setActiveIndex(Math.max(0, Math.min(versions.length - 1, Math.round(element.scrollLeft / element.clientWidth))))
    }, 120)
  }}>
    {versions.map((translation, index) => <div key={`${translation.id}:${book}:${chapter}:${verse}`} aria-hidden={activeIndex !== index} inert={activeIndex !== index} className="w-full min-w-0 shrink-0 snap-start px-2 py-1.5" dir="auto">
      {index === 0 ? <p className="whitespace-pre-wrap break-words"><sup className="mr-1.5 text-[11px] font-black text-[#C0392B]">{verse}</sup>{text}</p> : <VersionText translation={translation.id} book={book} chapter={chapter} verse={verse} enabled={activeIndex === index} />}
    </div>)}
  </div>
  return <>
    {textContainer && createPortal(verseSlides, textContainer)}
    <section aria-label={`Comparar ${reference}`} className={`mb-3 mt-1 flex min-w-0 items-center gap-1 rounded-2xl border p-2 font-sans ${control}`} onKeyDown={event => { if (event.key === 'Escape') onClose() }}>
      <button type="button" aria-label="Versión anterior" disabled={activeIndex === 0} onClick={() => goTo(activeIndex - 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">←</button>
      <select aria-label="Versión de este versículo" value={activeIndex} onChange={event => goTo(Number(event.target.value))} className="h-11 min-w-0 flex-1 truncate bg-transparent px-1 text-center text-xs font-bold" style={{ textAlignLast: 'center' }}>
        {versions.map((translation, index) => <option key={translation.id} value={index} className={optionClass}>{translation.shortName || translation.name}</option>)}
      </select>
      <button type="button" aria-label="Versión siguiente" disabled={activeIndex === versions.length - 1} onClick={() => goTo(activeIndex + 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">→</button>
    </section>
  </>
}
