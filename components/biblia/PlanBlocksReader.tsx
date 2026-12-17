'use client'
import {Fragment,type CSSProperties,type ReactNode} from 'react'
import {InlinePassage,OriginalFigure,usePlanReadingVersions} from '@/components/biblia/MysteryBookReading'
import {mysteryTextParts} from '@/lib/biblia/mystery-book-episodes'
import {PLAN_FONTS,PLAN_LINE_SPACING,planPaperStyle,planRunStyle,planImageLayout,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {safePlanArt} from '@/lib/biblia/plan-art'
export default function PlanBlocksReader({blocks,userId,planId,defaultTranslationId='spa_r09',renderWords}:{blocks:PlanContentBlock[];userId:string;planId:string;defaultTranslationId?:string;renderWords?:(s:string)=>ReactNode}){
 const {versions,version,ready,notice,choose,retry}=usePlanReadingVersions(userId,planId,defaultTranslationId)
 const render=(s:string)=>mysteryTextParts(s).map((p,i)=>p.passage?<InlinePassage key={i} passage={p.passage} version={version} versions={versions} ready={ready}/>:<Fragment key={i}>{renderWords?renderWords(p.text):p.text}</Fragment>)
 function formatted(b:PlanContentBlock){
  let offset=0
  return b.runs?.map((run,index)=>{
   const source=b.value.slice(offset,offset+run[0])
   offset+=run[0]
   return <span key={index} style={planRunStyle(run)}>{render(source)}</span>
  })
 }
 const sheet=blocks.find(b=>b.paper||b.paperColors)
 return <article className="space-y-5 py-4" aria-label="Contenido del plan">
 <div className="border-b border-slate-200 pb-3"><p className="text-xs font-bold text-slate-600">Versión de las citas</p><div className="mt-2 flex gap-2 overflow-x-auto pb-1">{versions.map(v=><button key={v.id} type="button" aria-pressed={version.id===v.id} onClick={()=>choose(v)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${version.id===v.id?'bg-[#C0392B] border-[#C0392B] text-[#ffffff]':'border-current/20'}`}>{v.shortName||v.name}</button>)}</div>{notice&&<p className="text-xs text-slate-600">{notice} <button type="button" onClick={retry} className="font-bold text-[#A93226]">Reintentar</button></p>}</div>
 <div style={sheet?{background:'var(--plan-paper, var(--plan-document-art))','--plan-document-art':planPaperStyle(sheet.paper,sheet.paperColors).background} as CSSProperties:undefined} className={sheet?'space-y-5 rounded-lg px-3 py-4 sm:px-8':'space-y-5'}>
 {blocks.map((b,i)=>b.kind==='heading'?<h2 key={i} className="text-center text-balance font-serif text-[24px] font-bold leading-tight text-slate-900">{b.value}</h2>:b.kind==='image'?<div key={i} style={planImageLayout(b)} className={b.width?'w-full [&_svg]:w-full [&_img]:w-full [&_img]:max-h-none [&_figure]:max-w-none':'w-full'}>{originalFigureIndex(b.value)!==null?<OriginalFigure index={originalFigureIndex(b.value)!}/>:safePlanArt(b.value)?<figure className="mx-auto max-w-sm text-center"><img src={b.value} alt={b.caption||'Ilustración de la enseñanza'} className="mx-auto max-h-72 w-auto max-w-full object-contain"/>{b.caption&&<figcaption className="mt-2 text-xs text-slate-500">{b.caption}</figcaption>}</figure>:null}</div>:b.kind==='citation'?<div key={i} className="text-[16px] leading-7 text-slate-800">{render(b.value)}</div>:<div data-plan-prose style={{textAlign:b.align,fontFamily:PLAN_FONTS[b.font??'default'],lineHeight:b.lineSpacing?PLAN_LINE_SPACING[b.lineSpacing]:undefined,...(b.width?planImageLayout(b):{})}} key={i} className="break-words space-y-3 text-[16px] leading-[1.85] text-slate-800">{b.runs?<div className="whitespace-pre-wrap">{formatted(b)}</div>:b.value.split(/\n\s*\n/).map((p,j)=><p key={j} className="whitespace-pre-wrap">{render(p)}</p>)}</div>)}
 </div>
 </article>
}
