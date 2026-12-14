'use client'
import {BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses} from '@/lib/biblia/verse-compare'
import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowUp,BookOpen,ImagePlus,Plus,Trash2,Eye} from 'lucide-react'
import {decodePlanBlocks,encodePlanBlocks,MAX_BLOCK_CONTENT,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {compressImage} from '@/components/pastoral/PlanArtFields'
import {OriginalFigure} from '@/components/biblia/MysteryBookReading'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
type Book=readonly [string,string]
const labels={heading:'Subtítulo',text:'Texto',image:'Ilustración',citation:'Pasaje bíblico'}
export default function PlanContentEditor({value,onChange,books,published=false}:{value:string;onChange:(v:string)=>void;books:readonly Book[];published?:boolean}){
 const blocks=decodePlanBlocks(value)??(!value.trim()&&!published?[{kind:'text' as const,value:''}]:null)
 const [preview,setPreview]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const [book,setBook]=useState('GEN'),[chapter,setChapter]=useState(1),[start,setStart]=useState(1),[end,setEnd]=useState(1),[target,setTarget]=useState<number|null>(null)
 const [counts,setCounts]=useState<Record<string,number>>({})
 const [verses,setVerses]=useState<number[]>([])
 const [retry,setRetry]=useState(0)
 const [failed,setFailed]=useState(false)
 const open=target!==null
 const count=counts[book]
 useEffect(()=>{
   if(!open)return
   const controller=new AbortController()
   const {signal}=controller
   async function load(){
     if(!count){
       const response=await fetch(BIBLE_SOURCE_API+'/spa_r09/books.json',{signal})
       const data:{books:{id:string;numberOfChapters:number}[]}=await response.json()
       const catalog=Object.fromEntries(data.books.map(b=>[b.id,b.numberOfChapters]))
       if(!catalog[book])throw new Error()
       if(!signal.aborted)setCounts(catalog)
       return
     }
     const response=await fetch(bibleChapterUrl('spa_r09',book,chapter),{signal})
     const numbers=chapterContextVerses(await response.json()).map(v=>v.number)
     if(!numbers.length)throw new Error()
     if(!signal.aborted){
       setVerses(numbers)
       setStart(numbers[0])
       setEnd(numbers[0])
     }
   }
   load().catch(()=>{if(!signal.aborted)setFailed(true)})
   return ()=>controller.abort()
 },[open,book,chapter,count,retry])
 const resetRange=()=>{setVerses([]);setFailed(false)}
 const selection=useRef<Record<number,{start:number;end:number}>>({})
 const commit=(next:PlanContentBlock[])=>{const encoded=encodePlanBlocks(next);if(encoded.length>MAX_BLOCK_CONTENT||!decodePlanBlocks(encoded)){setError('El contenido supera el límite o tiene un bloque inválido. Reduce el tamaño de las imágenes o del texto.');return}setError('');onChange(encoded)}
 const change=(i:number,p:Partial<PlanContentBlock>)=>{if(blocks)commit(blocks.map((b,j)=>i===j?{...b,...p}:b))}
 const add=(kind:PlanContentBlock['kind'])=>{if(blocks)commit([...blocks,{kind,value:''}])}
 const move=(i:number,n:number)=>{setTarget(null);selection.current={};if(!blocks||n<0||n>=blocks.length)return;const list=[...blocks];[list[i],list[n]]=[list[n],list[i]];commit(list)}
 const insert=()=>{if(!blocks)return;if(![chapter,start,end].every(n=>Number.isInteger(n)&&n>=1&&n<=176)||end<start){setError('Verifica capítulo y versículos.');return}
 const name=books.find(b=>b[0]===book)?.[1];if(!name)return
 const token='[['+name+' '+chapter+':'+start+(start===end?'':'-'+end)+'|'+book+'|'+chapter+'|'+start+'|'+end+']]'
 if(target!==null&&blocks[target]?.kind==='text'){const b=blocks[target],s=selection.current[target]??{start:b.value.length,end:b.value.length};change(target,{value:b.value.slice(0,s.start)+token+b.value.slice(s.end)})}
 else if(target!==null&&blocks[target]?.kind==='citation')change(target,{value:token})
 else commit([...blocks,{kind:'citation',value:token}]);setTarget(null)
 }
 if(!blocks&&value.startsWith("VIDA_PLAN_BLOCKS_V1\n"))return <p role="alert" className="text-sm text-rose-700">El contenido estructurado no se pudo abrir; no se modificará automáticamente.</p>
 if(!blocks)return <div className="space-y-2"><textarea value={value} onChange={e=>onChange(e.target.value)} rows={7} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-900" placeholder="Escribe la enseñanza del día"/><button type="button" disabled={published} onClick={()=>commit([{kind:'text',value}])} className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-800"><Plus className="h-4 w-4"/>Usar editor de enseñanza por bloques</button>{published&&<p className="text-xs text-slate-500">Vuelve a borrador antes de convertir una enseñanza publicada al formato interactivo.</p>}{error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}</div>
 if(published)return <div><p className="mb-2 text-xs text-slate-600">Vuelve a borrador para editar este contenido interactivo.</p><PlanBlocksReader blocks={blocks} userId="" planId="editor-preview"/></div>
 return <section className="space-y-3 rounded-xl border border-slate-200 p-3">
 <div className="flex items-center justify-between"><p className="text-sm font-bold text-slate-900">Enseñanza interactiva</p><button type="button" onClick={()=>setPreview(v=>!v)} className="flex min-h-10 items-center gap-1 text-xs font-bold text-[#A93226]"><Eye className="h-4 w-4"/>{preview?'Editar':'Vista previa'}</button></div>
 {preview?<PlanBlocksReader blocks={blocks} userId="" planId="editor-preview"/>:<>
 {blocks.map((b,i)=><div key={i} className="space-y-2 rounded-xl border border-slate-200 p-2">
 <div className="flex items-center justify-between gap-1"><span className="text-xs font-bold text-slate-700">{i+1}. {labels[b.kind]}</span><div className="flex gap-1">{[[i-1,ArrowUp,'Subir'],[i+1,ArrowDown,'Bajar']].map(([n,Icon,label])=>{const I=Icon as typeof ArrowUp;return <button key={String(label)} type="button" disabled={busy||Number(n)<0||Number(n)>=blocks.length} aria-label={String(label)} onClick={()=>move(i,Number(n))} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-30"><I className="h-4 w-4"/></button>})}<button type="button" aria-label="Eliminar bloque" disabled={busy} onClick={()=>{setTarget(null);selection.current={};commit(blocks.length===1?[{kind:'text',value:''}]:blocks.filter((_,j)=>j!==i))}} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-rose-700"><Trash2 className="h-4 w-4"/></button></div></div>
 {b.kind==='heading'?<input aria-label="Subtítulo" value={b.value} onChange={e=>change(i,{value:e.target.value})} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900"/>:b.kind==='text'?<><textarea aria-label="Texto del bloque" rows={5} value={b.value} onSelect={e=>{selection.current[i]={start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd}}} onChange={e=>change(i,{value:e.target.value})} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm leading-6 text-slate-900"/><button type="button" onClick={()=>{if(!open)resetRange();setTarget(i)}} className="flex min-h-10 items-center gap-1 text-xs font-bold text-[#A93226]"><BookOpen className="h-4 w-4"/>Insertar cita en el texto</button></>:b.kind==='citation'?<button type="button" onClick={()=>{if(!open)resetRange();setTarget(i)}} className="min-h-10 text-sm font-bold text-[#A93226]">{b.value?b.value.split('|')[0].replace('[[',''):'Elegir pasaje bíblico'}</button>:<>
 {originalFigureIndex(b.value)!==null?<OriginalFigure index={originalFigureIndex(b.value)!}/>:b.value&&<img src={b.value} alt={b.caption||'Ilustración'} className="mx-auto max-h-40 object-contain"/>}
 <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 text-xs font-bold"><ImagePlus className="h-4 w-4"/>{busy?'Preparando…':'Cargar imagen / vector PNG'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} className="sr-only" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);try{change(i,{value:await compressImage(file)})}catch(err){setError(err instanceof Error?err.message:'No se pudo cargar la imagen')}finally{setBusy(false)}}}/></label><input aria-label="Descripción de la ilustración" value={b.caption??''} onChange={e=>change(i,{caption:e.target.value})} placeholder="Descripción opcional" className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900"/></>}
 {target===i&&<div className="space-y-2 rounded-lg bg-slate-50 p-2"><label className="block text-xs font-bold">Libro<select value={book} onChange={e=>{resetRange();setBook(e.target.value);setChapter(1)}} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">{books.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><div className="grid grid-cols-3 gap-1">
 {([
   ['Capítulo',chapter,Array.from({length:count??0},(_,i)=>i+1),(n:number)=>{resetRange();setChapter(n)}],
   ['Desde',start,verses,(n:number)=>{setStart(n);setEnd(Math.max(n,end))}],
   ['Hasta',end,verses.filter(n=>n>=start),setEnd]
 ] as const).map(([label,n,options,set])=><label key={label} className="text-xs">{label}
   <select disabled={!options.length} value={n} onChange={e=>set(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">
     {options.map(v=><option key={v} value={v}>{v}</option>)}
   </select>
 </label>)}</div>
 {failed?<button type="button" onClick={()=>{resetRange();setRetry(r=>r+1)}} className="text-sm text-rose-700">No se pudo cargar el pasaje. Reintentar</button>:!verses.length&&<p role="status">Cargando pasaje…</p>}
 <div className="flex gap-2"><button type="button" disabled={!verses.length} onClick={insert} className="min-h-10 rounded-lg bg-[#C0392B] px-3 text-xs font-bold text-[#ffffff]">Insertar</button><button type="button" onClick={()=>setTarget(null)} className="text-xs font-bold">Cancelar</button></div></div>}
 </div>)}
 <details className="rounded-xl border border-slate-200 p-2"><summary className="cursor-pointer py-2 text-sm font-bold">+ Agregar contenido</summary><div className="grid grid-cols-2 gap-2">{(['heading','text','image','citation'] as const).map(kind=><button key={kind} type="button" disabled={busy} onClick={()=>add(kind)} className="min-h-10 rounded-lg border border-slate-200 text-xs font-bold">{labels[kind]}</button>)}</div></details></>}
 {error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}
 </section>
}
