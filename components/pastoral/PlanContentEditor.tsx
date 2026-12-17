'use client'
import {MoveImage,layout,spring} from './CanvasTools'
import PlanNote,{type CitationChoice} from './PlanNote'
import {ArtLibrary} from './PlanMediaTools'
import {planFigures} from '@/lib/biblia/plan-figures'
import {BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses} from '@/lib/biblia/verse-compare'
import {useEffect,useId,useRef,useState} from 'react'
import {ArrowDown,ArrowUp,Copy,Type,Palette,Layers,AlignLeft,AlignRight,AlignCenter,Pencil,Undo2,Redo2,Plus,Trash2,Eye} from 'lucide-react'
import {PLAN_PAPER,planPaperStyle,type PlanPaper,planImageLayout,decodePlanBlocks,encodePlanBlocks,MAX_BLOCK_CONTENT,originalFigureIndex,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {compressImage} from '@/components/pastoral/PlanArtFields'
import PlanIllustration from '@/components/biblia/PlanIllustration'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
type Book=readonly [string,string]
const labels={heading:'Subtítulo',text:'Texto',image:'Ilustración',citation:'Pasaje bíblico'}
export default function PlanContentEditor({translation='spa_r09',reference='',question='',value,onChange,books,published=false}:{translation?:string;reference?:string;question?:string;value:string;onChange:(v:string)=>void;books:readonly Book[];published?:boolean}){
 const blocks=decodePlanBlocks(value)??(!value.trim()&&!published?[{kind:'text' as const,value:''}]:null)
 const panelId=useId()
 const [toolbar,setToolbar]=useState<HTMLDivElement|null>(null)
 const [active,activate]=useState(0)
 const [panel,setPanel]=useState<'paper'|'text'|'image'|'layout'|'page'|null>('text')
 const splitRef=useRef<(()=>number|null)|null>(null)
 const canvas=useRef<HTMLDivElement>(null)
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
 useEffect(()=>{
  if(!open)return
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopImmediatePropagation();setTarget(null)}}
  window.addEventListener('keydown',escape,true)
  return ()=>window.removeEventListener('keydown',escape,true)
 },[open])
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
 const sheet=blocks?.find(b=>b.paper||b.paperColors)
 const paper=sheet?.paper,paperColors=sheet?.paperColors
 const commit=(next:PlanContentBlock[],appearance:{paper?:PlanPaper;paperColors?:string[]}={paper,paperColors})=>{
 const encoded=encodePlanBlocks(next.map(({paper:_paper,paperColors:_colors,...block},i)=>i===0?{...block,...appearance}:block));if(encoded.length>MAX_BLOCK_CONTENT||!decodePlanBlocks(encoded)){setError('El contenido supera el límite o tiene un bloque inválido. Reduce el tamaño de las imágenes o del texto.');return}setError('');if(encoded===value)return;past.current.push(value);if(past.current.length>80)past.current.shift();future.current=[];onChange(encoded);refreshHistory()}
 const change=(i:number,p:Partial<PlanContentBlock>)=>{if(blocks)commit(blocks.map((b,j)=>i===j?{...b,...p}:b))}
 function add(kind:PlanContentBlock['kind'],value='',caption?:string){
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
  next.splice(index,0,{kind,value,caption,...(kind==='image'?{width:76,left:12}:{})})
  commit(next)
  activate(index)
  requestAnimationFrame(()=>{
   const element=canvas.current?.children[index]
   element?.scrollIntoView({block:'center'})
   if(kind==='image'){(element as HTMLElement)?.focus({preventScroll:true});return}
   element?.querySelector<HTMLElement>('[contenteditable],input:not([type=file]),summary,button:not([draggable])')?.focus({preventScroll:true})
  })
 }
 async function upload(file:File,replace=false){
  setBusy(true)
  try{const value=await compressImage(file);if(replace)change(active,{value,caption:''});else add('image',value)}catch(err){setError(err instanceof Error?err.message:'No se pudo cargar la imagen')}finally{setBusy(false)}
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
 const removeActive=()=>{setTarget(null);insertRef.current=null;activate(Math.max(0,active-1));commit(blocks.length===1?[{kind:'text',value:''}]:blocks.filter((_,j)=>j!==active))}
 const current=blocks[active]??blocks[0]
 const {width,left}=layout(current)
 const toolGroup=panel==='image'||panel==='layout'?'page':panel
 const row="grid grid-cols-9 items-center bg-white text-slate-800 [&>button]:grid [&>button]:h-10 [&>button]:place-items-center [&>button:disabled]:opacity-30 [&>button:hover]:bg-slate-100"
 return <section className="min-w-0">
 <div className="sticky top-0 z-20 min-w-0 border-y border-slate-100 bg-white text-slate-900">
 <div role="group" aria-label="Herramientas del día" className="pastoral-tool-dock flex w-full items-center gap-2 p-2">
 {!preview&&<div className="flex min-w-0 flex-1 items-stretch gap-1 rounded-full border border-slate-200 bg-white p-1">
 {([['paper','Fondos',Palette],['text','Texto',Type],['page','Capas',Layers]] as const).map(([id,label,Icon])=>
 <button key={id} type="button" aria-label={label} aria-expanded={toolGroup===id} aria-pressed={toolGroup===id} aria-controls={panelId} onMouseDown={e=>e.preventDefault()} onClick={()=>setPanel(toolGroup===id?null:id)} className="flex min-h-10 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-0.5 text-slate-600 aria-expanded:bg-indigo-50 aria-expanded:text-indigo-700"><Icon size={18}/><small className="text-[10px] font-bold">{label}</small></button>)}
 </div>}
 <button type="button" aria-label={preview?'Editar':'Vista previa'} title={preview?'Editar':'Vista previa'} onClick={()=>{setTarget(null);setPreview(v=>!v)}} className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-[#A93226]">{preview?<Pencil size={18}/>:<Eye size={18}/>}</button>
 </div>
 {!preview&&<div id={panelId} hidden={!panel&&target===null} className="max-h-[min(36dvh,15rem)] overflow-y-auto border-t border-slate-100 px-2">
 {toolGroup==='page'&&<div role="group" aria-label="Herramientas de capas" className="flex flex-wrap gap-1 border-b border-slate-100 p-1">
 {([['page','Capas'],['image','Imagen'],['layout','Márgenes']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={panel===id} className="min-h-10 rounded-full px-3 text-xs font-bold aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700" onClick={()=>setPanel(id)}>{label}</button>)}
 </div>}
 {panel==='paper'&&<div className="space-y-2 p-2">
 <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Fondos del documento</p>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
 {(Object.keys(PLAN_PAPER) as PlanPaper[]).map(key=><button key={key} type="button" aria-pressed={!paperColors&&(paper??'blanco')===key} onClick={()=>commit(blocks,{paper:key})} className="min-h-12 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 aria-pressed:ring-2 aria-pressed:ring-indigo-600" style={PLAN_PAPER[key].style}>{PLAN_PAPER[key].label}</button>)}
 </div>
 <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-700">
 <label className="flex min-h-10 items-center gap-1">Color inicial<input type="color" aria-label="Color inicial del papel" value={paperColors?.[0]??'#aa7a4b'} onChange={e=>commit(blocks,{paperColors:paperColors?.[1]?[e.target.value,paperColors[1]]:[e.target.value]})}/></label>
 <label className="flex min-h-10 items-center gap-1"><input type="checkbox" checked={paperColors?.length===2} onChange={e=>commit(blocks,{paperColors:e.target.checked?[paperColors?.[0]??'#aa7a4b','#738cca']:[paperColors?.[0]??'#aa7a4b']})}/>Degradado</label>
 {paperColors?.length===2&&<label className="flex min-h-10 items-center gap-1">Color final<input type="color" aria-label="Color final del papel" value={paperColors[1]} onChange={e=>commit(blocks,{paperColors:[paperColors[0],e.target.value]})}/></label>}
 <p className="basis-full text-slate-500">Los colores se suavizan para que el texto sea fácil de leer.</p>
 </div> </div>}
 <div hidden={panel!=='text'}>
 <div ref={setToolbar} className={row}/>
 {current.kind!=='text'&&<p className="p-2 text-xs text-slate-600">Selecciona un bloque de texto para aplicar formato.</p>}
 <div role="group" aria-label="Agregar contenido" className="flex flex-wrap gap-1 p-1">
 {(['text','heading','citation'] as const).map(kind=><button type="button" key={kind} disabled={busy} className="min-h-10 rounded-lg px-2 text-xs font-semibold hover:bg-slate-100" onClick={()=>add(kind)}>+ {labels[kind]}</button>)}
 </div>
 </div>
 {panel==='image'&&<div className="flex flex-wrap items-center gap-1 p-1">
 <ArtLibrary docked label="Insertar imagen" onChoose={index=>add('image','vida-figure:'+index,planFigures[index].alt)} upload={file=>upload(file)}/>
 {current.kind==='image'&&<>
 {(['left','center','right'] as const).map((pos,k)=>{
 const Icon=[AlignLeft,AlignCenter,AlignRight][k]
 return <button type="button" key={pos} aria-label={['Imagen a la izquierda','Centrar imagen','Imagen a la derecha'][k]} className="grid size-10 place-items-center" onClick={()=>change(active,{width,left:Math.round(k*(100-width)/2)})}><Icon size={18}/></button>})}
 <ArtLibrary docked label="Cambiar imagen" onChoose={index=>change(active,{value:'vida-figure:'+index,caption:planFigures[index].alt})} upload={file=>upload(file,true)}/>
 <input aria-label="Descripción de la ilustración" value={current.caption??''} onChange={e=>change(active,{caption:e.target.value})} placeholder="Descripción opcional" className="w-full rounded-lg bg-slate-50 p-2 text-slate-900"/>
 </>}
 </div>}
 {panel==='layout'&&<div className="space-y-1 p-2 text-sm">
 {['text','image'].includes(current.kind)?<>
 <label className="flex w-full items-center gap-2">Ancho<input type="range" aria-label={current.kind==='image'?'Ancho de imagen':'Ancho de texto'} min={20} max={100} value={width} className="h-9 min-w-0 flex-1" onChange={e=>{
 const w=Number(e.target.value)
 change(active,{width:w,left:Math.max(0,Math.min(100-w,Math.round(left+(width-w)/2)))})
 }}/>{width}%</label>
 <label className="flex w-full items-center gap-2">Margen<input type="range" aria-label="Margen izquierdo" min={0} max={100-width} value={left} disabled={width===100} className="h-9 min-w-0 flex-1" onChange={e=>change(active,{width,left:Number(e.target.value)})}/>{left}%</label>
 <button type="button" className="min-h-10" onClick={()=>change(active,{width:undefined,left:undefined,imageSize:undefined})}>Restablecer</button>
 </>:<p>Selecciona un bloque de texto o imagen para ajustar su ancho.</p>}
 </div>}
 {panel==='page'&&<div aria-label="Organizar hoja" role="group" className={row}>
 <p className="col-span-full px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500">Capas en el orden del documento</p>
 <button type="button" disabled={busy||!history.undo} title="Deshacer" aria-label="Deshacer" onClick={undo}><Undo2 size={18}/></button>
 <button type="button" disabled={busy||!history.redo} title="Rehacer" aria-label="Rehacer" onClick={redo}><Redo2 size={18}/></button>
 <button type="button" disabled={busy} title="Duplicar" aria-label="Duplicar" onClick={()=>{const next=blocks.slice();next.splice(active+1,0,{...current});commit(next)}}><Copy size={18}/></button>
 <button type="button" disabled={busy||active===0} title="Subir" aria-label="Subir" onClick={()=>move(active,active-1)}><ArrowUp size={18}/></button>
 <button type="button" disabled={busy||active===blocks.length-1} title="Bajar" aria-label="Bajar" onClick={()=>move(active,active+1)}><ArrowDown size={18}/></button>
 <button type="button" disabled={busy} title="Eliminar bloque" aria-label="Eliminar bloque" onClick={removeActive}><Trash2 size={18}/></button>
 <label className="col-span-3 text-xs">Posición <select disabled={busy} aria-label="Mover bloque a posición" value={active} onChange={e=>move(active,Number(e.target.value))} className="min-h-9 bg-white text-slate-900">{blocks.map((_,j)=><option key={j} value={j}>{j+1} de {blocks.length}</option>)}</select></label>
 <ol aria-label="Bloques del documento" className="col-span-full space-y-1 px-1 pb-2">
 {blocks.map((block,j)=><li key={j}><button type="button" aria-pressed={j===active} onClick={()=>{activate(j);canvas.current?.children[j]?.scrollIntoView({block:'center'})}} className="flex min-h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-2 text-left text-xs aria-pressed:border-indigo-500 aria-pressed:bg-indigo-50"><strong className="shrink-0">{j+1}. {labels[block.kind]}</strong><span className="truncate text-slate-600">{(block.kind==='image'?block.caption: block.value)?.slice(0,96)||'Sin contenido'}</span></button></li>)}
 </ol>
 </div>}
 {target!==null&&<div role="dialog" ref={el=>{if(el&&!el.dataset.shown){el.dataset.shown="1";spring(el,toolbar?.querySelector('[data-cite]')??canvas.current?.children[target]??null)}}} aria-label="Elegir cita" className="space-y-2 border-t border-slate-100 bg-white p-2 text-slate-900"><label className="block text-xs font-bold">Libro<select value={book} onChange={e=>{resetRange();setBook(e.target.value);setChapter(1)}} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">{books.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><div className="grid grid-cols-3 gap-1">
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
 </div>}
 </div>
 {!preview&&current.kind==='image'&&<p className="px-2 pt-2 text-xs text-slate-500">Mantén pulsada la imagen para moverla o pellizca para cambiar su tamaño. Usa una imagen transparente si no quieres que lleve fondo.</p>}
 {busy&&<p role="status">Preparando imagen…</p>}
 {preview?<div className="min-h-[72dvh]">
 {reference&&<p className="pt-4 text-center font-semibold">{reference}</p>}
 <PlanBlocksReader blocks={blocks} userId="" planId="editor-preview" defaultTranslationId={translation}/>
 {question&&<p className="whitespace-pre-wrap border-t border-slate-100 pt-4 font-serif text-xl">{question}</p>}
 </div>:<div className="bg-slate-100 px-1 py-3 sm:px-5"><div data-plan-canvas ref={canvas} style={planPaperStyle(paper,paperColors)} className="mx-auto min-h-[72dvh] max-w-[52rem] border border-slate-200 px-3 py-4 shadow-sm sm:px-10 sm:py-7 [&>div:only-child_[contenteditable]]:min-h-[70dvh]" onClick={e=>{if(e.target===e.currentTarget){const last=blocks.length-1;if(blocks[last]?.kind==='text')canvas.current?.lastElementChild?.querySelector<HTMLElement>('[contenteditable]')?.focus();else{commit([...blocks,{kind:'text',value:''}]);activate(blocks.length);requestAnimationFrame(()=>canvas.current?.lastElementChild?.querySelector<HTMLElement>('[contenteditable]')?.focus())}}}}>
 {blocks.map((b,i)=><div key={i} onFocusCapture={()=>activate(i)} onPointerDown={()=>activate(i)} tabIndex={b.kind==='image'?0:undefined} className="group/block relative min-w-0 space-y-2 py-2" style={b.kind==='text'&&b.width?planImageLayout(b):undefined}>
 {b.kind==='heading'?<input placeholder="Subtítulo" aria-label="Subtítulo" value={b.value} onChange={e=>change(i,{value:e.target.value})} className="w-full bg-transparent py-2 font-serif text-xl font-semibold text-slate-900"/>:b.kind==='text'?<PlanNote undo={undo} redo={redo} toolbar={active===i?toolbar:null} splitRef={splitRef} block={b} save={next=>change(i,next)} insertRef={insertRef} picker={hint=>{resetRange();if(hint){setChoice(hint);setBook(hint.id);setChapter(hint.chapter)}setTarget(i)}}/>:b.kind==='citation'?<button type="button" onClick={()=>{if(!open)resetRange();setTarget(i)}} className="min-h-10 text-sm font-bold text-[#A93226]">{b.value?b.value.split('|')[0].replace('[[',''):'Elegir pasaje bíblico'}</button>:<>
 <MoveImage block={b} index={i} place={(index,left,width)=>{
   const next=blocks.slice()
   next.splice(i,1);next.splice(index,0,{...b,left,width})
   activate(index);commit(next)
 }}>
 {originalFigureIndex(b.value)!==null?<PlanIllustration index={originalFigureIndex(b.value)!} title={b.caption||'Ilustración'} className="text-[#866038]"/>:b.value&&<img src={b.value} alt={b.caption||'Ilustración'} className="mx-auto object-contain"/>}
 </MoveImage></>}

 </div>)}
 </div></div>}
 {error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}
 </section>
}
