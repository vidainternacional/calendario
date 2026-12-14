'use client'
import {useEffect,useState} from 'react'
import {ExternalLink} from 'lucide-react'
export default function PlanFullBookReader({pdfUrl,userId,bookId,series}:{pdfUrl:string;userId:string;bookId:string;series:boolean}){
 const [page,setPage]=useState(1),[draft,setDraft]=useState('1')
 const key='vida-libro-pagina:'+userId+':'+bookId
 useEffect(()=>{try{const n=Number(localStorage.getItem(key));if(Number.isInteger(n)&&n>0&&(!series||n<=154)){setPage(n);setDraft(String(n))}}catch{}},[key,series])
 const go=(n:number)=>{if(!Number.isInteger(n)||n<1||(series&&n>154))return;setPage(n);setDraft(String(n));try{localStorage.setItem(key,String(n))}catch{}}
 const src=pdfUrl+'#page='+page+'&view=FitH'
 return <section className="space-y-3 py-4">
  {series&&<div className="flex flex-wrap justify-center gap-2">{[[1,'Inicio'],[15,'El misterio'],[79,'Nuevo nacimiento'],[123,'Padre e hijos']].map(([n,label])=><button key={n} type="button" onClick={()=>go(Number(n))} className="min-h-10 rounded-full border border-slate-200 px-3 text-xs font-bold text-slate-800">{label}</button>)}</div>}
  <form onSubmit={e=>{e.preventDefault();go(Number(draft))}} className="flex items-center justify-center gap-2"><label className="text-sm font-semibold text-slate-700" htmlFor="pagina-libro">Página</label><input id="pagina-libro" type="number" min={1} max={series?154:undefined} value={draft} onChange={e=>setDraft(e.target.value)} className="h-10 w-20 rounded-lg border border-slate-200 bg-white px-2 text-center text-sm text-slate-900"/><button type="submit" className="min-h-10 rounded-lg bg-[#C0392B] px-4 text-xs font-bold text-[#ffffff]">Ir</button></form>
  <iframe key={src} title="Lectura del libro completo" src={src} referrerPolicy="no-referrer" className="h-[66vh] min-h-[320px] w-full rounded-xl border border-slate-200"/>
  <p className="text-center text-xs leading-5 text-slate-500">El visor depende del navegador. Si tu dispositivo no muestra todas las páginas, usa el acceso alternativo.</p><a href={src} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-center gap-2 text-xs font-bold text-[#A93226]">Abrir en visor PDF <ExternalLink className="h-4 w-4"/></a>
 </section>
}
