'use client'

import {useMemo,useState} from 'react'
import Link from 'next/link'
import {ArrowRight,BookOpen,Check,ChevronRight,Compass,Flame,Heart,Mountain,Search,Sprout,Sunrise,type LucideIcon} from 'lucide-react'

export type ReadingPlanChoice = {
  id:string;title:string;theme:string;description:string;total:number;completed:number;nextDay:number;nextLabel:string;done:boolean;started?:boolean;days?:Array<{number:number;title:string;reference:string;completed:boolean}>
}
type Props={plans:ReadingPlanChoice[];initialPlanId:string;streak:number}
const covers:Array<{color:string;accent:string;Icon:LucideIcon;pattern:number}>=[
  {color:'#23443d',accent:'#e8d6a0',Icon:Sunrise,pattern:0},
  {color:'#29436a',accent:'#c4d8f6',Icon:Mountain,pattern:1},
  {color:'#824c3b',accent:'#f6ddba',Icon:BookOpen,pattern:2},
  {color:'#574371',accent:'#e9d3f8',Icon:Heart,pattern:0},
  {color:'#345a69',accent:'#c0e6dd',Icon:Compass,pattern:1},
  {color:'#636342',accent:'#f2e9b8',Icon:Sprout,pattern:2},
]
function coverFor(plan:ReadingPlanChoice){
  const text=(plan.id+' '+plan.title).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  if(/oraci|cercania/.test(text))return covers[0]
  if(/caminar|confianza|fe/.test(text))return covers[1]
  if(/jesus|cristo/.test(text))return covers[2]
  if(/amor|perdon|familia/.test(text))return covers[3]
  if(/panorama|historia|biblia/.test(text))return covers[4]
  if(/crecer|sabiduria|proposito/.test(text))return covers[5]
  return covers[Array.from(plan.id).reduce((sum,c)=>sum+c.charCodeAt(0),0)%covers.length]
}
function PlanCover({plan,mini=false}:{plan:ReadingPlanChoice;mini?:boolean}){
  const {color,accent,Icon,pattern}=coverFor(plan)
  return <div className={`relative isolate flex aspect-[3/4] w-full flex-col overflow-hidden rounded-2xl text-left text-white shadow-sm ${mini?'justify-center p-2':'p-3'}`} style={{backgroundColor:color}}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-35" style={{background:`radial-gradient(ellipse at 85% 5%, ${accent} 0%, transparent 46%), linear-gradient(135deg, transparent 50%, #00000055)`}}/>
    <svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full opacity-30" style={{color:accent}}>
      {pattern===0?<><circle cx="105" cy="56" r="35" fill="none" stroke="currentColor"/><circle cx="105" cy="56" r="47" fill="none" stroke="currentColor"/><path d="M0 142 Q43 100 88 142 T180 142" fill="none" stroke="currentColor" strokeWidth="2"/></>:pattern===1?<><path d="M-12 137 50 48 87 110 115 72 165 150" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M-12 160 50 70 87 133 115 94 165 173" fill="none" stroke="currentColor"/></>:<><path d="M16 35 H135 V165 H16 Z M24 43 H127 V157 H24 Z" fill="none" stroke="currentColor"/><path d="M75 25 V175 M6 100 H145" stroke="currentColor" strokeDasharray="2 8"/></>}
    </svg>
    {!mini&&<span className="text-[9px] font-bold uppercase tracking-[0.14em]" style={{color:accent}}>VIDA · PLANES</span>}
    <Icon aria-hidden="true" className={mini?'mx-auto h-6 w-6':'mt-3 h-8 w-8'} style={{color:accent}} strokeWidth={1.5}/>
    {!mini&&<><span className="mt-auto line-clamp-4 break-words text-[16px] font-bold leading-tight sm:text-lg">{plan.title}</span><span className="mt-2 text-[10px] font-semibold" style={{color:accent}}>{plan.total} días de lectura</span></>}
  </div>
}

export default function PlanesLecturaSelector({plans,initialPlanId,streak}:Props){
  const [selectedPlanId,setSelectedPlanId]=useState(initialPlanId||plans[0]?.id||'')
  const [filter,setFilter]=useState<'all'|'active'|'done'>('all')
  const [query,setQuery]=useState('')
  const [expandedPlan,setExpandedPlan]=useState<string|null>(null)
  const visible=useMemo(()=>plans.filter(plan=>(filter==='all'||(filter==='active'?!plan.done&&(plan.started||plan.completed>0):plan.done))&&`${plan.title} ${plan.theme} ${plan.description}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es'))),[plans,filter,query])
  const selected=visible.find(plan=>plan.id===selectedPlanId)??visible[0]
  const activePlan=plans.find(plan=>plan.id===initialPlanId&&!plan.done&&(plan.started||plan.completed>0))??plans.find(plan=>!plan.done&&(plan.started||plan.completed>0))
  const completedDays=plans.reduce((sum,plan)=>sum+plan.completed,0)
  const completedPlans=plans.filter(plan=>plan.done).length
  const activeCount=plans.filter(plan=>!plan.done&&(plan.started||plan.completed>0)).length
  const totalStartedDays=plans.filter(plan=>plan.done||plan.started||plan.completed>0).reduce((sum,plan)=>sum+plan.total,0)
  const overallProgress=totalStartedDays?Math.min(100,Math.round(completedDays/totalStartedDays*100)):0
  const progress=selected?Math.min(100,Math.round(selected.completed/Math.max(selected.total,1)*100)):0
  const cta=(plan:ReadingPlanChoice)=>plan.done?'Revisar plan':plan.started||plan.completed>0?`Continuar · Día ${plan.nextDay}`:'Comenzar plan'
  if(!plans.length)return <p className="py-6 text-center text-sm text-slate-500">No hay planes publicados disponibles por el momento.</p>
  return <div className="space-y-3">
    <section aria-label="Tu progreso de lectura" className="space-y-3 rounded-2xl bg-[#963b19] px-4 py-3 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5"><Flame className={`h-8 w-8 shrink-0 ${streak>0?'fill-amber-300 text-amber-200':'text-amber-200'}`}/><div><p className="text-[10px] font-bold uppercase tracking-wide text-orange-100">Tu constancia</p><p className="text-xl font-extrabold leading-tight">{streak} {streak===1?'día seguido':'días seguidos'}</p></div></div>
        <div className="text-right"><p className="text-xl font-extrabold">{overallProgress}%</p><p className="text-[10px] text-orange-100">Avance de tus planes</p></div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="Avance de tus planes iniciados" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallProgress}><div className="h-full rounded-full bg-white transition-all" style={{width:`${overallProgress}%`}}/></div>
      <div className="grid grid-cols-3 divide-x divide-white/25 text-center">
        {[[completedDays,'Lecturas'],[activeCount,'En curso'],[completedPlans,'Terminados']].map(([value,label])=><div key={label} className="px-1"><p className="text-xl font-extrabold leading-none">{value}</p><p className="mt-1 text-[11px] text-orange-100">{label}</p></div>)}
      </div>
      <div className="border-t border-white/20 pt-2"><div className="mb-1.5 flex justify-between text-[11px] font-semibold text-orange-100"><span>Meta de constancia · 7 días</span><span>{Math.min(streak,7)}/7</span></div><div className="grid grid-cols-7 gap-1" role="progressbar" aria-label="Meta de siete días consecutivos" aria-valuemin={0} aria-valuemax={7} aria-valuenow={Math.min(streak,7)}>{Array.from({length:7},(_,i)=><span key={i} className={`h-1.5 rounded-full ${i<streak?'bg-amber-200':'bg-white/25'}`}/>)}</div></div>
      {activePlan&&<Link href={`/hoy/planes/${activePlan.id}/${activePlan.nextDay}`} className="flex min-h-10 items-center justify-between gap-2 border-t border-white/20 pt-2 text-xs font-semibold text-white"><span className="min-w-0"><span className="block text-[10px] text-orange-100">Continúa donde quedaste</span><span className="block truncate">{activePlan.title} · Día {activePlan.nextDay}</span></span><ArrowRight className="h-4 w-4 shrink-0"/></Link>}
    </section>
    <div className="flex items-center gap-2">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-slate-700"><Search className="h-4 w-4 shrink-0 text-slate-400"/><input aria-label="Buscar planes de lectura" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Encuentra un tema" className="w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none"/></label>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar planes de lectura">
      {([['all','Explorar'],['active','En curso'],['done','Completados']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)} className={`min-h-10 rounded-full px-4 text-xs font-bold transition ${filter===id?'bg-slate-900 text-[#ffffff]':'bg-slate-100 text-slate-600'}`}>{label}</button>)}
    </div>
    <div>
      <div className="mb-2 flex items-center justify-between"><p className="text-xs font-semibold text-slate-500">{visible.length} {visible.length===1?'plan':'planes'}</p><span className="text-xs text-slate-500">Desliza para explorar →</span></div>
      <div aria-label="Catálogo de planes de lectura" className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3">
        {visible.map(plan=><button key={plan.id} type="button" aria-label={plan.title} aria-pressed={selected?.id===plan.id} onClick={()=>setSelectedPlanId(plan.id)} className={`relative w-[142px] shrink-0 snap-start rounded-2xl text-left outline-offset-2 transition active:scale-[0.98] sm:w-[164px] ${selected?.id===plan.id?'ring-2 ring-[#C0392B] ring-offset-2':''}`}>
          <PlanCover plan={plan}/>
          <span className="mt-2 block px-1 text-xs font-semibold text-slate-700">{plan.done?'Completado':plan.completed>0?`${plan.completed}/${plan.total} días`:'Comenzar'}</span>
          {plan.done&&<Check aria-hidden="true" className="absolute right-2 top-2 h-5 w-5 rounded-full bg-white p-0.5 text-emerald-700"/>}
          {plan.completed>0&&<span className="mx-1 mt-1 block h-1 rounded-full bg-slate-200"><span className="block h-full rounded-full bg-emerald-500" style={{width:`${Math.min(100,plan.completed/Math.max(1,plan.total)*100)}%`}}/></span>}
        </button>)}
      </div>
      {!visible.length&&<p className="py-4 text-center text-sm text-slate-500">No hay planes que coincidan con esta búsqueda.</p>}
    </div>
    {selected&&<section aria-live="polite" className="space-y-3 border-t border-slate-200 pt-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-wide text-[#A93226]">{selected.total} días · {selected.done?'Completado':selected.started||selected.completed>0?'En curso':'Plan de lectura'}</p><h2 className="mt-1 text-[23px] font-extrabold leading-tight tracking-tight text-slate-950">{selected.title}</h2></div>
        <div className="shrink-0 text-right"><p className="text-lg font-extrabold text-emerald-800">{progress}%</p><p className="text-[10px] text-slate-500">{selected.completed}/{selected.total} días</p></div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Avance del plan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${progress}%`}}/></div>
      <p className="whitespace-pre-wrap text-[14px] leading-6 text-slate-700">{selected.description}</p>
      {Boolean(selected.days?.length)&&<div className="space-y-2">
        <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-slate-950">Tu recorrido</h3><button type="button" aria-expanded={expandedPlan===selected.id} onClick={()=>setExpandedPlan(value=>value===selected.id?null:selected.id)} className="min-h-9 text-xs font-bold text-[#A93226]">{expandedPlan===selected.id?'Ocultar temario':'Ver qué aprenderás'}</button></div>
        <div className="flex gap-1.5 overflow-x-auto overscroll-x-contain pb-1" aria-label="Días del plan">{selected.days?.map(day=><Link key={day.number} href={`/hoy/planes/${selected.id}/${day.number}`} title={day.title} aria-label={`Día ${day.number}: ${day.title}${day.completed?' · completado':''}`} className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${day.completed?'bg-emerald-100 text-emerald-800':day.number===selected.nextDay?'bg-[#C0392B] text-white':'bg-slate-100 text-slate-700'}`}>{day.completed?<Check className="h-4 w-4"/>:day.number}</Link>)}</div>
        {expandedPlan===selected.id&&<div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-100 pt-2">{selected.days?.map(day=><Link key={day.number} href={`/hoy/planes/${selected.id}/${day.number}`} className="flex min-h-11 gap-2 py-1 text-left"><span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${day.completed?'bg-emerald-100 text-emerald-800':'bg-slate-100 text-slate-600'}`}>{day.completed?<Check className="h-3.5 w-3.5"/>:day.number}</span><span className="min-w-0"><span className="block text-xs font-semibold leading-4 text-slate-800">{day.title}</span><span className="mt-0.5 block text-[10px] text-slate-500">{day.reference}</span></span></Link>)}</div>}
      </div>}
      <div className="flex items-center justify-between gap-3"><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Próxima lectura</p><p className="truncate text-sm font-bold text-slate-800">{selected.days?.find(day=>day.number===selected.nextDay)?.title??selected.nextLabel}</p><p className="text-xs text-slate-500">{selected.nextLabel}</p></div><Link href={`/hoy/planes/${selected.id}/${selected.nextDay}`} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-xl bg-[#C0392B] px-3 text-xs font-bold text-white transition active:scale-[0.99]">{cta(selected)}<ChevronRight className="h-4 w-4"/></Link></div>
    </section>}
  </div>
}
