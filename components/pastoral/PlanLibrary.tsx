'use client'
import {useState,type ReactNode} from 'react'
import {ChevronDown,BookOpen,FilePenLine,Plus} from 'lucide-react'
import PastoralPlanCreateForm from './PastoralPlanCreateForm'

export default function PlanLibrary({published,drafts}:{published:ReactNode;drafts:ReactNode}){
 const [tab,setTab]=useState<number|null>(null)
 return <section aria-label="Planes administrables">
  <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
   {([['Publicados',BookOpen],['Borradores',FilePenLine],['Crear',Plus]] as const).map(([title,Icon],i)=>
    <button type="button" key={title} aria-expanded={tab===i} aria-controls={'plans-'+i} onClick={()=>setTab(tab===i?null:i)}
     className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold text-slate-600 transition aria-expanded:bg-white aria-expanded:text-[#a93226] aria-expanded:shadow-sm">
      <Icon className="size-5"/><span className="inline-flex items-center gap-1">{title}<ChevronDown className={tab===i?'size-3 rotate-180':'size-3'}/></span>
    </button>)}
  </div>
  {[published,drafts,<PastoralPlanCreateForm key="nuevo"/>].map((content,i)=><div key={i} id={'plans-'+i} hidden={tab!==i} className="divide-y divide-slate-100">{content}</div>)}
 </section>
}
