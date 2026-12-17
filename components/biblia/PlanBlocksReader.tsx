'use client'
import {Fragment,useRef,useState,type ReactNode} from 'react'
import {InlinePassage,OriginalFigure,usePlanReadingVersions} from '@/components/biblia/MysteryBookReading'
import {mysteryTextParts} from '@/lib/biblia/mystery-book-episodes'
import {PLAN_FONTS,PLAN_PASTORAL_FONTS,PLAN_TEXT_ROLES,PLAN_LINE_SPACING,PLAN_TEXT_COLORS,slicePlanTextRuns,type PlanTextRun,planRunStyle,planFreeObjectStyle,planImageLayout,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {PlanPaperIllustration,planDocumentStyle,planDocumentInk} from '@/components/pastoral/PlanPaperSurface'
import {usePlanFreeExtent} from '@/components/pastoral/PlanFreePlane'
import {safePlanArt} from '@/lib/biblia/plan-art'
export default function PlanBlocksReader({blocks,userId,planId,defaultTranslationId='spa_r09',renderWords}:{blocks:PlanContentBlock[];userId:string;planId:string;defaultTranslationId?:string;renderWords?:(s:string)=>ReactNode}){
 const {versions,version,ready,notice,choose,retry}=usePlanReadingVersions(userId,planId,defaultTranslationId)
 const render=(s:string)=>mysteryTextParts(s).map((p,i)=>p.passage?<InlinePassage key={i} passage={p.passage} version={version} versions={versions} ready={ready}/>:<Fragment key={i}>{renderWords?renderWords(p.text):p.text}</Fragment>)
 function formatted(b:PlanContentBlock,start=0,end=b.value.length){
  let offset=start
  const all=b.textRuns??b.runs?.map(([n,f,s])=>[n,f,s,0,-1] as PlanTextRun)
  if(!all)return render(b.value.slice(start,end))
  return slicePlanTextRuns(all,start,end)?.map(([len,flags,size,strike,ink],index)=>{
   const source=b.value.slice(offset,offset+len)
   offset+=len
   const base=planRunStyle([len,flags,size])
   return <span key={index} style={{...base,textDecoration:[base.textDecoration,strike?'line-through':undefined].filter(Boolean).join(' ')||undefined,color:ink>=0?PLAN_TEXT_COLORS[ink]:undefined}}>{render(source)}</span>
  })
 }
 function content(b:PlanContentBlock){
  if(b.list){
   const Tag=b.list==='number'?'ol':'ul'
   let offset=0
   return <Tag className={b.list==='number'?'list-decimal pl-6':'list-disc pl-6'}>{b.value.split('\n').map((line,index)=>{
    const row=formatted(b,offset,offset+line.length);offset+=line.length+1
    return <li className="min-h-[1em] whitespace-pre-wrap" key={index}>{row}</li>
   })}</Tag>
  }
  return b.runs||b.textRuns?<div className="whitespace-pre-wrap">{formatted(b)}</div>:b.value.split(/\n\s*\n/).map((p,j)=><p key={j} className="whitespace-pre-wrap">{render(p)}</p>)
 }
 function renderBlock(b:PlanContentBlock,i:number,free=false){
  return b.kind==='heading'?<h2 key={i} className="text-center text-balance font-serif text-[24px] font-bold leading-tight text-slate-900">{b.value}</h2>:b.kind==='image'?<div key={i} style={free?undefined:planImageLayout(b)} className={b.width||free?'w-full [&_svg]:w-full [&_img]:w-full [&_img]:max-h-none [&_figure]:max-w-none':'w-full'}>{originalFigureIndex(b.value)!==null?<OriginalFigure index={originalFigureIndex(b.value)!}/>:safePlanArt(b.value)?<figure className="mx-auto max-w-sm text-center"><img src={b.value} alt={b.caption||'Ilustración de la enseñanza'} className="mx-auto max-h-72 w-auto max-w-full object-contain"/>{b.caption&&<figcaption className="mt-2 text-xs text-slate-500">{b.caption}</figcaption>}</figure>:null}</div>:b.kind==='citation'?<div key={i} className="text-[16px] leading-7 text-slate-800">{render(b.value)}</div>:<div data-plan-prose role={b.textRole&&b.textRole!=='cuerpo'?'heading':undefined} aria-level={b.textRole==='titulo'?2:b.textRole==='subtitulo'?3:undefined} style={{fontSize:b.textRole?PLAN_TEXT_ROLES[b.textRole].fontSize:undefined,fontWeight:b.textRole?PLAN_TEXT_ROLES[b.textRole].fontWeight:undefined,textAlign:b.justify?'justify':b.align,fontFamily:b.pastoralFont?PLAN_PASTORAL_FONTS[b.pastoralFont]:PLAN_FONTS[b.font??'default'],lineHeight:b.textLineHeight??(b.lineSpacing?PLAN_LINE_SPACING[b.lineSpacing]:b.textRole?PLAN_TEXT_ROLES[b.textRole].lineHeight:undefined),...(!free&&b.width?planImageLayout(b):{}),minHeight:b.minHeight,...(!free&&b.paragraphGap?{marginBlockStart:b.paragraphGap}: {})}} key={i} className="break-words space-y-3 text-[16px] leading-[1.85] text-slate-800">{content(b)}</div>
 }
 const plane=useRef<HTMLDivElement>(null)
 const pageHeading=useRef<HTMLHeadingElement>(null)
 const [selectedPage,setSelectedPage]=useState(1)
 const pageCount=blocks[0]?.pageCount??1
 const page=Math.min(selectedPage,pageCount)
 const paginated=pageCount>1
 const visible=blocks.filter(b=>!b.layerHidden&&(!paginated||(b.page??1)===page))
 function changePage(next:number){
  if(next<1||next>pageCount)return
  setSelectedPage(next)
  requestAnimationFrame(()=>{
   pageHeading.current?.focus({preventScroll:true})
   pageHeading.current?.scrollIntoView({block:'nearest'})
  })
 }
 const hasFree=visible.some(b=>b.freePosition)
 usePlanFreeExtent(plane,hasFree)
 const sheet=blocks.find(b=>b.paper||b.paperColors||b.projectPaper)
 return <article className="space-y-5 py-4" aria-label="Contenido del plan">
 <div className="border-b border-slate-200 pb-3"><p className="text-xs font-bold text-slate-600">Versión de las citas</p><div className="mt-2 flex gap-2 overflow-x-auto pb-1">{versions.map(v=><button key={v.id} type="button" aria-pressed={version.id===v.id} onClick={()=>choose(v)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${version.id===v.id?'bg-[#C0392B] border-[#C0392B] text-[#ffffff]':'border-current/20'}`}>{v.shortName||v.name}</button>)}</div>{notice&&<p className="text-xs text-slate-600">{notice} <button type="button" onClick={retry} className="font-bold text-[#A93226]">Reintentar</button></p>}</div>
 {paginated&&<h2 ref={pageHeading} tabIndex={-1} className="text-center text-sm font-semibold text-current/70">Página {page} de {pageCount}</h2>}
 <div style={sheet?planDocumentStyle(sheet,true):undefined} className={sheet?planDocumentInk+' relative isolate space-y-5 rounded-lg px-3 py-4 sm:px-8':'space-y-5'}>
 <PlanPaperIllustration paper={sheet?.projectPaper} respectReader/>
 {hasFree?<div ref={plane} data-plan-free-plane className="relative" style={{minHeight:'var(--plan-free-extent,0px)'}}>
   <div className="flow-root space-y-5">{visible.map((b,i)=>b.freePosition?null:renderBlock(b,i))}</div>
   {visible.map((b,i)=>b.freePosition?<div key={i} data-plan-free-object style={planFreeObjectStyle(b)} className="min-w-0 break-words">{renderBlock(b,i,true)}</div>:null)}
 </div>:visible.map((b,i)=>renderBlock(b,i))}
 {paginated&&!visible.length&&<p className="py-6 text-center text-sm text-current/70">Esta página está en blanco.</p>}

 </div>
 {paginated&&<nav aria-label="Páginas de la lectura" className="flex flex-wrap items-center justify-between gap-2">
  <button type="button" disabled={page===1} onClick={()=>changePage(page-1)} className="min-h-11 rounded-lg border border-current/20 px-3 text-sm font-semibold disabled:opacity-40">Anterior</button>
  <button type="button" disabled={page===pageCount} onClick={()=>changePage(page+1)} className="min-h-11 rounded-lg border border-current/20 px-3 text-sm font-semibold disabled:opacity-40">Siguiente</button>
 </nav>}
 </article>
}
