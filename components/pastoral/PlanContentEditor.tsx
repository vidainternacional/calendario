'use client'
import PlanNote,{type CitationChoice} from './PlanNote'
import PlanIllustration from '@/components/biblia/PlanIllustration'
import {planFigures} from '@/lib/biblia/plan-figures'
import {BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses} from '@/lib/biblia/verse-compare'
import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowUp,GripVertical,Undo2,Redo2,ImagePlus,Plus,Trash2,Eye} from 'lucide-react'
import {planImageLayout,decodePlanBlocks,encodePlanBlocks,MAX_BLOCK_CONTENT,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {compressImage} from '@/components/pastoral/PlanArtFields'
import {OriginalFigure} from '@/components/biblia/MysteryBookReading'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
type Book=readonly [string,string]
const labels={heading:'Subtítulo',text:'Texto',image:'Ilustración',citation:'Pasaje bíblico'}
export default function PlanContentEditor({translation='spa_r09',reference='',question='',value,onChange,books,published=false}:{translation?:string;reference?:string;question?:string;value:string;onChange:(v:string)=>void;books:readonly Book[];published?:boolean}){
 const blocks=decodePlanBlocks(value)??(!value.trim()&&!published?[{kind:'text' as const,value:''}]:null)
 const [toolbar,setToolbar]=useState<HTMLDivElement|null>(null)
 const [active,activate]=useState(0)
 const splitRef=useRef<(()=>number|null)|null>(null)
 const canvas=useRef<HTMLDivElement>(null)
 const dragged=useRef<number|null>(null)
 const past=useRef<string[]>([]),future=useRef<string[]>([])
 const [history,setHistory]=useState({undo:false,redo:false})
 const refreshHistory=()=>setHistory({undo:past.current.length>0,redo:future.current.length>0})
 const undo=()=>{const prev=past.current.pop();if(prev===undefined)return;future.current.push(value);setTarget(null);insertRef.current=null;activate(0);onChange(prev);refreshHistory()}
 const redo=()=>{const next=future.current.pop();if(next===undefined)return;past.current.push(value);setTarget(null);insertRef.current=null;activate(0);onChange(next);refreshHistory()}
 const [preview,setPreview]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const [book,setBook]=useState('GEN'),[chapter,setChapter]=useState(1),[start,setStart]=useState(1),[end,setEnd]=useState(1),[target,setTarget]=useState<number|null>(null)
 const [choice,setChoice]=useState<CitationChoice>()

 const [counts,setCounts]=useState<Record<string,number>>({})
 const [verses,setVerses]=useState<number[]>([])
 const [retry,setRetry]=useState(0)
 const [rangeWarning,setRangeWarning]=useState('')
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
     if(chapter<1||chapter>count){setChoice(undefined);setChapter(1);setRangeWarning('Revisa el capítulo antes de insertar la cita.');return}
     const response=await fetch(bibleChapterUrl('spa_r09',book,chapter),{signal})
     const numbers=chapterContextVerses(await response.json()).map(v=>v.number)
     if(!numbers.length)throw new Error()
     if(!signal.aborted){
       setVerses(numbers)
       const want=choice
       if(want&&want.id===book&&want.chapter===chapter){
        if(numbers.includes(want.start)&&numbers.includes(want.end)&&want.end>=want.start){
         setStart(want.start);setEnd(want.end)
        }else{
         setStart(numbers[0]);setEnd(numbers[0]);setRangeWarning('Revisa el rango de la cita antes de insertarla.')
        }
       }else{setStart(numbers[0]);setEnd(numbers[0])}
     }
   }
   load().catch(()=>{if(!signal.aborted)setFailed(true)})
   return ()=>controller.abort()
 },[open,book,chapter,count,retry,choice])
 const resetRange=()=>{setRangeWarning('');setChoice(undefined);setVerses([]);setFailed(false)}
 const insertRef=useRef<((token:string)=>void)|null>(null)
 const commit=(next:PlanContentBlock[])=>{const encoded=encodePlanBlocks(next);if(encoded.length>MAX_BLOCK_CONTENT||!decodePlanBlocks(encoded)){setError('El contenido supera el límite o tiene un bloque inválido. Reduce el tamaño de las imágenes o del texto.');return}setError('');if(encoded===value)return;past.current.push(value);if(past.current.length>80)past.current.shift();future.current=[];onChange(encoded);refreshHistory()}
 const change=(i:number,p:Partial<PlanContentBlock>)=>{if(blocks)commit(blocks.map((b,j)=>i===j?{...b,...p}:b))}
 function add(kind:PlanContentBlock['kind']){
  if(!blocks)return
  setTarget(null)
  const next=blocks.slice(),current=next[active]
  const offset=current?.kind==='text'?splitRef.current?.():null
  let index=Math.min(active+1,next.length)
  if(current&&offset!=null&&offset<current.value.length){
   if(!offset)index=active
   else{
    const slice=(start:number,end:number)=>{
     let pos=0
     const runs=current.runs?.flatMap(([len,flags,size])=>{
      const n=Math.min(end,pos+len)-Math.max(start,pos)
      pos+=len
      return n>0?[[n,flags,size] as [number,number,number]]:[]
     })
     return {...current,value:current.value.slice(start,end),runs}
    }
    next.splice(active,1,slice(0,offset),slice(offset,current.value.length))
   }
  }
  next.splice(index,0,{kind,value:''})
  commit(next)
  activate(index)
  requestAnimationFrame(()=>{
   const element=canvas.current?.children[index]
   element?.scrollIntoView({block:'center'})
   element?.querySelector<HTMLElement>('[contenteditable],input:not([type=file]),summary,button:not([draggable])')?.focus({preventScroll:true})
  })
 }
 const move=(i:number,n:number)=>{setTarget(null);insertRef.current=null;if(!blocks||n<0||n>=blocks.length)return;const list=[...blocks];list.splice(n,0,...list.splice(i,1));activate(n);commit(list)}
 const insert=()=>{if(!blocks)return;if(![chapter,start,end].every(n=>Number.isInteger(n)&&n>=1&&n<=176)||end<start){setError('Verifica capítulo y versículos.');return}
 const name=books.find(b=>b[0]===book)?.[1];if(!name)return
 const token='[['+name+' '+chapter+':'+start+(start===end?'':'-'+end)+'|'+book+'|'+chapter+'|'+start+'|'+end+']]'
 if(target!==null&&blocks[target]?.kind==='text'){insertRef.current?.(token);insertRef.current=null}
 else if(target!==null&&blocks[target]?.kind==='citation')change(target,{value:token})
 else commit([...blocks,{kind:'citation',value:token}]);setTarget(null)
 }
 if(!blocks&&value.startsWith("VIDA_PLAN_BLOCKS_V1\n"))return <p role="alert" className="text-sm text-rose-700">El contenido estructurado no se pudo abrir; no se modificará automáticamente.</p>
 if(!blocks)return <div className="space-y-2"><textarea value={value} onChange={e=>onChange(e.target.value)} rows={7} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-900" placeholder="Escribe la enseñanza del día"/><button type="button" disabled={published} onClick={()=>commit([{kind:'text',value}])} className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-800"><Plus className="h-4 w-4"/>Editar como nota interactiva</button>{published&&<p className="text-xs text-slate-500">Vuelve a borrador antes de convertir una enseñanza publicada al formato interactivo.</p>}{error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}</div>
 if(published)return <div><p className="mb-2 text-xs text-slate-600">Vuelve a borrador para editar este contenido interactivo.</p><PlanBlocksReader blocks={blocks} userId="" planId="editor-preview"/></div>
 return <section className="min-w-0">
 <div className="sticky top-0 z-20 min-w-0 border-y border-slate-100 bg-white text-slate-900">
 <div aria-label="Agregar contenido" role="group" className="flex items-center justify-between gap-1 py-1">
 {!preview&&<details name="day-tools">
  <summary className="cursor-pointer list-none py-3 text-sm font-semibold">＋ Insertar</summary>
  <div className="absolute left-0 top-full z-30 grid min-w-44 rounded-b-xl bg-white p-2 shadow-lg">
  {(['text','heading','image','citation'] as const).map(kind=><button type="button" key={kind} disabled={busy} className="min-h-11 rounded-lg px-3 text-left text-sm text-slate-900 hover:bg-slate-100" onMouseDown={e=>e.preventDefault()} onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');add(kind)}}>+ {labels[kind]}</button>)}
  </div>
 </details>}
 <div ref={setToolbar} className="min-w-0"/>
 {!preview&&<details name="day-tools">
  <summary aria-label="Organizar contenido" className="cursor-pointer list-none px-2 py-2 font-bold">•••</summary>
  <div className="absolute right-0 top-full z-30 flex max-w-full flex-wrap items-center gap-2 rounded-b-xl bg-white p-2 text-slate-900 shadow-lg">
 {!preview&&<div className="flex items-center"><button type="button" disabled={busy||!history.undo} aria-label="Deshacer cambio del lienzo" onMouseDown={e=>e.preventDefault()} onClick={undo} className="grid size-10 place-items-center disabled:opacity-30"><Undo2 className="size-4"/></button><button type="button" disabled={busy||!history.redo} aria-label="Rehacer cambio del lienzo" onMouseDown={e=>e.preventDefault()} onClick={redo} className="grid size-10 place-items-center disabled:opacity-30"><Redo2 className="size-4"/></button></div>}
  <button type="button" disabled={busy} className="text-sm" onClick={()=>{const next=blocks.slice();next.splice(active+1,0,{...blocks[active]});commit(next)}}>Duplicar</button>
 {!preview&&blocks.map((_,i)=>active===i?<div key={i} className="ml-auto"><div className="flex gap-1">{[[i-1,ArrowUp,'Subir'],[i+1,ArrowDown,'Bajar']].map(([n,Icon,label])=>{const I=Icon as typeof ArrowUp;return <button key={String(label)} type="button" disabled={busy||Number(n)<0||Number(n)>=blocks.length} aria-label={String(label)} onClick={()=>move(i,Number(n))} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-30"><I className="h-4 w-4"/></button>})}<button type="button" aria-label="Eliminar bloque" disabled={busy} onClick={()=>{setTarget(null);insertRef.current=null;activate(Math.max(0,i-1));commit(blocks.length===1?[{kind:'text',value:''}]:blocks.filter((_,j)=>j!==i))}} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 text-rose-700"><Trash2 className="h-4 w-4"/></button></div></div>:null)}
  </div>
 </details>}
 <button type="button" aria-label={preview?'Editar':'Vista previa'} title={preview?'Editar':'Vista previa'} onClick={()=>{setTarget(null);setPreview(v=>!v)}} className="flex min-h-10 shrink-0 items-center gap-1 px-1 text-xs font-semibold text-[#A93226]"><Eye className="size-5"/><span className={preview?'':'hidden sm:inline'}>{preview?'Editar':'Vista previa'}</span></button>
 </div>
 </div>
 {preview?<div className="min-h-[60dvh]">
 {reference&&<p className="pt-4 text-center font-semibold">{reference}</p>}
 <PlanBlocksReader blocks={blocks} userId="" planId="editor-preview" defaultTranslationId={translation}/>
 {question&&<p className="whitespace-pre-wrap border-t border-slate-100 pt-4 font-serif text-xl">{question}</p>}
 </div>:<div data-plan-canvas ref={canvas} className="min-h-[60dvh] py-4" onPointerDown={e=>e.currentTarget.contains(e.target as Node)&&canvas.current?.parentElement?.querySelectorAll('details[name=day-tools]').forEach(el=>el.removeAttribute('open'))} onClick={e=>{if(e.target===e.currentTarget){const last=blocks.length-1;if(blocks[last]?.kind==='text')canvas.current?.lastElementChild?.querySelector<HTMLElement>('[contenteditable]')?.focus();else{commit([...blocks,{kind:'text',value:''}]);activate(blocks.length);requestAnimationFrame(()=>canvas.current?.lastElementChild?.querySelector<HTMLElement>('[contenteditable]')?.focus())}}}}>
 {blocks.map((b,i)=><div key={i} onFocusCapture={()=>activate(i)} onPointerDown={()=>activate(i)} tabIndex={b.kind==='image'?0:undefined} className="group/block relative min-w-0 space-y-2 py-2" onDragOver={e=>{if(dragged.current!==null)e.preventDefault()}} onDrop={e=>{if(dragged.current===null)return;e.preventDefault();const from=dragged.current;dragged.current=null;move(from,i)}}>
 {active===i&&blocks.length>1&&<div className="flex items-center justify-end gap-2 text-[10px] text-slate-500">
  <button type="button" draggable disabled={busy} title="Arrastrar bloque" aria-label="Arrastrar bloque" onDragStart={e=>{dragged.current=i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i))}} onDragEnd={()=>{dragged.current=null}} className="grid size-8 cursor-grab place-items-center"><GripVertical className="size-4"/></button>
  <label className="flex items-center gap-1">Posición<select disabled={busy} aria-label="Mover bloque a posición" value={i} onChange={e=>move(i,Number(e.target.value))} className="min-h-9 bg-white text-xs text-slate-700">{blocks.map((_,j)=><option key={j} value={j}>{j+1} de {blocks.length}</option>)}</select></label>
 </div>}
 {b.kind==='heading'?<input placeholder="Subtítulo" aria-label="Subtítulo" value={b.value} onChange={e=>change(i,{value:e.target.value})} className="w-full bg-white py-2 font-serif text-xl font-semibold text-slate-900"/>:b.kind==='text'?<PlanNote undo={undo} redo={redo} toolbar={active===i?toolbar:null} splitRef={splitRef} block={b} save={next=>change(i,next)} insertRef={insertRef} picker={hint=>{resetRange();if(hint){setChoice(hint);setBook(hint.id);setChapter(hint.chapter)}setTarget(i)}}/>:b.kind==='citation'?<button type="button" onClick={()=>{if(!open)resetRange();setTarget(i)}} className="min-h-10 text-sm font-bold text-[#A93226]">{b.value?b.value.split('|')[0].replace('[[',''):'Elegir pasaje bíblico'}</button>:<>
 <details hidden={active!==i&&!!b.value} className="rounded-lg bg-slate-50 p-2 text-slate-900">
  <summary className="cursor-pointer py-2 text-sm font-bold">Banco de ilustraciones SVG</summary>
  <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">{planFigures.map((figure,index)=>
   <button type="button" disabled={busy} key={index} onClick={e=>{change(i,{value:'vida-figure:'+index,caption:figure.alt});e.currentTarget.closest('details')?.removeAttribute('open')}} className="rounded-xl bg-white p-2 text-xs text-slate-900">
    <PlanIllustration index={index} title={figure.alt} className="mx-auto w-28 text-[#866038]"/>{figure.alt}
   </button>)}</div>
 </details>
 {b.value&&active===i&&<div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
  <label className="flex items-center gap-2">Ancho <input type="range" aria-label="Ancho de imagen" min="20" max="100" value={b.width??(b.imageSize==='small'?40:b.imageSize==='medium'?70:76)} onChange={e=>{
    const width=Number(e.target.value)
    change(i,{width,left:Math.max(0,Math.min(100-width,Math.round((b.left??12)+((b.width??(b.imageSize==='small'?40:b.imageSize==='medium'?70:76))-width)/2)))})
  }}/>{b.width??(b.imageSize==='small'?40:b.imageSize==='medium'?70:76)}%</label>
  <button type="button" onClick={()=>change(i,{width:undefined,left:undefined,align:undefined,imageSize:undefined})} className="min-h-10">Restablecer</button>
  <label>Tamaño <select aria-label="Tamaño de imagen" className="bg-white py-2 text-slate-900" value={b.width?'custom':b.imageSize??'large'} onChange={e=>change(i,{left:undefined,width:undefined,imageSize:e.target.value as 'small'|'medium'|'large'})}>
   <option value="custom" disabled>Personalizado</option><option value="small">Pequeña</option><option value="medium">Mediana</option><option value="large">Grande</option>
  </select></label>
 </div>}
 <div style={planImageLayout(b)} className={b.width?'w-full [&_svg]:w-full [&_img]:w-full [&_figure]:max-w-none':'w-full'}>
 {originalFigureIndex(b.value)!==null?<OriginalFigure index={originalFigureIndex(b.value)!}/>:b.value&&<img src={b.value} alt={b.caption||'Ilustración'} className="mx-auto max-h-40 object-contain"/>}
 </div>
 {active===i&&b.value&&<div className="flex items-center justify-center gap-2">
 <MoveImage i={i} b={b} place={(index,left,width)=>{
   const next=blocks.slice()
   next.splice(i,1);next.splice(index,0,{...b,left,width})
   activate(index);commit(next)
 }}/>
 {(['left','center','right'] as const).map((pos,k)=><button key={pos} type="button" className="min-h-10 px-1 text-xs text-slate-800" onClick={()=>change(i,b.width?{width:b.width,left:Math.round(k*(100-b.width)/2)}:{align:pos})}>{['Izq.','Centro','Der.'][k]}</button>)}
 </div>}
 <div hidden={active!==i&&!!b.value}><label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 text-xs font-bold"><ImagePlus className="h-4 w-4"/>{busy?'Preparando…':'Subir imagen'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} className="sr-only" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);try{change(i,{value:await compressImage(file)})}catch(err){setError(err instanceof Error?err.message:'No se pudo cargar la imagen')}finally{setBusy(false)}}}/></label><input aria-label="Descripción de la ilustración" value={b.caption??''} onChange={e=>change(i,{caption:e.target.value})} placeholder="Descripción opcional" className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900"/></div></>}
 {target===i&&<div role="dialog" aria-label="Elegir cita" className="fixed inset-x-3 top-[22dvh] z-[1100] mx-auto max-h-[65dvh] max-w-md space-y-2 overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-2xl ring-1 ring-slate-200"><label className="block text-xs font-bold">Libro<select value={book} onChange={e=>{resetRange();setBook(e.target.value);setChapter(1)}} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">{books.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><div className="grid grid-cols-3 gap-1">
 {([
   ['Capítulo',chapter,Array.from({length:count??0},(_,i)=>i+1),(n:number)=>{resetRange();setChapter(n)}],
   ['Desde',start,verses,(n:number)=>{setStart(n);setEnd(Math.max(n,end))}],
   ['Hasta',end,verses.filter(n=>n>=start),setEnd]
 ] as const).map(([label,n,options,set])=><label key={label} className="text-xs">{label}
   <select disabled={!options.length} value={n} onChange={e=>set(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">
     {options.map(v=><option key={v} value={v}>{v}</option>)}
   </select>
 </label>)}</div>
 {rangeWarning&&<p role="alert" className="text-xs text-amber-800">{rangeWarning}</p>}
 {failed?<button type="button" onClick={()=>{resetRange();setRetry(r=>r+1)}} className="text-sm text-rose-700">No se pudo cargar el pasaje. Reintentar</button>:!verses.length&&<p role="status">Cargando pasaje…</p>}
 <div className="flex gap-2"><button type="button" disabled={!verses.length} onClick={insert} className="min-h-10 rounded-lg bg-[#C0392B] px-3 text-xs font-bold text-[#ffffff]">Insertar</button><button type="button" onClick={()=>setTarget(null)} className="text-xs font-bold">Cancelar</button></div></div>}
 </div>)}
 </div>}
 {error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}
 </section>
}

function MoveImage({i,b,place}:{i:number;b:PlanContentBlock;place:(index:number,left:number,width:number)=>void}){
 const drag=useRef<{x:number;y:number;left:number;width:number}|null>(null)
 return <button type="button" className="min-h-11 touch-none select-none rounded-full bg-slate-100 px-4 text-xs font-semibold text-slate-900"
 onPointerDown={e=>{
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={x:e.clientX,y:e.clientY,left:b.left??(b.align==='left'?0:b.align==='right'?24:12),width:b.width??(b.imageSize==='small'?40:b.imageSize==='medium'?70:76)}
 }} onPointerMove={e=>{
  const start=drag.current,root=e.currentTarget.closest<HTMLElement>("[data-plan-canvas]")
  if(!start||!root)return
  const figure=e.currentTarget.parentElement?.previousElementSibling as HTMLElement|null
  if(figure)figure.style.transform='translate('+(e.clientX-start.x)+'px,'+(e.clientY-start.y)+'px)'
 }} onPointerCancel={e=>{
  drag.current=null
  const figure=e.currentTarget.parentElement?.previousElementSibling as HTMLElement|null
  if(figure)figure.style.transform=''
 }} onPointerUp={e=>{
  const start=drag.current,root=e.currentTarget.closest<HTMLElement>("[data-plan-canvas]")
  drag.current=null
  const figure=e.currentTarget.parentElement?.previousElementSibling as HTMLElement|null
  if(figure)figure.style.transform=''
  if(!start||!root)return
  const left=Math.max(0,Math.min(100-start.width,Math.round(start.left+(e.clientX-start.x)*100/root.clientWidth)))
  const y=e.clientY-start.y+root.children[i].getBoundingClientRect().top+root.children[i].clientHeight/2
  const index=Array.from(root.children).filter((el,j)=>j!==i&&el.getBoundingClientRect().top+el.clientHeight/2<y).length
  place(index,left,start.width)
 }}>⠿ Mover imagen</button>
}
