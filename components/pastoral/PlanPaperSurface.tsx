import type {CSSProperties} from 'react'
import PlanIllustration from '@/components/biblia/PlanIllustration'
import {planProjectFigureIndex,planProjectPaperStyle,type PlanProjectPaper} from '@/lib/biblia/plan-project-paper'
import {planPaperStyle,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'

export const planDocumentInk = "[&_.text-slate-900]:text-[color:var(--plan-ink,var(--plan-doc-ink,#0f172a))] [&_.text-slate-800]:text-[color:var(--plan-ink,var(--plan-doc-ink,#1e293b))]"
export function planDocumentStyle(sheet?:PlanContentBlock,respectReader=false):CSSProperties {
 const paper=sheet?.projectPaper
 if(!paper){
  const fallback=planPaperStyle(sheet?.paper,sheet?.paperColors).background
  return respectReader?{background:`var(--plan-paper,${fallback})`}:{background:fallback}
 }
 const project=planProjectPaperStyle(paper)
 const photo=paper.kind==='photo'
 const actualBackground=photo&&project.backgroundImage?`linear-gradient(rgb(255 255 255 / .78),rgb(255 255 255 / .78)), ${project.backgroundImage} center / cover no-repeat`:project.background??'#fff'
 const ink=project.color??(paper.kind==='flat'||paper.kind==='texture'?paper.color.l<45?'#fff':'#0f172a':paper.kind==='gradient'&&(paper.from.l+paper.to.l)/2<45?'#fff':'#0f172a')
 return {background:respectReader?`var(--plan-paper,${actualBackground})`:actualBackground,'--plan-doc-ink':ink} as CSSProperties
}
export function PlanPaperIllustration({paper,respectReader=false}:{paper?:PlanProjectPaper;respectReader?:boolean}){
 const index=paper?.kind==='photo'?planProjectFigureIndex(paper.image):null
 if(index===null)return null
 return <aside aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 grid place-items-center overflow-hidden select-none ${respectReader?'[.vida-plan-reader:not([data-plan-theme=claro])_&]:hidden':''}`}><PlanIllustration index={index} title="" className="w-full text-amber-700 opacity-20"/></aside>
}
