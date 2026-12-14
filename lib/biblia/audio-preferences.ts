export const AUDIO_CHANGED='vida:bible-audio-settings-changed'
export const AUDIO_STYLE={serena:{rate:.84,pitch:.97},natural:{rate:.92,pitch:1.02},enfatica:{rate:.96,pitch:1.08}}
export function readAudioPreferences(){
  let style:keyof typeof AUDIO_STYLE='natural',voice='',rate=.92,volume=1
  try{const stored=localStorage.getItem('vida-biblia-estilo-voz');if(stored&&['serena','natural','enfatica'].includes(stored))style=stored as keyof typeof AUDIO_STYLE;voice=localStorage.getItem('vida-biblia-voz')??'';const savedRate=Number(localStorage.getItem('vida-biblia-velocidad'));rate=savedRate>=.5&&savedRate<=1.5?savedRate:AUDIO_STYLE[style].rate;const savedVolume=localStorage.getItem('vida-biblia-volumen');if(savedVolume!==null){const number=Number(savedVolume);if(Number.isFinite(number))volume=Math.max(0,Math.min(1,number))}}catch{}
  return{style,voice,rate,volume,pitch:AUDIO_STYLE[style].pitch}
}
export function chooseSpeechVoice(voices:SpeechSynthesisVoice[],language:string,preferred:string){
 const base=(language||'es').toLowerCase().split('-')[0]
 const pool=voices.filter(v=>v.lang.toLowerCase().split('-')[0]===base)
 const chosen=pool.find(v=>v.voiceURI===preferred)
 if(chosen)return chosen
 const score=(v:SpeechSynthesisVoice)=>(/premium|enhanced|natural|neural|mejorada|alta calidad|online|google/i.test(v.name)?40:0)+(/es-(SV|MX|US|419)/i.test(v.lang)&&base==='es'?8:0)+(v.default?2:0)
 return [...pool].sort((a,b)=>score(b)-score(a))[0]
}
export function configureBibleUtterance(utterance:SpeechSynthesisUtterance,voices:SpeechSynthesisVoice[]){const prefs=readAudioPreferences(),voice=chooseSpeechVoice(voices,utterance.lang||'es-SV',prefs.voice);if(voice){utterance.voice=voice;utterance.lang=voice.lang}utterance.rate=prefs.rate;utterance.pitch=prefs.pitch;utterance.volume=prefs.volume}

export function audioVerses<T extends {n:number}>(verses:T[],selection:Set<number>,visibleStart:number){return selection.size?verses.filter(verse=>selection.has(verse.n)):verses.filter(verse=>verse.n>=visibleStart)}
