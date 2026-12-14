'use client'
import {Fragment,useEffect,useId,useState,type ReactNode} from 'react'
import Link from 'next/link'
import {BookOpen,ChevronDown,Sparkles} from 'lucide-react'
import {BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses,canCompareVerseNumbers} from '@/lib/biblia/verse-compare'
import {readWorkspace,writeWorkspace} from '@/lib/biblia/workspace-session'
import {mysteryFigures,mysteryTextParts,type MysteryEpisode,type MysteryPassage} from '@/lib/biblia/mystery-book-episodes'
import PlanReadAloud from '@/components/biblia/PlanReadAloud'
import {trackLicense} from '@/components/biblia/PlanDiaLecturaAcordeon'
export type PlanReadingVersion={id:string;name:string;language:string;shortName?:string}
export const rv1909:PlanReadingVersion={id:'spa_r09',name:'Reina-Valera 1909',language:'spa',shortName:'RV1909'}
export function InlinePassage({passage,version:defaultVersion,versions,ready}:{passage:MysteryPassage;version:PlanReadingVersion;versions:PlanReadingVersion[];ready:boolean}){
 const [localVersion,setLocalVersion]=useState<string|null>(null)
 const available=versions.filter(v=>canCompareVerseNumbers('spa_r09',v.id,passage.bookCode,passage.chapter))
 const version=available.find(v=>v.id===localVersion)??available.find(v=>v.id===defaultVersion.id)??rv1909
 const [open,setOpen]=useState(false),[retry,setRetry]=useState(0)
 const [loaded,setLoaded]=useState<{id:string;verses:{number:number;text:string}[];copyright:string;error:boolean}|null>(null)
 const panelId=useId()
 useEffect(()=>{
  if(!open||!ready)return
  const controller=new AbortController()
  if(!canCompareVerseNumbers('spa_r09',version.id,passage.bookCode,passage.chapter)){setLoaded({id:version.id,verses:[],copyright:'',error:true});return}
  fetch(bibleChapterUrl(version.id,passage.bookCode,passage.chapter),{signal:controller.signal}).then(async r=>{
   if(!r.ok)throw Error('pasaje')
   const payload=await r.json()
   if(controller.signal.aborted)return
   const verses=chapterContextVerses(payload).filter(v=>v.number>=passage.start&&v.number<=passage.end)
   if(verses.length!==passage.end-passage.start+1||verses.some((v,i)=>v.number!==passage.start+i))throw Error('pasaje incompleto')
   trackLicense(payload)
   setLoaded({id:version.id,verses,copyright:String(payload?.meta?.copyright??''),error:false})
  }).catch(()=>{if(!controller.signal.aborted)setLoaded({id:version.id,verses:[],copyright:'',error:true})})
  return()=>controller.abort()
 },[open,ready,version.id,passage.bookCode,passage.chapter,passage.start,passage.end,retry])
 const bibleHref='/biblia?book='+encodeURIComponent(passage.bookCode)+'&chapter='+passage.chapter+'&verse='+passage.start
 const studyHref='/estudios/profundo?pasaje='+encodeURIComponent(passage.reference)+'&auto=1'
 return <>
  <button type="button" aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(value=>!value)} className="inline font-bold text-[#A93226] underline decoration-[#bd827a] underline-offset-4"><span>{passage.reference}</span><ChevronDown aria-hidden="true" className={`ml-0.5 inline h-3.5 w-3.5 align-[-2px] transition-transform ${open?'rotate-180':''}`}/></button>
  {open&&<span id={panelId} role="region" aria-label={'Lectura de '+passage.reference} data-plan-prose className="my-3 block rounded-xl border-l-[3px] border-[#b99760] bg-[#f6f3eb] px-3 py-3 text-[15px] leading-7 text-slate-800">
   <span className="mb-2 flex items-center justify-between gap-2 text-xs font-bold text-[#705b3c]"><span>{version.name}</span><button type="button" className="min-h-9 text-xs font-bold text-[#A93226]" onClick={()=>setOpen(false)}>Cerrar pasaje</button></span>
   <span className="mb-3 flex max-w-full gap-1.5 overflow-x-auto overscroll-x-contain pb-1" role="group" aria-label="Comparar versiones de este pasaje">{available.map(v=><button key={v.id} type="button" aria-pressed={v.id===version.id} onClick={()=>setLocalVersion(v.id)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${v.id===version.id?'border-[#C0392B] bg-[#C0392B] text-[#ffffff]':'border-current/20'}`}>{v.shortName||v.name}</button>)}</span>
   {!ready||!loaded||loaded.id!==version.id?<span className="block text-sm text-slate-600">Cargando pasaje…</span>:loaded.error?<span className="block text-sm text-slate-700">No se pudo cargar el pasaje completo en esta versión. <button type="button" className="min-h-10 font-bold text-[#A93226]" onClick={()=>{setLoaded(null);setRetry(n=>n+1)}}>Reintentar</button></span>:<>
    {loaded.verses.map(v=><span key={v.number} className="mb-2 block"><sup className="mr-1.5 text-[10px] font-bold text-[#A93226]">{v.number}</sup>{v.text}</span>)}
    {loaded.copyright&&<span className="mt-2 block text-[10px] leading-4 text-slate-600">{loaded.copyright}</span>}
   </>}
   {loaded?.id===version.id&&!loaded.error&&loaded.verses.length>0&&<PlanReadAloud key={version.id} text={passage.reference+'. '+loaded.verses.map(v=>v.text).join('\n')} language={['eng','en'].includes(version.language)?'en-US':'es-SV'} label="Escuchar pasaje"/>}
   <span className="mt-2 flex flex-wrap gap-x-4 border-t border-[#ddd3c0] pt-1 text-xs font-bold text-[#A93226]"><Link href={bibleHref} className="inline-flex min-h-10 items-center gap-1"><BookOpen className="h-4 w-4"/>Abrir Biblia</Link><Link href={studyHref} className="inline-flex min-h-10 items-center gap-1"><Sparkles className="h-4 w-4"/>Estudiar con IA</Link></span>
  </span>}
 </>
}
export function OriginalFigure({index}:{index:number}){
 const item=mysteryFigures[index]
 if(!item)return null
 return <figure className="mx-auto mb-5 mt-1 flex w-full flex-col items-center text-center">
   <div role="img" aria-label={item.alt} className="vida-original-figure mx-auto h-[224px] w-[192px] mix-blend-multiply" style={{backgroundImage:index<8?'url(/vida/planes/misterio-ilustraciones.webp)':'url(/vida/planes/discipulado-ilustraciones.webp)',backgroundSize:index<8?'768px 448px':'768px 224px',backgroundPosition:`${-(index%4)*192}px ${index<8?-Math.floor(index/4)*224:0}px`,backgroundRepeat:'no-repeat'}}/>
   <figcaption className="mt-1 text-[10px] leading-4 text-slate-500">{item.alt}<span className="block text-[9px] opacity-75">Ilustración original · p. {item.page}</span></figcaption>
 </figure>
}
export function usePlanReadingVersions(userId:string,planId:string,defaultTranslationId:string){
 const [versions,setVersions]=useState<PlanReadingVersion[]>([rv1909]),[version,setVersion]=useState<PlanReadingVersion>(rv1909),[ready,setReady]=useState(false),[notice,setNotice]=useState(''),[catalogRetry,setCatalogRetry]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  fetch(BIBLE_SOURCE_API+'/available_translations.json',{signal:controller.signal}).then(async r=>{
   if(!r.ok)throw Error('catalog')
   const payload=await r.json()
   if(controller.signal.aborted)return
   const list:PlanReadingVersion[]=Array.isArray(payload.translations)?payload.translations.filter((v:PlanReadingVersion)=>v?.id&&v?.name&&['spa','es','eng','en'].includes(v.language)&&canCompareVerseNumbers('spa_r09',v.id)):[]
   const available=[rv1909,...list.filter(v=>v.id!=='spa_r09')]
   const preferred=readWorkspace<string>(userId,'plan-version:'+planId,true)??defaultTranslationId
   const chosen=available.find(v=>v.id===preferred)
   setVersions(available);setVersion(chosen??rv1909)
   setNotice(chosen?'':'La versión preferida no está disponible; se muestra Reina-Valera 1909.')
   setReady(true)
  }).catch(()=>{if(!controller.signal.aborted){setNotice('No se pudo consultar el catálogo de versiones. Puedes reintentar.');setReady(true)}})
  return()=>controller.abort()
 },[userId,planId,defaultTranslationId,catalogRetry])
 const choose=(v:PlanReadingVersion)=>{setVersion(v);setNotice('');writeWorkspace(userId,'plan-version:'+planId,v.id,true)}
 return {versions,version,ready,notice,choose,retry:()=>setCatalogRetry(n=>n+1)}
}
export default function MysteryBookReading({episode,userId,defaultTranslationId='api-nvi',renderWords}:{episode:MysteryEpisode;userId:string;defaultTranslationId?:string;renderWords:(value:string)=>ReactNode}){
 const {versions,version,ready,notice,choose,retry}=usePlanReadingVersions(userId,'vida-misterio-1',defaultTranslationId)
 const render=(value:string)=>mysteryTextParts(value).map((part,i)=>part.passage?<InlinePassage key={i} passage={part.passage} version={version} versions={versions} ready={ready}/>:<Fragment key={i}>{renderWords(part.text)}</Fragment>)
 return <article className="space-y-6 border-b border-slate-100 py-5" aria-label="Episodio del misterioso plan de Dios">
  <div className="border-b border-[#e5ded1] pb-3"><p className="text-[11px] font-bold uppercase tracking-wide text-[#8c6c39]">Versión para las citas bíblicas</p><div className="mt-2 flex gap-1.5 overflow-x-auto pb-1" aria-label="Versiones de la Biblia">{versions.map(v=><button key={v.id} type="button" aria-pressed={v.id===version.id} onClick={()=>choose(v)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${v.id===version.id?'border-[#C0392B] bg-[#C0392B] text-[#ffffff]':'border-slate-200 text-slate-700'}`}>{v.shortName||v.name}</button>)}</div>
  <p className="mt-1 text-xs leading-5 text-slate-600">Toca una cita para leerla sin salir de la enseñanza; vuelve a tocarla para continuar.</p>{notice&&<p className="mt-1 text-xs leading-5 text-slate-500">{notice} <button type="button" className="font-semibold text-[#A93226]" onClick={retry}>Reintentar</button></p>}</div>
  <div className="space-y-7">
   {episode.sections.map((section,i)=><section key={i} className="flow-root">
    {section.figure!==undefined&&<OriginalFigure index={section.figure}/>}
    <h2 className="mb-3 text-center text-balance font-serif text-[23px] font-bold leading-tight text-[#20232b]">{section.heading}</h2>
    <div data-plan-prose className="space-y-4 text-[16px] leading-[1.85] text-slate-800">{section.paragraphs.map((p,j)=><p key={j}>{render(p)}</p>)}</div>
   </section>)}
  </div>
  <section className="border-t border-[#e5ded1] pt-5"><h2 className="font-serif text-xl font-bold leading-tight text-slate-950">¿Por qué hacemos lo que hacemos en el discipulado?</h2><p data-plan-prose className="mt-3 text-[16px] leading-[1.85] text-slate-800">{renderWords(episode.discipleship)}</p></section>
  <section className="rounded-2xl border border-[#e3d9c6] bg-[#f8f5ef] p-4"><h2 className="text-xs font-extrabold text-[#8c6c39]">Desafío Discipular</h2><p className="mt-2 text-[16px] leading-7 text-slate-800">{render(episode.challenge)}</p></section>
  <section className="border-l-2 border-[#b99760] pl-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-[#8c6c39]">En la próxima lectura</p><p className="mt-1 text-[15px] leading-6 text-slate-700">{episode.next}</p></section>
  <p className="text-[10px] leading-5 text-slate-500">Recorrido de estudio: páginas {episode.pages[0]}–{episode.pages[1]} del capítulo 1. Ilustraciones originales: Samuel Cisterna, El misterioso plan de Dios (2025), seleccionadas del ejemplar facilitado para VIDA.</p>
 </article>
}
