'use client'

import { useLayoutEffect, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import BibleStudyWordsText from '@/components/biblia/BibleStudyWordsText'
import type { BibleHighlight } from '@/lib/biblia/highlights'
import type { WordStudyResult } from '@/lib/biblia/word-study-candidates'
import { bibleChapterUrl, canCompareVerseNumbers, comparisonContextChapter, editionContainsBook, originalBibleEdition, selectedVerseText, chapterContextVerses } from '@/lib/biblia/verse-compare'

type Translation = { id: string; name: string; shortName?: string }
type Verse = { n: number; t: string }
type Result = { status: 'ready'; payload: unknown; copyright: string } | { status: 'error' }
function ComparisonTrack({number,tracks,currentIndex,...props}:{number:number;tracks:RefObject<Map<number,HTMLDivElement>>;currentIndex:RefObject<number>}&HTMLAttributes<HTMLDivElement>){
  const element=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{const node=element.current;if(!node)return;const registry=tracks.current;registry.set(number,node);node.scrollLeft=currentIndex.current*node.clientWidth;return()=>{registry.delete(number)}},[number,tracks,currentIndex])
  return <div {...props} ref={element}/>
}
export default function BibleVerseCompare({ reference, textContainers, controlsContainer, selectedVerses, activeVerse, onToggleVerse, book, chapter, current, translations, mode, selectionClass, selectionStyle, inlineWords, selecting, marking, marks, onWord, onClose }: {
  reference: string; textContainers: Record<number, HTMLElement>; controlsContainer: HTMLElement | null
  selectedVerses: Verse[]; activeVerse: number | null; onToggleVerse: (number: number) => void
  book: string; chapter: number; current: Translation; translations: Translation[]
  selectionClass:string;selectionStyle:CSSProperties;inlineWords:boolean;selecting:boolean;marking:boolean;marks:BibleHighlight[];onWord:(verse:number,term:string,anchor:HTMLElement,data?:WordStudyResult)=>void
  mode: 'claro' | 'sepia' | 'oscuro'; onClose: () => void
}) {
  const versions = [current, ...translations.filter(item => item.id !== current.id)]
  const [listOpen,setListOpen]=useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [loaded, setLoaded] = useState<Record<string,Result>>({})
  const [retry, setRetry] = useState(0)
  const tracks = useRef(new Map<number,HTMLDivElement>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const gesture = useRef<{x:number;y:number;width:number;index:number;dragged:boolean}|null>(null)
  const currentIndex=useRef(0)
  const suppressClick = useRef(false)
  const textGesture=useRef<{x:number;y:number;left:number}|null>(null)
  const suppressVerseClick=useRef(false)
  const version = versions[activeIndex]
  useEffect(() => {
    if (activeIndex === 0 || loaded[version.id] || !editionContainsBook(version.id, book)) return
    const controller = new AbortController();let active=true
    fetch(bibleChapterUrl(version.id, book, comparisonContextChapter(current.id, version.id, book, chapter)),{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error('version')
      const payload=await response.json()
      if(active)setLoaded(previous=>({...previous,[version.id]:{status:'ready',payload,copyright:typeof payload.meta?.copyright==='string'?payload.meta.copyright:''}}))
    }).catch(()=>{if(active)setLoaded(previous=>({...previous,[version.id]:{status:'error'}}))})
    return()=>{active=false;controller.abort()}
  },[activeIndex,current.id,version.id,book,chapter,loaded,retry])
  const goTo=(index:number,animate=false)=>{
    if(index<0||index>=versions.length)return
    if(timer.current)clearTimeout(timer.current)
    currentIndex.current=index
    setActiveIndex(index)
    tracks.current.forEach(element=>element.scrollTo({left:index*element.clientWidth,behavior:animate?'smooth':'auto'}))
  }
  useEffect(()=>{
    const resize=()=>tracks.current.forEach(element=>element.scrollTo({left:currentIndex.current*element.clientWidth,behavior:'auto'}))
    window.addEventListener('resize',resize)
    return()=>window.removeEventListener('resize',resize)
  },[])
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[])
  const control=mode==='oscuro'?'border-slate-600 bg-slate-700 text-slate-100':mode==='sepia'?'border-[#cdb991] bg-[#ead9b5] text-[#493c2d]':'border-slate-200 bg-slate-100 text-slate-800'
  const selected=loaded[version.id]
  return <>
    {selectedVerses.map(verse=>textContainers[verse.n]?createPortal(<ComparisonTrack number={verse.n} tracks={tracks} currentIndex={currentIndex} style={selectionStyle} dir="ltr" aria-label={`Versiones del versículo ${verse.n}, desliza a los lados`} className={`flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl ${selectionClass} ${activeVerse===verse.n?'outline outline-1 outline-current/40 outline-offset-2':''}`} onPointerDownCapture={event=>{if(marking)return;textGesture.current={x:event.clientX,y:event.clientY,left:event.currentTarget.scrollLeft};suppressVerseClick.current=false}} onPointerMoveCapture={event=>{const start=textGesture.current;if(start&&(Math.abs(event.clientX-start.x)>8||Math.abs(event.clientY-start.y)>8))suppressVerseClick.current=true}} onPointerUpCapture={event=>{const start=textGesture.current;if(start&&Math.abs(event.currentTarget.scrollLeft-start.left)>8)suppressVerseClick.current=true;textGesture.current=null}} onClickCapture={event=>{if(suppressVerseClick.current){event.preventDefault();event.stopPropagation();suppressVerseClick.current=false}}} onScroll={event=>{
      if(gesture.current?.dragged)return
      if(timer.current)clearTimeout(timer.current)
      const track=event.currentTarget
      timer.current=setTimeout(()=>{if(track.clientWidth)goTo(Math.round(track.scrollLeft/track.clientWidth))},120)
    }}>
      {versions.map((translation,index)=>{
        const available=editionContainsBook(translation.id,book)
        const edition=originalBibleEdition(translation.id)
        const result=loaded[translation.id]
        const exact=index===0||canCompareVerseNumbers(current.id,translation.id,book,chapter)
        const targetChapter=comparisonContextChapter(current.id,translation.id,book,chapter)
        const text=index===0?verse.t:exact&&result?.status==='ready'?selectedVerseText(result.payload,verse.n):null
        const context=!exact&&result?.status==='ready'?chapterContextVerses(result.payload):[]
        const sameNumber=context.find(item=>item.number===verse.n)
        const contextVerse=sameNumber??null
        return <div key={translation.id} aria-hidden={index!==activeIndex} inert={index!==activeIndex} className="w-full min-w-0 shrink-0 snap-start px-2 py-1.5" dir={text || context.length ? edition?.direction ?? "auto" : "auto"} lang={text || context.length ? edition?.lang : undefined}>
          {!exact&&available&&result?.status==='ready'?<div className="space-y-2">
            <p dir="ltr" lang="es" className="text-xs font-medium opacity-80">Numeración de esta edición · equivalencia no verificada</p>
            {contextVerse&&<p className="whitespace-pre-wrap break-words"><sup className="mr-1.5 text-[11px] font-black text-[#C0392B]">{targetChapter}:{contextVerse.number}</sup>{contextVerse.text}</p>}
            {context.length>0&&<details className="text-sm"><summary dir="ltr" lang="es" className="cursor-pointer py-2 font-semibold">Consultar capítulo {targetChapter} en esta edición</summary>{context.map(item=><p key={item.number} className="my-2 whitespace-pre-wrap break-words"><sup className="mr-1.5 text-[11px]">{item.number}</sup>{item.text}</p>)}</details>}
            {!context.length&&<p dir="ltr" lang="es">No hay texto disponible para este capítulo.</p>}
          </div>:<p data-vida-marker-verse={verse.n} data-translation={translation.id} data-marker-text={text??''} role={selecting?'button':undefined} tabIndex={selecting?0:undefined} aria-pressed="true" aria-current={activeVerse===verse.n?'true':undefined} onClick={()=>{if(selecting)onToggleVerse(verse.n)}} onKeyDown={event=>{if(selecting&&(event.key==='Enter'||event.key===' ')){event.preventDefault();onToggleVerse(verse.n)}}} className="whitespace-pre-wrap break-words"><sup role="button" tabIndex={0} aria-label={`Seleccionar versículo ${verse.n}`} onClick={event=>{event.stopPropagation();onToggleVerse(verse.n)}} className="mr-1.5 cursor-pointer text-[11px] font-black text-[#C0392B]">{verse.n}</sup>{text?<BibleStudyWordsText text={text} enabled={inlineWords && !edition} reference={`${book} ${chapter}:${verse.n}`} translation={translation.id} verse={verse.n} marks={marks} mode={mode} marking={marking} onWord={(term,anchor,data)=>onWord(verse.n,term,anchor,data)} />:!available?'Esta edición no contiene este libro.':index===0||result?.status==='ready'?'Este versículo no está disponible en esta versión.':result?.status==='error'?'No se pudo cargar esta versión.':'Cargando versión…'}</p>}
        </div>
      })}
    </ComparisonTrack>,textContainers[verse.n],String(verse.n)):null)}
    {controlsContainer&&createPortal(<section aria-label={`Comparar ${reference}`} className={`mb-3 mt-1 rounded-2xl border relative p-2 font-sans ${control}`} onKeyDown={event=>{if(event.key==='Escape'){if(listOpen){event.stopPropagation();setListOpen(false)}else onClose()}}}>
      <div className="flex min-w-0 cursor-grab items-center gap-1 rounded-xl active:cursor-grabbing active:bg-violet-500/10" style={{touchAction:'pan-y'}} onPointerDownCapture={event=>{gesture.current={x:event.clientX,y:event.clientY,width:event.currentTarget.clientWidth,index:activeIndex,dragged:false};suppressClick.current=false}} onPointerMoveCapture={event=>{
        const start=gesture.current;if(!start)return
        const dx=event.clientX-start.x
        if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(event.clientY-start.y)){
          start.dragged=true;suppressClick.current=true
          event.currentTarget.setPointerCapture?.(event.pointerId)
          if(timer.current)clearTimeout(timer.current)
          tracks.current.forEach(element=>{element.style.scrollSnapType='none';element.scrollTo({left:(start.index-dx/start.width)*element.clientWidth,behavior:'auto'})})
        }
      }} onPointerUpCapture={event=>{
        const start=gesture.current;gesture.current=null
        if(start?.dragged){
          suppressClick.current=true
          const delta=(start.x-event.clientX)/start.width
          const next=Math.max(0,Math.min(versions.length-1,start.index+(Math.abs(delta)>.16?Math.sign(delta):0)))
          goTo(next,true);tracks.current.forEach(element=>{element.style.removeProperty('scroll-snap-type')});event.preventDefault()
        }
      }} onPointerCancel={()=>{gesture.current=null;goTo(activeIndex,true);tracks.current.forEach(element=>element.style.removeProperty('scroll-snap-type'))}} onClickCapture={event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false}}}>
        <button type="button" aria-label="Versión anterior" disabled={!activeIndex} onClick={()=>goTo(activeIndex-1,true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">←</button>
        <button type="button" role="combobox" aria-label="Versión de los versículos seleccionados" aria-expanded={listOpen} aria-controls={`verse-versions-${book}-${chapter}`} aria-haspopup="listbox" data-version-index={activeIndex} title="Desliza a los lados o elige una versión" onClick={()=>setListOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();goTo(activeIndex+(event.key==='ArrowRight'?1:-1))}else if(event.key==='ArrowDown'){event.preventDefault();setListOpen(true)}}} className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 truncate bg-transparent px-1 text-center text-xs font-bold"><span className="truncate">{version.shortName||version.name}</span><span aria-hidden="true">⌄</span></button>
        <button type="button" aria-label="Versión siguiente" disabled={activeIndex===versions.length-1} onClick={()=>goTo(activeIndex+1,true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full disabled:opacity-30">→</button>
      </div>
      {listOpen&&<div id={`verse-versions-${book}-${chapter}`} role="listbox" aria-label="Versiones disponibles" className={`absolute left-12 right-12 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border p-1 ${control}`}>{versions.map((item,index)=><button type="button" role="option" aria-selected={activeIndex===index} key={item.id} className={`min-h-11 w-full rounded-lg px-3 text-left text-xs ${activeIndex===index?'bg-violet-500/15 font-bold':''}`} onClick={()=>{goTo(index,true);setListOpen(false)}}>{item.name}</button>)}</div>}
      {selectedVerses.length>1&&<p className="text-center text-[10px] opacity-75">{selectedVerses.length} versículos · cambian juntos</p>}
      {selected?.status==='error'&&<button type="button" className="min-h-11 text-xs underline" onClick={()=>{setLoaded(previous=>{const next={...previous};delete next[version.id];return next});setRetry(value=>value+1)}}>Reintentar versión</button>}
      {selected?.status==='ready'&&selected.copyright&&<p className="mt-1 text-[10px] leading-4 opacity-60">{selected.copyright}</p>}
    </section>,controlsContainer)}
  </>
}
