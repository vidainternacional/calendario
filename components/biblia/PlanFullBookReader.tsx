'use client'
import {useEffect,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight,ExternalLink,BookOpen} from 'lucide-react'
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion'
export default function PlanFullBookReader({pdfUrl,userId,bookId,series}:{pdfUrl:string;userId:string;bookId:string;series:boolean}){
 const [page,setPage]=useState(1),[draft,setDraft]=useState('1'),[direction,setDirection]=useState(1)
 const touch=useRef<{x:number;y:number}|null>(null)
 const reduced=useReducedMotion()
 const key='vida-libro-pagina:'+userId+':'+bookId
 useEffect(()=>{try{const n=Number(localStorage.getItem(key));if(Number.isInteger(n)&&n>0&&(!series||n<=154)){setPage(n);setDraft(String(n))}}catch{}},[key,series])
 const go=(n:number)=>{if(!Number.isInteger(n)||n<1||(series&&n>154)||n===page)return;setDirection(n>page?1:-1);setPage(n);setDraft(String(n));try{localStorage.setItem(key,String(n))}catch{}}
 const src=pdfUrl+'#page='+page+'&view=FitH&toolbar=0'
 return <section className="space-y-3 py-4" aria-label="Visor del libro">
  {series&&<div className="flex flex-wrap justify-center gap-1.5">{[[1,'Inicio'],[15,'El misterio'],[79,'Nuevo nacimiento'],[123,'Padre e hijos']].map(([n,label])=><button key={n} type="button" onClick={()=>go(Number(n))} className="min-h-9 rounded-full border border-slate-200 px-3 text-xs font-bold text-slate-700">{label}</button>)}</div>}
  <div className="overflow-hidden rounded-2xl border border-[#ded4c2] bg-[#f4efe4] p-1.5 shadow-sm">
   <div className="relative overflow-hidden rounded-lg bg-[#fffdf8]">
    <AnimatePresence initial={false} mode="wait" custom={direction}>
      <motion.div key={page} custom={direction} variants={{enter:(d:number)=>({opacity:reduced?1:0,x:reduced?0:d*22,rotateY:reduced?0:d*-6}),active:{opacity:1,x:0,rotateY:0},exit:(d:number)=>({opacity:reduced?1:0,x:reduced?0:d*-18,rotateY:reduced?0:d*4})}} initial="enter" animate="active" exit="exit" transition={{duration:reduced?0:0.19}} style={{transformOrigin:direction>0?'left center':'right center'}}>
       <iframe title={'Libro original · página '+page} src={src} referrerPolicy="no-referrer" className="h-[62vh] min-h-[320px] w-full border-0"/>
      </motion.div>
    </AnimatePresence>
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-[#b6a382]/25 to-transparent"/>
   </div>
   <nav aria-label="Pasar páginas" className="mt-1 flex touch-pan-y items-center justify-between gap-2 px-2 py-2 text-slate-800" onTouchStart={e=>{const t=e.touches[0];if(t)touch.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{const start=touch.current,t=e.changedTouches[0];touch.current=null;if(!start||!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)go(page+(dx<0?1:-1))}} onTouchCancel={()=>{touch.current=null}}>
    <button type="button" aria-label="Página anterior" disabled={page<=1} onClick={()=>go(page-1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#d5c9b6] bg-[#fffdf8] text-slate-800 disabled:opacity-35"><ChevronLeft className="h-5 w-5"/></button>
    <div className="flex min-w-0 flex-1 flex-col items-center text-center"><BookOpen aria-hidden="true" className="mb-0.5 h-4 w-4 text-[#947548]"/><p className="text-sm font-bold tabular-nums">Página {page}{series?' de 154':''}</p><p className="text-[10px] text-slate-600">Desliza aquí para hojear</p></div>
    <button type="button" aria-label="Página siguiente" disabled={series&&page>=154} onClick={()=>go(page+1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#d5c9b6] bg-[#fffdf8] text-slate-800 disabled:opacity-35"><ChevronRight className="h-5 w-5"/></button>
   </nav>
  </div>
  <form onSubmit={e=>{e.preventDefault();go(Number(draft))}} className="flex items-center justify-center gap-2">
   <label className="text-xs font-semibold text-slate-700" htmlFor="pagina-libro">Ir a página</label>
   <input id="pagina-libro" type="number" min={1} max={series?154:undefined} value={draft} onChange={e=>setDraft(e.target.value)} className="h-10 w-20 rounded-lg border border-slate-200 bg-white px-2 text-center text-sm text-slate-900"/>
   <button type="submit" className="min-h-10 rounded-lg bg-[#C0392B] px-4 text-xs font-bold text-[#ffffff]">Ir</button>
  </form>
  <a href={pdfUrl+'#page='+page} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-center gap-2 text-xs font-bold text-[#A93226]">Abrir PDF original en el visor del dispositivo <ExternalLink className="h-4 w-4"/></a>
  <p className="text-center text-[11px] leading-5 text-slate-500">Las flechas y los gestos de la franja inferior cambian la página solicitada al visor nativo. Algunos navegadores móviles no respetan el salto de página; en ese caso abre el PDF original.</p>
 </section>
}
