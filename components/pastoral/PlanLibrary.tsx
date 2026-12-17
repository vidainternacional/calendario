'use client'
import {useState,type ReactNode} from 'react'
import {ChevronDown,BookOpen,FilePenLine,Plus,type LucideIcon} from 'lucide-react'
import PastoralPlanCreateForm from './PastoralPlanCreateForm'

export const planSectionStrip='grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1'

export function PlanSectionButton({title,Icon,expanded,controls,id,onToggle}:{title:string;Icon:LucideIcon;expanded:boolean;controls:string;id?:string;onToggle:()=>void}){
 return <button type="button" id={id} aria-expanded={expanded} aria-controls={controls} onClick={onToggle}
  className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-center text-xs font-semibold leading-tight text-slate-600 transition aria-expanded:bg-white aria-expanded:text-[#a93226] aria-expanded:shadow-sm">
  <Icon className="size-5 shrink-0" aria-hidden="true"/><span className="inline-flex items-center gap-1">{title}<ChevronDown aria-hidden="true" className={'size-3 shrink-0 transition-transform motion-reduce:transition-none '+(expanded?'rotate-180':'')}/></span>
 </button>
}

export default function PlanLibrary({published,drafts}:{published:ReactNode;drafts:ReactNode}){
 const [tab,setTab]=useState<number|null>(null)
 return <section aria-label="Planes administrables">
  <div className={planSectionStrip}>
   {([['Publicados',BookOpen],['Borradores',FilePenLine],['Crear',Plus]] as const).map(([title,Icon],i)=><PlanSectionButton key={title} title={title} Icon={Icon} expanded={tab===i} controls={'plans-'+i} onToggle={()=>setTab(tab===i?null:i)}/>)}
  </div>
  {[published,drafts,<PastoralPlanCreateForm key="nuevo"/>].map((content,i)=><div key={i} id={'plans-'+i} hidden={tab!==i} className="divide-y divide-slate-100">{content}</div>)}
 </section>
}
