'use client'

/** Acceso al léxico del pasaje, sin afirmar alineación española/original. */
export default function BibleStudyWordsText({text,enabled,onWord}: {text:string;enabled:boolean;onWord:(word:string,anchor:HTMLElement)=>void}) {
  if(!enabled)return <>{text}</>
  return <>{text.split(/(\p{L}[\p{L}\p{M}]*)/gu).map((part,index)=>/^\p{L}[\p{L}\p{M}]{3,}$/u.test(part)?<span key={index} role="button" tabIndex={0} aria-label={`Estudiar palabra: ${part}`} title="Consultar palabra en el contexto original" className="cursor-help decoration-dotted underline decoration-current/40 underline-offset-4" onClick={event=>{event.stopPropagation();onWord(part,event.currentTarget)}} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();onWord(part,event.currentTarget)}}}>{part}</span>:part)}</>
}
