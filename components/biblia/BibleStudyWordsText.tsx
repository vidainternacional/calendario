'use client'
import { useEffect,useRef,useState } from 'react'
import { studyCandidates,type WordStudyResult } from '@/lib/biblia/word-study-candidates'
import { loadStudyWords } from '@/lib/biblia/word-study-cache'
import { applicableHighlights,markerAppearance,type BibleHighlight } from '@/lib/biblia/highlights'
import { selectionAppearance } from '@/lib/biblia/reading-selection'

export default function BibleStudyWordsText({text,enabled,onWord,reference,translation,verse,marks=[],mode='claro',marking=false}:{text:string;enabled:boolean;onWord:(word:string,anchor:HTMLElement,data?:WordStudyResult)=>void;reference:string;translation:string;verse:number;marks?:BibleHighlight[];mode?:'claro'|'oscuro'|'sepia';marking?:boolean}){
  const element=useRef<HTMLSpanElement>(null)
  const [loaded,setLoaded]=useState<{reference:string;translation:string;result:WordStudyResult}|null>(null)
  const data=loaded?.reference===reference&&loaded.translation===translation?loaded.result:null
  useEffect(()=>{
    if(!enabled||!element.current)return
    let active=true,requested=false,visible=false
    const load=()=>{if(requested)return;requested=true;loadStudyWords(reference,()=>active&&visible,translation).then(result=>{if(active)setLoaded({reference,translation,result})}).catch(error=>{requested=false;if(active&&visible&&error instanceof Error&&error.message==='Lectura fuera de vista')requestAnimationFrame(load)})}
    const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);if(visible)load()},{rootMargin:'0px'})
    observer.observe(element.current)
    return()=>{active=false;observer.disconnect()}
  },[enabled,reference,translation])
  const visible=applicableHighlights(marks,translation,verse,text)
  const render=(part:string,start:number)=>{
    const end=start+part.length,edges=[start,...visible.flatMap(mark=>[mark.start,mark.end]).filter(point=>point>start&&point<end),end].sort((a,b)=>a-b)
    return edges.slice(0,-1).map((point,index)=>{const next=edges[index+1],mark=visible.find(item=>item.start<=point&&item.end>=next),value=text.slice(point,next);return mark?<mark key={point} data-vida-highlight={mark.id} style={mark.pen?markerAppearance(mark.pen):selectionAppearance(mark.settings,mode)} className="rounded-sm">{value}</mark>:value})
  }
  return <span ref={element} style={marking?{touchAction:'none'}:undefined} data-vida-bible-text="true" data-study-reference={reference} data-translation={translation} data-verse={verse}>{[...text.matchAll(/\p{L}[\p{L}\p{M}]*|[^\p{L}]+/gu)].map(match=>{
    const part=match[0],start=match.index!,matched=studyCandidates(data,part,{reference,translation,text,offset:start}).length>0
    const canStudy=enabled&&/^\p{L}/u.test(part)
    return canStudy?<span key={start} data-word-offset={start} role="button" tabIndex={0} aria-label={`Estudiar palabra: ${part}`} title={matched?'Ver significado':undefined} className={`data-[vida-study-active=true]:font-bold ${matched?"cursor-help underline decoration-dotted decoration-current/40 underline-offset-4":""}`} onClick={event=>{event.stopPropagation();if(window.getSelection()?.isCollapsed===false)return;onWord(part,event.currentTarget,data?.status==='ready'?data:undefined)}} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();onWord(part,event.currentTarget,data?.status==='ready'?data:undefined)}}}>{render(part,start)}</span>:<span key={start}>{render(part,start)}</span>
  })}</span>
}
