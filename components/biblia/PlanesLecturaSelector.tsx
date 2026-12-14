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
  const progress=selected?Math.min(100,Math.round(selected.completed/Math.max(selected.total,1)*100)):0
  const cta=(plan:ReadingPlanChoice)=>plan.done?'Revisar plan':plan.completed>0?`Continuar · Día ${plan.nextDay}`:'Comenzar plan'
  if(!plans.length)return <p className="py-6 text-center text-sm text-slate-500">No hay planes publicados disponibles por el momento.</p>
  return <div className="space-y-5">
    {activePlan&&<Link href={`/hoy/planes/${activePlan.id}/${activePlan.nextDay}`} className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3 text-emerald-950 transition active:scale-[0.99]">
      <div className="w-14 shrink-0"><PlanCover plan={activePlan} mini/></div>
      <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">Continúa donde quedaste</p><p className="mt-1 truncate text-sm font-bold">{activePlan.title}</p><p className="mt-1 text-xs text-emerald-800">Día {activePlan.nextDay} de {activePlan.total}</p></div><ArrowRight className="h-5 w-5 shrink-0"/>
    </Link>}
    <section aria-label="Tu progreso de lectura" className="space-y-3 rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
      <div className="flex items-center gap-3"><Flame className={`h-9 w-9 shrink-0 ${streak>0?'fill-orange-400 text-orange-600':'text-amber-400'}`}/><div><p className="text-lg font-extrabold text-amber-950">{streak} {streak===1?'día seguido':'días seguidos'}</p><p className="text-xs text-amber-900">{streak>0?'¡Sigue cultivando tu hábito de lectura!':'Hoy es un buen día para comenzar.'}</p></div></div>
      <div className="grid grid-cols-2 gap-2 text-center"><div className="rounded-xl bg-white p-3 text-slate-900"><p className="text-xl font-extrabold">{completedDays}</p><p className="text-[11px] text-slate-600">Lecturas completadas</p></div><div className="rounded-xl bg-white p-3 text-slate-900"><p className="text-xl font-extrabold">{completedPlans}</p><p className="text-[11px] text-slate-600">Planes terminados</p></div></div>
      <div><div className="mb-1 flex justify-between text-xs font-semibold text-amber-900"><span>Meta de constancia · 7 días</span><span>{Math.min(streak,7)}/7</span></div><div className="grid grid-cols-7 gap-1" role="progressbar" aria-label="Meta de siete días consecutivos" aria-valuemin={0} aria-valuemax={7} aria-valuenow={Math.min(streak,7)}>{Array.from({length:7},(_,i)=><span key={i} className={`h-2 rounded-full transition-colors ${i<streak?'bg-amber-500':'bg-amber-200/70'}`}/>)}</div></div>
    </section>
    <div className="flex items-center gap-2">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-slate-700"><Search className="h-4 w-4 shrink-0 text-slate-400"/><input aria-label="Buscar planes de lectura" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Encuentra un tema" className="w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none"/></label>
      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-amber-800"><Flame className="h-5 w-5 fill-amber-100 text-amber-600"/>{streak} {streak===1?'día':'días'}</span>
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
    {selected&&<section aria-live="polite" className="border-t border-slate-200 pt-4">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start"><div className="w-[180px] shrink-0 sm:w-[200px]"><PlanCover plan={selected}/></div><div className="min-w-0 flex-1 text-center sm:text-left"><p className="text-xs font-bold text-[#A93226]">{selected.total} días · {selected.done?'Completado':selected.started||selected.completed>0?'En curso':'Plan de lectura'}</p><h2 className="mt-2 text-[26px] font-extrabold leading-tight text-slate-950">{selected.title}</h2><p className="mt-3 whitespace-pre-wrap text-[16px] leading-7 text-slate-700">{selected.description}</p></div></div>
      {Boolean(selected.days?.length)&&<div className="mt-5 border-t border-slate-100 pt-4">
        <h3 className="text-base font-bold text-slate-950">Lo que vas a aprender</h3>
        <p className="mt-1 text-xs text-slate-600">Tu recorrido, día a día. Cada lectura completada es un paso más.</p>
        <div className="mt-3 space-y-2">{(expandedPlan===selected.id?selected.days:selected.days?.slice(0,4))?.map(day=><div key={day.number} className="flex items-center gap-3"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${day.completed?'bg-emerald-100 text-emerald-800':'bg-slate-100 text-slate-600'}`}>{day.completed?<Check className="h-4 w-4"/>:day.number}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{day.title}</p><p className="text-xs text-slate-500">{day.reference}</p></div></div>)}</div>
        {(selected.days?.length??0)>4&&<button type="button" aria-expanded={expandedPlan===selected.id} onClick={()=>setExpandedPlan(value=>value===selected.id?null:selected.id)} className="mt-2 min-h-11 text-sm font-bold text-[#A93226]">{expandedPlan===selected.id?'Mostrar menos':'Ver recorrido completo'}</button>}
      </div>}
      <div className="mt-4"><div className="flex justify-between text-xs font-semibold text-slate-500"><span>Avance · {selected.completed}/{selected.total}</span><span>{progress}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${progress}%`}}/></div></div>
      <p className="mt-3 text-sm font-semibold text-slate-700">Próximo paso · {selected.days?.find(day=>day.number===selected.nextDay)?.title??selected.nextLabel}</p><p className="text-xs text-slate-500">{selected.nextLabel}</p>
      <Link href={`/hoy/planes/${selected.id}/${selected.nextDay}`} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C0392B] px-4 text-sm font-bold text-white transition active:scale-[0.99]">{cta(selected)}<ChevronRight className="h-4 w-4"/></Link>
    </section>}
  </div>
}
