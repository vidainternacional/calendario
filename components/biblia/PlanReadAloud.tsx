'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {Volume2,Pause,Play,Square} from 'lucide-react'
import {AUDIO_CHANGED,configureBibleUtterance} from '@/lib/biblia/audio-preferences'
export function splitSpeech(text:string){
 const chunks:string[]=[]
 for(const paragraph of text.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g,'$1').split(/\n+/)){
  const words=paragraph.trim().split(/\s+/);let buffer=''
  for(const word of words){if(buffer&&buffer.length+word.length>230){chunks.push(buffer);buffer=''}buffer+=(buffer?' ':'')+word;if(buffer.length>90&&/[.!?…]$/.test(word)){chunks.push(buffer);buffer=''}}
  if(buffer.trim())chunks.push(buffer)
 }return chunks
}
export default function PlanReadAloud({text,label='Escuchar lectura',language='es-SV'}:{text:string;label?:string;language?:string}){
 const [state,setState]=useState<'idle'|'playing'|'paused'>('idle'),[error,setError]=useState('')
 const seq=useRef(0),cursor=useRef(0),active=useRef(false)
 const stop=useCallback(()=>{seq.current++;if(active.current)window.speechSynthesis?.cancel();active.current=false;cursor.current=0;setState('idle')},[])
 useEffect(()=>{window.addEventListener(AUDIO_CHANGED,stop);return()=>{window.removeEventListener(AUDIO_CHANGED,stop);seq.current++;if(active.current)window.speechSynthesis?.cancel();active.current=false}},[stop,text])
 const play=()=>{
  const synth=window.speechSynthesis;if(!synth||typeof SpeechSynthesisUtterance==='undefined'){setError('La voz no está disponible en este dispositivo.');return}
  if(state==='playing'){seq.current++;synth.cancel();active.current=false;setState('paused');return}
  const savedCursor=state==='paused'?cursor.current:0
  window.dispatchEvent(new Event(AUDIO_CHANGED));cursor.current=savedCursor
  const chunks=splitSpeech(text);if(!chunks.length)return
  const generation=++seq.current;setError('');active.current=true;setState('playing');synth.cancel()
  const next=()=>{if(seq.current!==generation)return;if(cursor.current>=chunks.length){active.current=false;cursor.current=0;setState('idle');return}
   const utterance=new SpeechSynthesisUtterance(chunks[cursor.current]);utterance.lang=language;configureBibleUtterance(utterance,synth.getVoices());utterance.onend=()=>{if(seq.current===generation){cursor.current++;next()}};utterance.onerror=()=>{if(seq.current===generation){active.current=false;setState('idle');cursor.current=0;setError('No se pudo reproducir la voz. Revisa los ajustes de lectura.')}};synth.speak(utterance)
  };next()
 }
 return <span className="inline-flex flex-wrap items-center gap-1">
 <button type="button" onClick={play} disabled={!text.trim()} aria-pressed={state==='playing'} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-current/15 px-3 text-xs font-bold disabled:opacity-50">{state==='playing'?<Pause className="h-4 w-4"/>:state==='paused'?<Play className="h-4 w-4"/>:<Volume2 className="h-4 w-4"/>}{state==='playing'?'Pausar':state==='paused'?'Continuar':label}</button>
 {state!=='idle'&&<button type="button" aria-label="Detener lectura" onClick={stop} className="grid h-10 w-10 place-items-center rounded-full border border-current/15"><Square className="h-4 w-4"/></button>}
 {error&&<span role="alert" className="block text-xs">{error}</span>}
 </span>
}
