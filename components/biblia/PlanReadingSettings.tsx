'use client'
import {useLayoutEffect,useEffect,useState,type ReactNode} from 'react'
import {Settings2,X} from 'lucide-react'
import BibleAudioSettings from '@/components/biblia/BibleAudioSettings'
import {readWorkspace,writeWorkspace} from '@/lib/biblia/plan-reader-workspace'
type Theme='claro'|'sepia'|'oscuro'
type Prefs={theme:Theme;size:'small'|'normal'|'large'}
const defaults:Prefs={theme:'claro',size:'normal'}
const changed='vida:plan-reading-settings'
export function usePlanReadingPreferences(userId:string){
 const [prefs,setPrefs]=useState<Prefs>(defaults)
 useEffect(()=>{const load=()=>{const p=readWorkspace<Prefs>(userId,'plan-reading-settings',true);setPrefs({theme:p&&['claro','sepia','oscuro'].includes(p.theme)?p.theme:'claro',size:p&&['small','normal','large'].includes(p.size)?p.size:'normal'})};load();window.addEventListener(changed,load);return()=>window.removeEventListener(changed,load)},[userId])
 const save=(p:Prefs)=>{setPrefs(p);writeWorkspace(userId,'plan-reading-settings',p,true);window.dispatchEvent(new Event(changed))}
 return {prefs,save}
}
export function PlanReadingSettings({userId}:{userId:string}){
 const {prefs,save}=usePlanReadingPreferences(userId),[open,setOpen]=useState(false)
 const themes=[{id:'claro',label:'Claro',background:'#ffffff',color:'#23262a'},{id:'sepia',label:'Sepia',background:'#efe5d0',color:'#614c34'},{id:'oscuro',label:'Oscuro',background:'#020617',color:'#e8e6df'}] as const
 return <div className="shrink-0">
 <button type="button" aria-label="Ajustes de lectura" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="grid h-11 w-11 place-items-center rounded-full border border-current/15"><Settings2 className="h-5 w-5"/></button>
 {open&&<div role="dialog" aria-label="Ajustes de lectura" className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[80] mx-auto max-h-[75dvh] max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-[#ffffff] p-4 text-slate-900 shadow-2xl">
 <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Ajustes de lectura</h2><button type="button" aria-label="Cerrar ajustes" onClick={()=>setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200"><X className="h-5 w-5"/></button></div>
 <p className="mt-3 text-sm font-bold">Apariencia</p><div className="mt-2 grid grid-cols-3 gap-2">{themes.map(t=><button type="button" key={t.id} aria-pressed={prefs.theme===t.id} onClick={()=>save({...prefs,theme:t.id})} className={`rounded-xl border p-3 text-center ${prefs.theme===t.id?'ring-2 ring-[#C0392B]':'border-slate-200'}`} style={{background:t.background,color:t.color}}><span className="block font-serif text-xl font-bold">Aa</span><span className="text-xs font-semibold">{t.label}</span></button>)}</div>
 <p className="mt-4 text-sm font-bold">Tamaño del texto</p><div className="my-2 grid grid-cols-3 gap-2">{(['small','normal','large'] as const).map((size,i)=><button type="button" key={size} aria-pressed={prefs.size===size} onClick={()=>save({...prefs,size})} className={`min-h-10 rounded-lg border px-2 text-xs font-bold ${prefs.size===size?'border-[#C0392B] text-[#A93226]':'border-slate-200 text-slate-700'}`}>{['Pequeño','Mediano','Grande'][i]}</button>)}</div>
 <div className="mt-4"><BibleAudioSettings controlClass="bg-[#ffffff] text-slate-900 border-slate-200"/></div><p className="mt-2 text-xs text-slate-500">La apariencia se guarda para tus lecturas. La voz y la velocidad son las mismas que en la Biblia.</p>
 </div>}
 </div>
}
export default function PlanReaderFrame({userId,children}:{userId:string;children:ReactNode}){
 const {prefs}=usePlanReadingPreferences(userId)
 useLayoutEffect(()=>{
   const roots=[document.documentElement,document.body]
   const notify=()=>window.dispatchEvent(new Event('vida:plan-theme'))
   roots.forEach(root=>{root.dataset.planSurface=prefs.theme})
   const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
   const original=meta?.content
   if(meta)meta.content=getComputedStyle(document.body).backgroundColor
   notify()
   return ()=>{if(meta&&original!==undefined)meta.content=original;roots.forEach(root=>{delete root.dataset.planSurface});notify()}
 },[prefs.theme])
 return <main data-plan-theme={prefs.theme} data-plan-size={prefs.size} className="vida-plan-reader text-slate-900 mx-auto min-h-screen max-w-2xl bg-white px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] sm:px-6 sm:pt-7">
 <style>{`
 html[data-plan-surface],body[data-plan-surface]{background-color:var(--background);overscroll-behavior-y:none}
 body[data-plan-surface] > div:has(.vida-plan-reader),body[data-plan-surface] .flex-1:has(>.vida-plan-reader){background-color:var(--background)}
 body[data-plan-surface] .flex-1:has(>.vida-plan-reader){padding-bottom:0}
 .vida-plan-reader{min-height:100dvh}
 body[data-plan-surface] [data-bottom-nav-fixed]::after{content:"";position:absolute;inset:100% 0 auto;height:calc(100px + env(safe-area-inset-bottom));background:var(--background);pointer-events:none}
 .vida-plan-reader:not([data-plan-theme="claro"]) .vida-plan-streak{background:var(--streak)}
 [data-plan-surface="claro"]{--background:#fff;color-scheme:light}
 [data-plan-surface="sepia"]{--background:#efe5d0;color-scheme:light;--streak:#493927}
 [data-plan-surface="oscuro"]{--background:#020617;color-scheme:dark;--streak:linear-gradient(120deg,#213557,#101c35)}
 .vida-plan-reader[data-plan-theme="sepia"]{background:#efe5d0;color:#493824;--plan-paper:#eaddc5;--plan-ink:#493824;--plan-muted:#705e47;--plan-line:#d5c4a8;--plan-accent:#934038}
 .vida-plan-reader[data-plan-theme="oscuro"]{background:#020617;color:#e8e6df;--plan-paper:#111c33;--plan-ink:#e8e6df;--plan-muted:#c1c3c6;--plan-line:#30415e;--plan-accent:#f4ad94}
 .vida-plan-reader:not([data-plan-theme="claro"]) :is(.text-slate-950,.text-slate-900,.text-slate-800,.text-slate-700,[class~="text-[#171923]"],[class~="text-[#20232b]"]){color:var(--plan-ink)}
 .vida-plan-reader:not([data-plan-theme="claro"]) :is(.text-slate-600,.text-slate-500,.text-slate-400,[class~="text-[#8c6c39]"],[class~="text-[#705b3c]"]){color:var(--plan-muted)}
 .vida-plan-reader:not([data-plan-theme="claro"]) :is([class~="text-[#A93226]"],[class~="text-[#C0392B]"]){color:var(--plan-accent)}
 .vida-plan-reader:not([data-plan-theme="claro"]) :is(.border-slate-100,.border-slate-200,[class~="border-[#e5ded1]"],[class~="border-[#e3d9c6]"]){border-color:var(--plan-line)}
 .vida-plan-reader:not([data-plan-theme="claro"]) :is(.bg-slate-100,.bg-slate-50,.bg-white,[class~="bg-[#f6f3eb]"],[class~="bg-[#f8f5ef]"]){background-color:var(--plan-paper)}
 .vida-plan-reader[data-plan-size="small"] [data-plan-prose]{font-size:14px}
 .vida-plan-reader[data-plan-size="large"] [data-plan-prose]{font-size:19px}
 .vida-plan-reader[data-plan-theme="oscuro"] .text-emerald-800:not(.bg-emerald-100){color:#86efac}
 .vida-plan-reader[data-plan-theme="oscuro"] .bg-slate-900{background-color:#48515d}
 .vida-plan-reader[data-plan-theme="oscuro"] .vida-original-figure{mix-blend-mode:normal;color:#e0c698}
 .vida-plan-reader [role="dialog"]{color-scheme:light;background:#fff;color:#0f172a;--plan-ink:#0f172a;--plan-muted:#475569;--plan-paper:#fff;--plan-line:#e2e8f0;--plan-accent:#A93226}
 `}</style>
 {children}
 </main>
}
