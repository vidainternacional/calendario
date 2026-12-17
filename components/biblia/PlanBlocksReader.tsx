'use client'
import {Fragment,useRef,type ReactNode} from 'react'
import {InlinePassage,OriginalFigure,usePlanReadingVersions} from '@/components/biblia/MysteryBookReading'
import {mysteryTextParts} from '@/lib/biblia/mystery-book-episodes'
import {PLAN_FONTS,PLAN_PASTORAL_FONTS,PLAN_TEXT_ROLES,PLAN_LINE_SPACING,PLAN_TEXT_COLORS,slicePlanTextRuns,type PlanTextRun,planRunStyle,planFreeObjectStyle,planImageLayout,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {PlanPaperIllustration,planDocumentStyle,planDocumentInk} from '@/components/pastoral/PlanPaperSurface'
import {usePlanFreeExtent} from '@/components/pastoral/PlanFreePlane'
import {safePlanArt} from '@/lib/biblia/plan-art'
type ReaderProps={embeddedPage?:boolean;blocks:PlanContentBlock[];userId:string;planId:string;defaultTranslationId?:string;renderWords?:(s:string)=>ReactNode}

export default function PlanBlocksReader(props:ReaderProps){
 if(props.embeddedPage)return <ReaderDocument blocks={props.blocks} embeddedPage render={s=>mysteryTextParts(s).map((p,i)=><Fragment key={i}>{p.passage?.reference??p.text}</Fragment>)}/>
 return <ReadingWithVersions {...props}/>
}

function ReadingWithVersions({blocks,userId,planId,defaultTranslationId='spa_r09',renderWords}:ReaderProps){
 const {versions,version,ready,notice,choose,retry}=usePlanReadingVersions(userId,planId,defaultTranslationId)
 const render=(s:string)=>mysteryTextParts(s).map((p,i)=>p.passage?<InlinePassage key={i} passage={p.passage} version={version} versions={versions} ready={ready}/>:<Fragment key={i}>{renderWords?renderWords(p.text):p.text}</Fragment>)
 const controls=<div className="border-b border-slate-200 pb-3"><p className="text-xs font-bold text-slate-600">Versión de las citas</p><div className="mt-2 flex gap-2 overflow-x-auto pb-1">{versions.map(v=><button key={v.id} type="button" aria-pressed={version.id===v.id} onClick={()=>choose(v)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${version.id===v.id?'bg-[#C0392B] border-[#C0392B] text-[#ffffff]':'border-current/20'}`}>{v.shortName||v.name}</button>)}</div>{notice&&<p className="text-xs text-slate-600">{notice} <button type="button" onClick={retry} className="font-bold text-[#A93226]">Reintentar</button></p>}</div>
 return <ReaderDocument blocks={blocks} render={render} controls={controls}/>
}

function ReaderDocument({blocks,render,controls,embeddedPage=false}:{blocks:PlanContentBlock[];render:(s:string)=>ReactNode;controls?:ReactNode;embeddedPage?:boolean}){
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
 const pageCount=embeddedPage?1:blocks[0]?.pageCount??1
 const sheet=blocks.find(b=>b.paper||b.paperColors||b.projectPaper)
 return <article className={embeddedPage?undefined:"space-y-5 py-4"} aria-label="Contenido del plan">
 {controls}
 {Array.from({length:pageCount},(_,index)=>{
  const page=index+1
  const visible=blocks.filter(b=>!b.layerHidden&&(embeddedPage||(b.page??1)===page))
  return <section key={page} data-plan-reader-page={page} aria-label={pageCount>1?`Página ${page} de ${pageCount}`:undefined} className={pageCount>1?'space-y-2 border-b border-slate-200 pb-5':undefined}>
   {pageCount>1&&<h2 className="text-center text-sm font-semibold text-current/70">Página {page} de {pageCount}</h2>}
   <div style={sheet?planDocumentStyle(sheet,true):undefined} className={sheet?planDocumentInk+' relative isolate space-y-5 rounded-lg px-3 py-4 sm:px-8':'space-y-5'}>
    <PlanPaperIllustration paper={sheet?.projectPaper} respectReader/>
    <ReaderPlane visible={visible} renderBlock={renderBlock}/>
    {pageCount>1&&!visible.length&&<p className="py-6 text-center text-sm text-current/70">Esta página está en blanco.</p>}
   </div>
  </section>
 })}
 </article>
}

function ReaderPlane({visible,renderBlock}:{visible:PlanContentBlock[];renderBlock:(b:PlanContentBlock,index:number,free?:boolean)=>ReactNode}){
 const plane=useRef<HTMLDivElement>(null)
 const hasFree=visible.some(b=>b.freePosition)
 usePlanFreeExtent(plane,hasFree)
 if(!hasFree)return <>{visible.map((b,i)=>renderBlock(b,i))}</>
 return <div ref={plane} data-plan-free-plane className="relative" style={{minHeight:'var(--plan-free-extent,0px)'}}>
  <div className="flow-root space-y-5">{visible.map((b,i)=>b.freePosition?null:renderBlock(b,i))}</div>
  {visible.map((b,i)=>b.freePosition?<div key={i} data-plan-free-object style={planFreeObjectStyle(b)} className="min-w-0 break-words">{renderBlock(b,i,true)}</div>:null)}
 </div>
}
