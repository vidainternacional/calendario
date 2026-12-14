'use client'
import { useEffect,useState } from 'react'
import { AUDIO_CHANGED,AUDIO_STYLE,readAudioPreferences,configureBibleUtterance } from '@/lib/biblia/audio-preferences'
export default function BibleAudioSettings({controlClass,compact=false}:{controlClass:string;compact?:boolean}){
  const [probing,setProbing]=useState(false)
  const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([])
  const [prefs,setPrefs]=useState<ReturnType<typeof readAudioPreferences>>({style:'natural',voice:'',rate:.92,volume:1,pitch:1.02})
  useEffect(()=>{let active=true;const load=async()=>{await Promise.resolve();if(!active)return;setVoices(window.speechSynthesis?.getVoices().filter(voice=>voice.lang.toLowerCase().startsWith('es'))??[]);setPrefs(readAudioPreferences())};load();window.speechSynthesis?.addEventListener('voiceschanged',load);window.addEventListener(AUDIO_CHANGED,load);return()=>{active=false;window.speechSynthesis?.removeEventListener('voiceschanged',load);window.removeEventListener(AUDIO_CHANGED,load)}},[])
  const save=(key:string,value:string)=>{try{localStorage.setItem(key,value);setPrefs(readAudioPreferences());window.dispatchEvent(new Event(AUDIO_CHANGED))}catch{}}
  return <section aria-label="Voz y velocidad de lectura" className="space-y-3 border-b border-current/15 pb-4">{!compact&&<h3 className="font-bold">Voz y velocidad de lectura</h3>}
    <label className="block">Voz<select aria-label="Voz de lectura" value={prefs.voice} onChange={event=>save('vida-biblia-voz',event.target.value)} className={`mt-1 h-11 w-full rounded-xl border px-3 ${controlClass}`}><option value="">Automática · mejor voz disponible</option>{voices.map(voice=><option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}</select></label>
    <div className="flex flex-wrap gap-2">{(['serena','natural','enfatica'] as const).map(style=><button type="button" key={style} aria-pressed={prefs.style===style} className={`min-h-11 rounded-full border px-3 ${prefs.style===style?'border-indigo-500 bg-indigo-500/15':'border-current/20'}`} onClick={()=>{save('vida-biblia-estilo-voz',style);save('vida-biblia-velocidad',String(AUDIO_STYLE[style].rate))}}>{style==='enfatica'?'Enfática':style==='serena'?'Serena':'Natural'}</button>)}</div>
    <details><summary className="min-h-11 cursor-pointer py-2 font-semibold">Velocidad y volumen</summary><div className="space-y-3">
    <label className="block">Velocidad · {prefs.rate.toFixed(2)}×<input aria-label="Velocidad de lectura" type="range" min="0.5" max="1.5" step="0.05" value={prefs.rate} onChange={event=>save('vida-biblia-velocidad',event.target.value)} className="mt-2 w-full"/></label>
    <label className="block">Volumen · {Math.round(prefs.volume*100)}%<input aria-label="Volumen de lectura" type="range" min="0" max="1" step="0.1" value={prefs.volume} onChange={event=>save('vida-biblia-volumen',event.target.value)} className="mt-2 w-full"/></label>
    </div></details>
    <button type="button" className="min-h-11 rounded-full border border-current/20 px-3" aria-pressed={probing} onClick={()=>{const synth=window.speechSynthesis;if(!synth)return;if(probing){synth.cancel();setProbing(false);return}window.dispatchEvent(new Event(AUDIO_CHANGED));const utterance=new SpeechSynthesisUtterance('El Señor es mi pastor; nada me faltará.');utterance.lang='es-ES';configureBibleUtterance(utterance,synth.getVoices());utterance.onend=()=>setProbing(false);utterance.onerror=()=>setProbing(false);synth.cancel();synth.speak(utterance);setProbing(true)}}>{probing?'Detener prueba':'Probar voz'}</button>
  </section>
}
