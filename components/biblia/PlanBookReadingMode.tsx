'use client'
import {useEffect,useState,type ReactNode} from 'react'
import {BookOpen,FileText,Upload,ExternalLink} from 'lucide-react'
import type {bookReadingPages} from '@/lib/biblia/reading-plan-book-pages'
type Source=NonNullable<ReturnType<typeof bookReadingPages>>
type LocalBook={name:string;url:string}
const localBooks=new Map<string,LocalBook>()
export default function PlanBookReadingMode({source,userId,children}:{source:Source|null;userId:string;children:ReactNode}){
 const [mode,setMode]=useState<'guided'|'complete'>('guided')
 const [book,setBook]=useState<LocalBook|null>(null)
 const [error,setError]=useState('')
 const key=source?userId+':'+source.isbn:''
 useEffect(()=>{
   if(!key)return
   setBook(localBooks.get(key)??null)
   try{setMode(sessionStorage.getItem('vida-plan-book-mode:'+key)==='complete'?'complete':'guided')}catch{}
 },[key])
 if(!source)return <>{children}</>
 const changeMode=(next:'guided'|'complete')=>{setMode(next);try{sessionStorage.setItem('vida-plan-book-mode:'+key,next)}catch{}}
 const from=source.from,to=source.to
 const choose=(file?:File)=>{
   if(!file)return
   if(!(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf'))){setError('Selecciona un archivo PDF.');return}
   const previous=localBooks.get(key);if(previous)URL.revokeObjectURL(previous.url)
   const next={name:file.name,url:URL.createObjectURL(file)}
   localBooks.set(key,next);setBook(next);setError('')
 }
 const url=book?`${book.url}#page=${from}&view=FitH`:''
 return <div className="space-y-3">
  <div role="group" aria-label="Modalidad de lectura" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
    {([['guided','Estudio guiado',BookOpen],['complete','Lectura completa',FileText]] as const).map(([value,label,Icon])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>changeMode(value)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold ${mode===value?'bg-white text-slate-900 shadow-sm':'text-slate-600'}`}><Icon className="h-4 w-4 shrink-0"/>{label}</button>)}
  </div>
  {mode==='guided'?<>{children}<p className="text-xs leading-5 text-slate-500">Lectura complementaria: {source.title}, pp. {from}–{to}.</p></>:<div className="space-y-3">
    <div><p className="text-[10px] font-bold uppercase tracking-wide text-[#A93226]">Lee el libro original</p><h2 className="mt-1 text-xl font-bold text-slate-950">Páginas {from}–{to}</h2><p className="mt-1 text-sm text-slate-600">{source.title} · {source.author} · {to-from+1} {to===from?'página':'páginas'}</p></div>
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" aria-label={`Tramo asignado hasta la página ${to} de ${source.totalPages}`}><div className="h-full rounded-full bg-[#963b19]" style={{width:`${Math.round(to/source.totalPages*100)}%`}}/></div>
    <p className="text-sm leading-6 text-slate-700">Lee estas páginas completas en tu ejemplar, sin sustituirlas por el devocional. Después, vuelve a la pregunta de reflexión y marca la lectura del día. Se mantiene el mismo progreso en ambas modalidades.</p>
    <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-slate-800"><Upload className="h-4 w-4"/>{book?'Cambiar mi ejemplar PDF':'Abrir mi ejemplar PDF'}<input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={e=>choose(e.target.files?.[0])}/></label>
    {error&&<p role="alert" className="text-xs text-red-700">{error}</p>}
    {book&&<div className="space-y-2"><p className="truncate text-xs text-slate-500">{book.name}</p><iframe key={url} title="Ejemplar personal del libro" src={url} className="h-[52vh] min-h-60 w-full rounded-xl border border-slate-200"/><a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-center gap-2 text-xs font-semibold text-[#A93226]">Abrir en el visor del dispositivo <ExternalLink className="h-4 w-4"/></a><p className="text-[11px] leading-5 text-slate-500">Si el visor no salta a la página, selecciona manualmente la página {from}.</p></div>}
    <p className="text-[11px] leading-5 text-slate-500">Tu PDF se abre localmente, no se sube a VIDA. Usa un ejemplar autorizado (ISBN {source.isbn}). También puedes leer tu ejemplar físico.</p>
  </div>}
 </div>
}
