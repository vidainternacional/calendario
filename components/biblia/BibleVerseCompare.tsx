'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import BibleStudyWordsText from '@/components/biblia/BibleStudyWordsText'
import { selectedVerseText } from '@/lib/biblia/verse-compare'

type Translation = { id: string; name: string; shortName?: string }
type Verse = { n: number; t: string }
type Result = { status: 'ready'; payload: unknown; copyright: string } | { status: 'error' }
export default function BibleVerseCompare({ reference, textContainers, controlsContainer, selectedVerses, activeVerse, onToggleVerse, book, chapter, current, translations, mode, selectionClass, inlineWords, onWord, onClose }: {
  reference: string; textContainers: Record<number, HTMLElement>; controlsContainer: HTMLElement | null
  selectedVerses: Verse[]; activeVerse: number | null; onToggleVerse: (number: number) => void
  book: string; chapter: number; current: Translation; translations: Translation[]
  selectionClass:string;inlineWords:boolean;onWord:(verse:number,term:string)=>void
  mode: 'claro' | 'sepia' | 'oscuro'; onClose: () => void
}) {
  const versions = [current, ...translations.filter(item => item.id !== current.id)]
  const [listOpen,setListOpen]=useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [loaded, setLoaded] = useState<Record<string,Result>>({})
  const [retry, setRetry] = useState(0)
  const tracks = useRef(new Map<number,HTMLDivElement>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const gesture = useRef<{x:number;y:number;dragged:boolean}|null>(null)
  const suppressClick = useRef(false)
  const textGesture=useRef<{x:number;y:number;left:number}|null>(null)
  const suppressVerseClick=useRef(false)
  const version = versions[activeIndex]
  useEffect(() => {
    if (activeIndex === 0 || loaded[version.id]) return
    const controller = new AbortController();let active=true
    fetch(`https://bible.helloao.org/api/${encodeURIComponent(version.id)}/${encodeURIComponent(book)}/${chapter}.json`,{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error('version')
      const payload=await response.json()
      if(active)setLoaded(previous=>({...previous,[version.id]:{status:'ready',payload,copyright:typeof payload.meta?.copyright==='string'?payload.meta.copyright:''}}))
    }).catch(()=>{if(active)setLoaded(previous=>({...previous,[version.id]:{status:'error'}}))})
    return()=>{active=false;controller.abort()}
  },[activeIndex,version.id,book,chapter,loaded,retry])
  const goTo=(index:number)=>{
    if(index<0||index>=versions.length)return
    if(timer.current)clearTimeout(timer.current)
    setActiveIndex(index)
    tracks.current.forEach(element=>element.scrollTo({left:index*element.clientWidth,behavior:'auto'}))
  }
  useEffect(()=>{
    const observer=new ResizeObserver(entries=>entries.forEach(entry=>{const element=entry.target as HTMLDivElement;element.scrollTo({left:activeIndex*element.clientWidth,behavior:'auto'})}))
    tracks.current.forEach(element=>observer.observe(element))
    return()=>observer.disconnect()
  },[activeIndex,textContainers])
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[])
  const control=mode==='oscuro'?'border-slate-600 bg-slate-700 text-slate-100':mode==='sepia'?'border-[#cdb991] bg-[#ead9b5] text-[#493c2d]':'border-slate-200 bg-slate-100 text-slate-800'
  const selected=loaded[version.id]
  return <>
    {selectedVerses.map(verse=>textContainers[verse.n]?createPortal(<div ref={element=>{if(element)tracks.current.set(verse.n,element);else tracks.current.delete(verse.n)}} dir="ltr" aria-label={`Versiones del versículo ${verse.n}, desliza a los lados`} className={`flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl ${selectionClass} ${activeVerse===verse.n?'outline outline-1 outline-current/40 outline-offset-2':''}`} onPointerDownCapture={event=>{textGesture.current={x:event.clientX,y:event.clientY,left:event.currentTarget.scrollLeft};suppressVerseClick.current=false}} onPointerMoveCapture={event=>{const start=textGesture.current;if(start&&(Math.abs(event.clientX-start.x)>8||Math.abs(event.clientY-start.y)>8))suppressVerseClick.current=true}} onPointerUpCapture={event=>{const start=textGesture.current;if(start&&Math.abs(event.currentTarget.scrollLeft-start.left)>8)suppressVerseClick.current=true;textGesture.current=null}} onClickCapture={event=>{if(suppressVerseClick.current){event.preventDefault();event.stopPropagation();suppressVerseClick.current=false}}} onScroll={event=>{
      if(timer.current)clearTimeout(timer.current)
      const track=event.currentTarget
      timer.current=setTimeout(()=>{if(track.clientWidth)goTo(Math.round(track.scrollLeft/track.clientWidth))},120)
    }}>
      {versions.map((translation,index)=>{
        const result=loaded[translation.id]
        const text=index===0?verse.t:result?.status==='ready'?selectedVerseText(result.payload,verse.n):null
        return <div key={translation.id} aria-hidden={index!==activeIndex} inert={index!==activeIndex} className="w-full min-w-0 shrink-0 snap-start px-2 py-1.5" dir="auto">
          <p role="button" tabIndex={0} aria-pressed="true" aria-current={activeVerse===verse.n?'true':undefined} onClick={()=>onToggleVerse(verse.n)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onToggleVerse(verse.n)}}} className="whitespace-pre-wrap break-words"><sup className="mr-1.5 text-[11px] font-black text-[#C0392B]">{verse.n}</sup>{text?<BibleStudyWordsText text={text} enabled={inlineWords} onWord={term=>onWord(verse.n,term)} />:index===0||result?.status==='ready'?'Este versículo no está disponible en esta versión.':result?.status==='error'?'No se pudo cargar esta versión.':'Cargando versión…'}</p>
        </div>
      })}
    </div>,textContainers[verse.n],String(verse.n)):null)}
    {controlsContainer&&createPortal(<section aria-label={`Comparar ${reference}`} className={`mb-3 mt-1 rounded-2xl border relative p-2 font-sans ${control}`} onKeyDown={event=>{if(event.key==='Escape'){if(listOpen){event.stopPropagation();setListOpen(false)}else onClose()}}}>
      <div className="flex min-w-0 items-center gap-1" style={{touchAction:'pan-y'}} onPointerDownCapture={event=>{gesture.current={x:event.clientX,y:event.clientY,dragged:false};suppressClick.current=false}} onPointerMoveCapture={event=>{const start=gesture.current;if(start&&Math.abs(event.clientX-start.x)>12&&Math.abs(event.clientX-start.x)>Math.abs(event.clientY-start.y)){start.dragged=true;event.currentTarget.setPointerCapture?.(event.pointerId)}}} onPointerUpCapture={event=>{const start=gesture.current;gesture.current=null;if(start?.dragged){suppressClick.current=true;goTo(activeIndex+(event.clientX<start.x?1:-1));event.preventDefault()}}} onPointerCancel={()=>{gesture.current=null}} onClickCapture={event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false}}}>
        <button type="button" aria-label="Versión anterior" disabled={!activeIndex} onClick={()=>goTo(activeIndex-1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">←</button>
        <button type="button" role="combobox" aria-label="Versión de los versículos seleccionados" aria-expanded={listOpen} aria-controls={`verse-versions-${book}-${chapter}`} aria-haspopup="listbox" data-version-index={activeIndex} title="Desliza a los lados o elige una versión" onClick={()=>setListOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();goTo(activeIndex+(event.key==='ArrowRight'?1:-1))}else if(event.key==='ArrowDown'){event.preventDefault();setListOpen(true)}}} className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 truncate bg-transparent px-1 text-center text-xs font-bold"><span className="truncate">{version.shortName||version.name}</span><span aria-hidden="true">⌄</span></button>
        <button type="button" aria-label="Versión siguiente" disabled={activeIndex===versions.length-1} onClick={()=>goTo(activeIndex+1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">→</button>
      </div>
      {listOpen&&<div id={`verse-versions-${book}-${chapter}`} role="listbox" aria-label="Versiones disponibles" className={`absolute left-12 right-12 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border p-1 ${control}`}>{versions.map((item,index)=><button type="button" role="option" aria-selected={activeIndex===index} key={item.id} className={`min-h-11 w-full rounded-lg px-3 text-left text-xs ${activeIndex===index?'bg-violet-500/15 font-bold':''}`} onClick={()=>{goTo(index);setListOpen(false)}}>{item.name}</button>)}</div>}
      {selectedVerses.length>1&&<p className="text-center text-[10px] opacity-75">{selectedVerses.length} versículos · cambian juntos</p>}
      {selected?.status==='error'&&<button type="button" className="min-h-11 text-xs underline" onClick={()=>{setLoaded(previous=>{const next={...previous};delete next[version.id];return next});setRetry(value=>value+1)}}>Reintentar versión</button>}
      {selected?.status==='ready'&&selected.copyright&&<p className="mt-1 text-[10px] leading-4 opacity-60">{selected.copyright}</p>}
    </section>,controlsContainer)}
  </>
}
