'use client'

import {useEffect,useMemo,useState} from 'react'
import {safePlanArt} from '@/lib/biblia/plan-art'
import {useRouter} from 'next/navigation'
import {featuredPlanRank,featuredPlan,planEditorialDescription} from '@/lib/biblia/reading-plan-editorial'
import Link from 'next/link'
import PlanShareButton from './PlanShareButton'
import {ArrowRight,BookOpen,Check,ChevronRight,Compass,Flame,Heart,Mountain,Search,Sprout,Sunrise,type LucideIcon} from 'lucide-react'

export type ReadingPlanChoice = {
  id:string;title:string;theme:string;description:string;total:number;completed:number;nextDay:number;nextLabel:string;done:boolean;started?:boolean;coverImage?:string|null;illustrationImage?:string|null;hasBook?:boolean;days?:Array<{number:number;title:string;reference:string;completed:boolean}>
}
type Props={plans:ReadingPlanChoice[];initialPlanId:string;requestedPlanId?:string;streak:number}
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
export function PlanCover({plan,mini=false}:{plan:ReadingPlanChoice;mini?:boolean}){
  const image=safePlanArt(plan.coverImage)
  if(image)return <div className="relative isolate flex aspect-[3/4] w-full flex-col overflow-hidden rounded-2xl bg-slate-800 shadow-sm"><img src={image} alt="" className="absolute inset-0 h-full w-full object-cover"/><div className="mt-auto bg-gradient-to-t from-black/90 to-black/30 px-3 pb-3 pt-8 text-white"><span className="block font-serif text-[16px] font-bold leading-tight">{plan.title}</span><span className="mt-1 block text-[10px] font-semibold">{plan.total} días</span></div></div>
  const edition=featuredPlan(plan.id)
  if(edition)return <FeaturedCover plan={plan} edition={edition.number}/>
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

// Three commissioned-style vector compositions, specific to the series.
function FeaturedCover({plan,edition}:{plan:ReadingPlanChoice;edition:number}){
  const palette=edition===1?{base:'#182623',ink:'#f5d892',line:'#bfa16d'}:edition===2?{base:'#13364b',ink:'#d5eee7',line:'#79c4ce'}:{base:'#52382d',ink:'#fff0cf',line:'#e6bd81'}
  return <div className="relative isolate flex aspect-[3/4] w-full flex-col overflow-hidden rounded-2xl px-3 pb-3 pt-2.5 text-center shadow-sm" style={{backgroundColor:palette.base,color:palette.ink}}>
    <span className="text-[9px] font-extrabold tracking-[.18em]">VIDA · SERIE 0{edition}</span>
    <svg viewBox="0 0 140 82" aria-hidden="true" className="mx-auto mt-1 h-[76px] w-full shrink-0" style={{color:palette.line}} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      {edition===1?<><circle cx="70" cy="35" r="26"/><circle cx="70" cy="35" r="31" strokeDasharray="1 4"/><path d="M70 9v48M53 27h34" strokeWidth="2.8"/><path d="M4 67 Q32 45 55 63 T100 66 T136 57M5 75Q35 61 58 74T106 74T136 69"/><path d="M67 80Q50 64 70 57Q90 64 73 80" fill="currentColor" opacity=".28"/><path d="M19 52v-9m-5 5 5-10 5 10m97 4v-9m-5 5 5-10 5 10"/></>:edition===2?<><path d="M4 59Q20 51 37 59T70 59T104 59T136 59M4 68Q20 60 37 68T70 68T104 68T136 68M4 77Q20 69 37 77T70 77T104 77T136 77"/><path d="M70 14C61 6 47 7 37 9c10 14 17 22 33 27 16-5 23-13 33-27-10-2-24-3-33 5Z" fill="currentColor" opacity=".25"/><path d="M70 34v15m-6-8 6 8 6-8M70 4v-3M22 14l-8-4m104 4 8-4"/><circle cx="70" cy="54" r="5" fill="currentColor"/></>:<><path d="M36 74V34l34-24 34 24v40M27 35l43-30 43 30M49 74V42a21 21 0 0 1 42 0v32"/><path d="M53 74V43a17 17 0 0 1 34 0v31" fill="currentColor" opacity=".18"/><circle cx="62" cy="48" r="5" fill="currentColor"/><circle cx="77" cy="54" r="4" fill="currentColor"/><path d="M54 72v-8q0-10 8-10t8 10v8m1 0v-7q0-7 6-7t6 7v7M61 61l15 2" strokeWidth="2"/><path d="M4 75h132"/></>}
    </svg>
    <div className="mt-auto flex flex-col items-center justify-center leading-tight">
      {edition===1?<><span className="text-[10px] tracking-wide">EL MISTERIOSO</span><span className="font-serif text-[23px] font-bold leading-none">Plan de Dios</span></>:edition===2?<><span className="font-serif text-[23px] font-bold leading-none">Nacer de nuevo</span><span className="mt-1 text-[10px] font-semibold">AGUA Y ESPÍRITU</span></>:<><span className="text-[10px] tracking-wide">DE HUÉRFANO</span><span className="font-serif text-[27px] font-bold leading-none">a hijo</span><span className="mt-1 text-[10px] font-semibold">VIVIR CON EL PADRE</span></>}
    </div>
    <span className="mt-2 text-[9px] font-semibold tracking-wide">{plan.total} DÍAS · GUÍA DE ESTUDIO</span>
  </div>
}

export default function PlanesLecturaSelector({plans,initialPlanId,requestedPlanId,streak}:Props){
  const router=useRouter()
  useEffect(()=>{router.refresh()},[router])
  const ordered=useMemo(()=>[...plans].sort((a,b)=>featuredPlanRank(a.id)-featuredPlanRank(b.id)),[plans])
  const [selectedPlanId,setSelectedPlanId]=useState(requestedPlanId??'')
  const [filter,setFilter]=useState<'all'|'active'|'done'>('all')
  const [query,setQuery]=useState('')
  const [expandedPlan,setExpandedPlan]=useState<string|null>(null)
  const visible=useMemo(()=>ordered.filter(plan=>(filter==='all'||(filter==='active'?!plan.done&&(plan.started||plan.completed>0):plan.done))&&`${plan.title} ${plan.theme} ${plan.description}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es'))),[ordered,filter,query])
  const selected=visible.find(plan=>plan.id===selectedPlanId)??visible[0]
  const activePlan=plans.find(plan=>plan.id===initialPlanId&&!plan.done&&(plan.started||plan.completed>0))??plans.find(plan=>!plan.done&&(plan.started||plan.completed>0))
  const completedDays=plans.reduce((sum,plan)=>sum+plan.completed,0)
  const completedPlans=plans.filter(plan=>plan.done).length
  const activeCount=plans.filter(plan=>!plan.done&&(plan.started||plan.completed>0)).length
  const totalStartedDays=plans.filter(plan=>plan.done||plan.started||plan.completed>0).reduce((sum,plan)=>sum+plan.total,0)
  const overallProgress=totalStartedDays?Math.min(100,Math.round(completedDays/totalStartedDays*100)):0
  // The same real percentage drives both the fill and the color (gold to green).
  const progressColor=`hsl(${Math.round(42+100*overallProgress/100)} 82% 66%)`
  const progress=selected?Math.min(100,Math.round(selected.completed/Math.max(selected.total,1)*100)):0
  const cta=(plan:ReadingPlanChoice)=>plan.done?'Revisar plan':plan.started||plan.completed>0?`Continuar · Día ${plan.nextDay}`:'Comenzar plan'
  if(!plans.length)return <p className="py-6 text-center text-sm text-slate-500">No hay planes publicados disponibles por el momento.</p>
  return <div className="space-y-3">
    <section aria-label="Tu progreso de lectura" className="overflow-hidden rounded-2xl vida-plan-streak bg-[#30343a] ring-1 ring-inset ring-white/15 px-4 py-3 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Flame aria-hidden="true" className="h-9 w-9 shrink-0 fill-[#f97316] text-[#ff9b45]" strokeWidth={1.6}/>
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.12em] text-[#d4d4d4]">Tu constancia</p><p className="text-xl font-extrabold leading-tight text-[#ffda55]">{streak} {streak===1?'día seguido':'días seguidos'}</p></div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[28px] font-extrabold leading-none tabular-nums tracking-tight" style={{color:progressColor,transition:'color 400ms ease'}}>{overallProgress}%</p>
          <p className="mt-1 text-[10px] font-semibold text-[#d4d4d4]">Avance de tus planes</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#555b63]" role="progressbar" aria-label="Avance de tus planes iniciados" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallProgress}>
        <div className="h-full rounded-full transition-all duration-500" style={{width:`${overallProgress}%`,backgroundColor:progressColor}}/>
      </div>
      <div className="mt-3 grid grid-cols-3 divide-x divide-white/15 text-center">
        {[[completedDays,'Lecturas','#9ed7fb'],[activeCount,'En curso','#ffcf69'],[completedPlans,'Terminados','#86e3aa']].map(([value,label,color])=><div key={label} className="px-1"><p className="text-xl font-extrabold leading-none tabular-nums" style={{color:String(color)}}>{value}</p><p className="mt-1 text-[11px] text-[#dedede]">{label}</p></div>)}
      </div>
      <div className="mt-3 border-t border-white/15 pt-2">
        <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-[#e8e8e8]"><span>Meta de constancia · 7 días</span><span className="text-[#ffda55]">{Math.min(streak,7)}/7</span></div>
        <div className="grid grid-cols-7 gap-1" role="progressbar" aria-label="Meta de siete días consecutivos" aria-valuemin={0} aria-valuemax={7} aria-valuenow={Math.min(streak,7)}>{Array.from({length:7},(_,i)=><span key={i} className={`h-1.5 rounded-full transition-colors ${i<streak?'bg-[#ffda55]':'bg-[#555b63]'}`}/>)}</div>
      </div>
      {activePlan&&<Link href={`/hoy/planes/${activePlan.id}/${activePlan.nextDay}`} className="mt-2 flex min-h-10 items-center justify-between gap-2 border-t border-white/15 pt-2 text-xs font-semibold text-[#ffffff]"><span className="min-w-0"><span className="block text-[10px] text-[#ffda55]">Continúa donde quedaste</span><span className="block truncate">{activePlan.title} · Día {activePlan.nextDay}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-[#ffda55]"/></Link>}
    </section>
    <div className="flex items-center gap-2">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-slate-700"><Search className="h-4 w-4 shrink-0 text-slate-400"/><input aria-label="Buscar planes de lectura" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Encuentra un tema" className="w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none"/></label>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar planes de lectura">
      {([['all','Explorar'],['active','En curso'],['done','Completados']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)} className={`min-h-10 rounded-full px-4 text-xs font-bold transition ${filter===id?'bg-slate-900 text-[#ffffff]':'bg-slate-100 text-slate-600'}`}>{label}</button>)}
    </div>
    <div>
      <div className="mb-2 flex items-center justify-between"><p className="text-xs font-semibold text-slate-500">{visible.length} {visible.length===1?'plan':'planes'}</p><span className="text-xs text-slate-500">Desliza para explorar →</span></div>
      <div aria-label="Catálogo de planes de lectura" className="flex snap-x snap-mandatory -mx-3 gap-4 overflow-x-auto overscroll-x-contain scroll-px-3 px-3 pt-4 pb-6">
        {visible.map(plan=><div key={plan.id} className="w-[142px] shrink-0 snap-start self-start"><button type="button" aria-label={plan.title} aria-pressed={selected?.id===plan.id} onClick={()=>setSelectedPlanId(plan.id)} className="group relative w-full rounded-2xl text-left outline-offset-2">
          <div className={`relative rounded-2xl transition duration-300 ease-out motion-reduce:transition-none group-active:scale-[0.98] ${selected?.id===plan.id?'z-10 -translate-y-1 scale-[1.045] shadow-[0_8px_14px_rgba(0,0,0,0.25)]':''}`}>
            <PlanCover plan={plan}/>
            {plan.done&&<Check aria-hidden="true" className="absolute right-2 top-2 h-5 w-5 rounded-full bg-white p-0.5 text-emerald-700"/>}
          </div>
          <span className="mt-5 block px-2 text-xs font-semibold text-slate-700">{plan.done?'Completado':plan.completed>0?`${plan.completed}/${plan.total} días`:'Comenzar'}</span>
          {plan.completed>0&&<span className="mx-2 mt-1.5 block h-1 rounded-full bg-slate-200"><span className="block h-full rounded-full bg-emerald-500" style={{width:`${Math.min(100,plan.completed/Math.max(1,plan.total)*100)}%`}}/></span>}
        </button><PlanShareButton planId={plan.id} title={plan.title}/></div>)}
      </div>
      {!visible.length&&<p className="py-4 text-center text-sm text-slate-500">No hay planes que coincidan con esta búsqueda.</p>}
    </div>
    {selected&&<section aria-live="polite" className="space-y-3 border-t border-slate-200 pt-3">
      <header className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-2 flex h-12 w-20 items-center justify-center overflow-hidden rounded-2xl bg-[#f3f0e9] text-[#8c6c39]">{safePlanArt(selected.illustrationImage)?<img src={safePlanArt(selected.illustrationImage)!} alt="" className="h-full w-full object-contain"/>:<BookOpen aria-hidden="true" strokeWidth={1.35} className="h-9 w-9"/>}</div>
        <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#A93226]">{featuredPlan(selected.id)?`SERIE VIDA · PARTE 0${featuredPlan(selected.id)?.number}`:'PLAN DE LECTURA'}</p>
        <h2 className="mt-1.5 text-balance font-serif text-[clamp(1.75rem,6vw,2.35rem)] font-bold leading-[1.1] tracking-tight text-slate-950">{selected.title}</h2>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 text-xs font-semibold text-slate-500"><span>{selected.total} días</span><span aria-hidden="true">·</span><span>{selected.completed} de {selected.total} completados</span><span className="font-bold text-emerald-800">{progress}%</span></div>
        <div className="mx-auto mt-2 h-1.5 max-w-[220px] overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Avance del plan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${progress}%`}}/></div>
      </header>
      <p className="mx-auto max-w-xl whitespace-pre-wrap text-pretty text-center text-[14px] leading-6 text-slate-700">{planEditorialDescription(selected.id,selected.description)}</p>
      {Boolean(selected.days?.length)&&<div className="space-y-1.5 pt-2">
        <div className="flex items-center justify-center gap-2"><h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">Lo que vas a aprender</h3></div>
        <div className="mx-auto grid max-w-[420px] grid-cols-2 gap-x-2 gap-y-1.5 px-4 sm:px-6" aria-label="Días del plan">
          {(expandedPlan===selected.id?selected.days:selected.days?.slice(0,6))?.map(day=><Link key={day.number} href={`/hoy/planes/${selected.id}/${day.number}`} aria-label={`Día ${day.number}: ${day.title}${day.completed?' · completado':''}`} className={`flex min-h-9 items-start gap-1.5 py-1 pl-1 ${day.title.length>55?'col-span-2 mx-auto max-w-[260px]':''}`}><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${day.completed?'bg-emerald-100 text-emerald-800':day.number===selected.nextDay?'bg-[#C0392B] text-white':'bg-slate-100 text-slate-600'}`}>{day.completed?<Check className="h-3.5 w-3.5"/>:day.number}</span><span className="text-xs font-semibold leading-[1.35] text-slate-800">{day.title}</span></Link>)}
        </div>
        {(selected.days?.length??0)>6&&<button type="button" aria-expanded={expandedPlan===selected.id} onClick={()=>setExpandedPlan(value=>value===selected.id?null:selected.id)} className="mx-auto block min-h-10 text-xs font-bold text-[#A93226]">{expandedPlan===selected.id?'Mostrar menos':`Ver los ${selected.days?.length} temas`}</button>}
      </div>}
      <div className="flex items-center justify-between gap-3"><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Próxima lectura</p><p className="truncate text-sm font-bold text-slate-800">{selected.days?.find(day=>day.number===selected.nextDay)?.title??selected.nextLabel}</p><p className="text-xs text-slate-500">{selected.nextLabel}</p></div><Link href={`/hoy/planes/${selected.id}/${selected.nextDay}`} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-xl bg-[#C0392B] px-3 text-xs font-bold text-white transition active:scale-[0.99]">{cta(selected)}<ChevronRight className="h-4 w-4"/></Link></div>
      {selected.hasBook&&<Link href={`/hoy/planes/${selected.id}/libro`} className="mx-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-slate-800"><BookOpen className="h-4 w-4 text-[#A93226]"/>Lectura completa del libro<ChevronRight className="h-4 w-4 text-slate-400"/></Link>}
    </section>}
  </div>
}
