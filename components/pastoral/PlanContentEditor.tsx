'use client'
import {MoveImage,layout} from './CanvasTools'
import PlanFreeTextHandle,{PlanTextResizeHandle} from './PlanFreeTextHandle'
import PlanFloatingTools from './PlanFloatingTools'
import PlanLayerPipeline from './PlanLayerPipeline'
import {usePlanFreeExtent} from './PlanFreePlane'
import PlanNote,{type CitationChoice} from './PlanNote'
import {ArtLibrary} from './PlanMediaTools'
import {PlanBackgroundTools} from './PlanBackgroundTools'
import {PlanPaperIllustration,planDocumentStyle,planDocumentInk} from './PlanPaperSurface'
import type {PlanProjectPaper} from '@/lib/biblia/plan-project-paper'
import {planFigures} from '@/lib/biblia/plan-figures'
import {BIBLE_SOURCE_API,bibleChapterUrl,chapterContextVerses} from '@/lib/biblia/plan-bible-source'
import {useEffect,useId,useMemo,useRef,useState,type MouseEvent as ReactMouseEvent,type KeyboardEvent as ReactKeyboardEvent,type ReactNode} from 'react'
import {flushSync} from 'react-dom'
import {ArrowDown,ArrowUp,Copy,Type,Palette,Layers,AlignLeft,AlignRight,AlignCenter,Pencil,Undo2,Redo2,Trash2,Eye,EyeOff,Lock,Unlock,ImageIcon,BookOpen,Heading,Plus,ChevronLeft,ChevronRight} from 'lucide-react'
import {type PlanPaper,PLAN_LAYER_COLORS,slicePlanTextRuns,planImageLayout,decodePlanBlocks,encodePlanBlocks,MAX_BLOCK_CONTENT,originalFigureIndex,planFreeObjectStyle,MAX_PLAN_PAGES,MAX_PLAN_BLOCKS_PER_PAGE,planInlineCitationLayers,removePlanInlineCitation,type PlanContentBlock} from '@/lib/biblia/plan-content-blocks'
import {compressImage} from '@/components/pastoral/PlanArtFields'
import PlanIllustration from '@/components/biblia/PlanIllustration'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
type Book=readonly [string,string]
type FreePoint={x:number;y:number}
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value))
const emptyText:PlanContentBlock={kind:'text',value:''}
const labels={heading:'Subtítulo',text:'Texto',image:'Ilustración',citation:'Pasaje bíblico'}
export default function PlanContentEditor({translation='spa_r09',value,onChange,books,published=false,workspace=false,header,beforeSheet,afterSheet}:{translation?:string;reference?:string;question?:string;value:string;onChange:(v:string)=>void;books:readonly Book[];published?:boolean;workspace?:boolean;header?:ReactNode;beforeSheet?:ReactNode;afterSheet?:ReactNode}){
 const allBlocks=decodePlanBlocks(value)??(!published&&!value.startsWith('VIDA_PLAN_BLOCKS_V1\n')&&value.length<=100000?[{kind:'text' as const,value}]:null)
 const panelId=useId()
 const [toolbar,setToolbar]=useState<HTMLDivElement|null>(null)
 const toolButtons=useRef<Partial<Record<'paper'|'text'|'page',HTMLButtonElement|null>>>({})
 const [deleteReady,setDeleteReady]=useState(false)
 const [page,setPage]=useState(1)
 const [confirmPage,setConfirmPage]=useState<number|null>(null)
 const pageCount=allBlocks?.reduce((max,b)=>Math.max(max,b.page??1,b.pageCount??1),1)??1
 const shownPage=Math.min(page,pageCount)
 const blocks=allBlocks?.filter(b=>(b.page??1)===shownPage)??null
 const [active,activate]=useState(0)
 const [selectedObject,setSelectedObject]=useState<number|null>(null)
 const [writing,setWriting]=useState<number|null>(null)
 const lastTextTap=useRef<{page:number;index:number;time:number;x:number;y:number}|null>(null)
 const leaveWriting=()=>{setWriting(null);lastTextTap.current=null}
 const textClosedOn=useRef<number|null>(null)
 const section=useRef<HTMLElement>(null)
 const nativeDelete=useRef<(e:InputEvent)=>void>(()=>{})
 const [draftTail,setDraftTail]=useState<PlanContentBlock>(emptyText)
 const [draftOpen,setDraftOpen]=useState(false)
 const reuseBlank=blocks?.length===1&&blocks[0].kind==='text'&&!blocks[0].value&&!blocks[0].layerHidden&&!blocks[0].layerLocked
 const draftIndex=reuseBlank?0:blocks?.length??0
 const closeDraft=()=>{setDraftOpen(false);setDraftTail(emptyText)}
 const [panel,setPanel]=useState<'paper'|'text'|'image'|'layout'|'page'|null>('text')
 const splitRef=useRef<(()=>number|null)|null>(null)
 const canvas=useRef<HTMLDivElement>(null)
 const plane=useMemo(()=>({current:null as HTMLDivElement|null}),[shownPage])
 usePlanFreeExtent(plane,!published&&!!allBlocks)
 const past=useRef<string[]>([]),future=useRef<string[]>([])
 const [history,setHistory]=useState({undo:false,redo:false})
 const refreshHistory=()=>setHistory({undo:past.current.length>0,redo:future.current.length>0})
 const undo=()=>{const prev=past.current.pop();if(prev===undefined)return;leaveWriting();future.current.push(value);setConfirmPage(null);setTarget(null);setSelectedObject(null);insertRef.current=null;activate(0);setDeleteReady(false);closeDraft();onChange(prev);refreshHistory()}
 const redo=()=>{const next=future.current.pop();if(next===undefined)return;leaveWriting();past.current.push(value);setConfirmPage(null);setTarget(null);setSelectedObject(null);insertRef.current=null;activate(0);setDeleteReady(false);closeDraft();onChange(next);refreshHistory()}
 useEffect(()=>{
  const host=section.current
  if(!host)return
  const receive=(e:Event)=>nativeDelete.current(e as InputEvent)
  host.addEventListener('beforeinput',receive,true)
  return ()=>host.removeEventListener('beforeinput',receive,true)
 },[published])
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 const [book,setBook]=useState('GEN'),[chapter,setChapter]=useState(1),[start,setStart]=useState(1),[end,setEnd]=useState(1),[target,setTarget]=useState<number|null>(null)
 const [choice,setChoice]=useState<CitationChoice>()
 const [citationAnchor,setCitationAnchor]=useState<{left:number;top:number;width:number}|null>(null)
 const citationPicker=useRef<HTMLDivElement>(null)
 const citationOrigin=useRef(0)
 function openCitation(index:number,hint?:CitationChoice,range?:Range){
  const page=canvas.current
  const layer=page?.querySelector<HTMLElement>(`[data-plan-edit-index="${index}"]`)
  if(!page||!layer)return
  const pageRect=page.getBoundingClientRect(),layerRect=layer.getBoundingClientRect()
  const caret=range?.cloneRange()
  caret?.collapse(false)
  const rect=(caret&&layer.contains(caret.commonAncestorContainer))?caret.getClientRects()[0]:undefined
  const width=Math.min(300,Math.max(0,page.clientWidth-16))
  const left=Math.min(Math.max(8,(rect?.left??layerRect.left)-pageRect.left),Math.max(8,page.clientWidth-width-8))
  const top=Math.max(0,(rect?.bottom??layerRect.bottom)-pageRect.top+4)
  citationOrigin.current=Math.max(0,Math.min(width,(rect?.left??layerRect.left)-pageRect.left-left))
  setCitationAnchor({left,top,width})
  resetRange()
  if(hint){setChoice(hint);setBook(hint.id);setChapter(hint.chapter)}
  setTarget(index)
 }
 const closeCitation=()=>{
  setTarget(null);insertRef.current=null
 }
 useEffect(()=>{
  if(target===null||!citationPicker.current)return
  const popup=citationPicker.current
  const scroller=popup.closest<HTMLElement>('[data-plan-day-scroll]')
  // Keep the candidate beside the caret; reveal it within the editor rather than scrolling the dock.
  if(scroller){
   const visible=scroller.getBoundingClientRect()
   const view=window.visualViewport
   const bottom=Math.min(visible.bottom,view?view.offsetTop+view.height:window.innerHeight)
   const box=popup.getBoundingClientRect()
   if(box.bottom>bottom)scroller.scrollTop+=box.bottom-bottom+8
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)popup.animate([
   {transform:'scale(.9)',opacity:0},{transform:'scale(1.015)',opacity:1,offset:.72},{transform:'scale(1)'}
  ],{duration:240,easing:'ease-out'})
 },[target,citationAnchor])

 const [counts,setCounts]=useState<Record<string,number>>({})
 const [verses,setVerses]=useState<number[]>([])
 const [retry,setRetry]=useState(0)
 const [rangeWarning,setRangeWarning]=useState('')
 const [failed,setFailed]=useState(false)
 const open=target!==null
 useEffect(()=>{
  if(!open)return
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopImmediatePropagation();closeCitation()}}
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
 const sheet=allBlocks?.find(b=>b.paper||b.paperColors||b.projectPaper)
 const paper=sheet?.paper,paperColors=sheet?.paperColors,projectPaper=sheet?.projectPaper
 type Appearance={paper?:PlanPaper;paperColors?:string[];projectPaper?:PlanProjectPaper}
 const commitDay=(day:PlanContentBlock[],appearance:Appearance,count:number)=>{
  const normalized=(day.length?day:[emptyText]).map(({paper:_paper,paperColors:_colors,projectPaper:_projectPaper,pageCount:_count,...block},i)=>i===0?{...block,...appearance,...(count>1?{pageCount:count}:{})}:block)
  const encoded=encodePlanBlocks(normalized)
  if(encoded.length>MAX_BLOCK_CONTENT||!decodePlanBlocks(encoded)){setError('La página o el día llegó al límite de contenido. Reduce el tamaño de las imágenes o del texto.');return false}
  setError('')
  if(encoded===value)return true
  past.current.push(value);if(past.current.length>80)past.current.shift();future.current=[]
  onChange(encoded);refreshHistory();return true
 }
 const commit=(next:PlanContentBlock[],appearance:Appearance={paper,paperColors,projectPaper},count=pageCount)=>{
  const rest=allBlocks?.filter(b=>(b.page??1)!==shownPage)??[]
  const day=[...rest,...next.map(b=>({...b,page:shownPage>1?shownPage:undefined}))].sort((a,b)=>(a.page??1)-(b.page??1))
  return commitDay(day,appearance,count)
 }
 const change=(i:number,p:Partial<PlanContentBlock>)=>{
  if(!blocks)return
  if((draftOpen||!blocks.length)&&i===draftIndex){
   const draft={...(reuseBlank?blocks[0]:emptyText),...draftTail,...p,kind:'text' as const}
   if(draft.value.trim()){
    if(commit(reuseBlank?[draft]:[...blocks,draft]))closeDraft()
   }else setDraftTail(draft)
   return
  }
  if(blocks[i]?.layerLocked)return
  commit(blocks.map((b,j)=>i===j?{...b,...p}:b))
 }
 const focusNote=(index:number,scroll=false,atStart=true,point?:{x:number;y:number})=>{
  const note=canvas.current?.querySelector<HTMLElement>(`[data-plan-edit-index="${index}"] [data-plan-note][contenteditable="true"]`)
  if(!note)return
  note.focus({preventScroll:true})
  const cursor=note.ownerDocument.createRange(),selection=note.ownerDocument.getSelection()
  cursor.selectNodeContents(note);cursor.collapse(atStart)
  if(point){
   const doc=note.ownerDocument
   const hit=(doc as Document & {caretPositionFromPoint?:(x:number,y:number)=>{offsetNode:Node;offset:number}|null}).caretPositionFromPoint?.(point.x,point.y)
   const legacy=doc.caretRangeFromPoint?.(point.x,point.y)
   if(hit&&note.contains(hit.offsetNode)){cursor.setStart(hit.offsetNode,hit.offset);cursor.collapse(true)}
   else if(legacy&&note.contains(legacy.startContainer)){cursor.setStart(legacy.startContainer,legacy.startOffset);cursor.collapse(true)}
  }
  selection?.removeAllRanges();selection?.addRange(cursor)
  if(scroll)note.scrollIntoView({block:'nearest'})
 }
 const startText=(freePosition?:FreePoint)=>{
  if(!blocks||!reuseBlank&&blocks.length>=MAX_PLAN_BLOCKS_PER_PAGE){setError('Esta página está llena. Añade otra página para seguir escribiendo.');return}
  const next:PlanContentBlock=freePosition?{...emptyText,freePosition,freeNatural:true}:{...emptyText,width:32,left:34}
  flushSync(()=>{
   setDraftTail(next);setDraftOpen(true);setSelectedObject(null);setTarget(null)
   setDeleteReady(false);setWriting(draftIndex);activate(draftIndex);textClosedOn.current=null;setPanel('text')
  })
  focusNote(draftIndex,!freePosition)
 }
 const placeOverlay=(index:number,position:FreePoint)=>{
  const picked=blocks?.[index],surface=plane.current
  if(!blocks||!picked||picked.layerLocked||picked.layerHidden||!surface)return
  const group=picked.layerGroup
  const members=group?blocks.map((b,j)=>b.layerGroup===group?j:-1).filter(j=>j>=0):[index]
  if(members.some(i=>blocks[i].layerLocked||blocks[i].layerHidden)){setError('Muestra y desbloquea las capas fusionadas para moverlas juntas.');return}
  const origin=surface.getBoundingClientRect()
  const positionOf=(j:number)=>{
   if(blocks[j].freePosition)return blocks[j].freePosition!
   const el=surface.querySelector<HTMLElement>(`[data-plan-edit-index="${j}"]`)
   const rect=(blocks[j].kind==='image'?el?.querySelector('[data-plan-image-footprint]')??el:el)?.getBoundingClientRect()
   return {x:rect?clamp(Math.round((rect.left-origin.left)*100/Math.max(1,origin.width)),0,95):0,y:rect?clamp(Math.round(rect.top-origin.top),0,12000):0}
  }
  const start=positionOf(index),coords=members.map(positionOf)
  const maxDx=Math.min(...coords.map((p,k)=>Math.max(0,(blocks[members[k]].kind==='image'?100-layout(blocks[members[k]]).width:95)-p.x)))
  const dx=clamp(Math.round(position.x)-start.x,-Math.min(...coords.map(p=>p.x)),maxDx)
  const dy=clamp(Math.round(position.y)-start.y,-Math.min(...coords.map(p=>p.y)),12000-Math.max(...coords.map(p=>p.y)))
  const next=blocks.map((b,j)=>{
   const k=members.indexOf(j)
   if(k<0)return b
   const {x,y}=coords[k]
   const fixed=b.kind==='image'&&!b.width?{width:layout(b).width,left:layout(b).left}:{}
   return {...b,...fixed,freePosition:{x:x+dx,y:y+dy}}
  })
  leaveWriting();setTarget(null);setSelectedObject(index);setDeleteReady(true);insertRef.current=null;activate(index)
  if(commit(next))requestAnimationFrame(()=>surface.querySelector<HTMLElement>(`[data-plan-edit-index="${index}"]`)?.focus({preventScroll:true}))
 }
 const fuseLayers=(indices:number[])=>{
  if(!blocks||indices.length<2)return
  const chosen=indices.map(i=>blocks[i]).filter(Boolean)
  const joined=new Set(chosen.flatMap(b=>b.layerGroup?[b.layerGroup]:[]))
  const members=blocks.map((b,j)=>indices.includes(j)||b.layerGroup&&joined.has(b.layerGroup)?j:-1).filter(j=>j>=0)
  if(members.some(i=>blocks[i].layerLocked||blocks[i].layerHidden)){setError('Muestra y desbloquea las capas antes de fusionarlas.');return}
  const layerGroup=crypto.randomUUID()
  commit(blocks.map((b,j)=>members.includes(j)?{...b,layerGroup}:b))
 }
 const unfuseLayer=(index:number)=>{
  if(!blocks)return
  const layerGroup=blocks[index]?.layerGroup
  if(!layerGroup||blocks.some(b=>b.layerGroup===layerGroup&&b.layerLocked))return
  commit(blocks.map(b=>b.layerGroup===layerGroup?{...b,layerGroup:undefined}:b))
 }
 const goPage=(n:number,scroll=true)=>{
  closeDraft();leaveWriting();setConfirmPage(null);setSelectedObject(null);setTarget(null);setDeleteReady(false);insertRef.current=null;activate(0);setPanel('text');setPage(n)
  if(scroll)requestAnimationFrame(()=>section.current?.querySelector<HTMLElement>(`[data-plan-editor-page="${n}"]`)?.scrollIntoView({block:"start"}))
 }
 const activatePageAt=(number:number,event:ReactMouseEvent<HTMLButtonElement>)=>{
  const {clientX,clientY,detail}=event
  flushSync(()=>goPage(number,false))
  const sheet=canvas.current,surface=sheet?.querySelector<HTMLElement>('[data-plan-free-plane]')
  if(!surface||!sheet)return
  if(!detail){sheet.focus({preventScroll:true});return}
  const target=document.elementFromPoint(clientX,clientY)
  const under=target&&surface.contains(target)?target:surface
  if(under.closest('button,input,a'))return
  under.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX,clientY,detail:1}))
 }
 const addPage=()=>{
  if(!blocks||pageCount>=MAX_PLAN_PAGES)return
  if(commit(blocks,{paper,paperColors,projectPaper},pageCount+1))goPage(pageCount+1)
 }
 const removePage=()=>{
  if(!allBlocks||confirmPage!==shownPage||pageCount<2||busy||blocks?.some(b=>b.layerLocked))return
  const next=allBlocks.flatMap(b=>{
   const number=b.page??1
   if(number===shownPage)return []
   const page=number>shownPage?number-1:number
   return [{...b,page:page>1?page:undefined}]
  })
  if(commitDay(next,{paper,paperColors,projectPaper},pageCount-1))goPage(Math.min(shownPage,pageCount-1))
 }
 const splitParagraph=(i:number,before:PlanContentBlock,after:PlanContentBlock)=>{
  if(!blocks||!blocks[i]||blocks[i].freePosition||blocks[i].layerLocked||!before.value.trim())return false
  const appendEmpty=!after.value.trim()&&i===blocks.length-1
  if(blocks.length>=MAX_PLAN_BLOCKS_PER_PAGE||!after.value.trim()&&!appendEmpty)return false
  const next=blocks.slice()
  if(appendEmpty){
   if(before.value!==blocks[i].value)next[i]=before
   flushSync(()=>{
    setDraftTail({...emptyText,font:before.font,pastoralFont:before.pastoralFont});setDraftOpen(true)
    setTarget(null);setSelectedObject(null);setWriting(i+1);activate(i+1)
    if(next[i]!==blocks[i])commit(next)
   })
  }else{
   next.splice(i,1,before,{...after,paragraphGap:undefined,minHeight:undefined})
   flushSync(()=>{setTarget(null);setSelectedObject(null);setWriting(i+1);activate(i+1);commit(next)})
  }
  const note=canvas.current?.querySelector<HTMLElement>(`[data-plan-edit-index="${i+1}"] [data-plan-note]`)
  if(note){
   note.focus({preventScroll:true})
   const range=note.ownerDocument.createRange();range.selectNodeContents(note);range.collapse(true)
   const cursor=note.ownerDocument.getSelection();cursor?.removeAllRanges();cursor?.addRange(range)
   note.scrollIntoView({block:'nearest'})
  }
  return true
 }
 const setLayer=(i:number,p:Pick<Partial<PlanContentBlock>,'layerHidden'|'layerLocked'>)=>{if(blocks)commit(blocks.map((b,j)=>i===j?{...b,...p}:b))}

 function add(kind:PlanContentBlock['kind'],value='',caption?:string){
  if(!blocks||blocks.length>=MAX_PLAN_BLOCKS_PER_PAGE)return
  closeDraft();leaveWriting();setTarget(null);setSelectedObject(null)
  const next=blocks.slice(),current=next[active]
  const offset=current?.kind==='text'&&!current.freePosition&&!current.layerGroup?splitRef.current?.():null
  let index=Math.min(active+1,next.length)
  if(current&&!current.layerLocked&&offset!=null&&offset<current.value.length){
   if(!offset)index=active
   else{
    const slice=(start:number,end:number)=>{
     return {...current,value:current.value.slice(start,end),runs:slicePlanTextRuns(current.runs,start,end),textRuns:slicePlanTextRuns(current.textRuns,start,end)}
    }
    next.splice(active,1,slice(0,offset),{...slice(offset,current.value.length),minHeight:undefined})
   }
  }
  next.splice(index,0,{kind,value,caption,...(kind==='image'?{width:76,left:12}:{})})
  commit(next)
  activate(index)
  requestAnimationFrame(()=>{
   const element=canvas.current?.querySelector(`[data-plan-edit-index="${index}"]`)
   element?.scrollIntoView({block:'center'})
   if(kind==='image'){(element as HTMLElement)?.focus({preventScroll:true});return}
   element?.querySelector<HTMLElement>('[contenteditable],input:not([type=file]),summary,button:not([draggable])')?.focus({preventScroll:true})
  })
 }
 async function upload(file:File,replace=false){
  setBusy(true)
  try{const value=await compressImage(file);if(replace)change(active,{value,caption:''});else add('image',value)}catch(err){setError(err instanceof Error?err.message:'No se pudo cargar la imagen')}finally{setBusy(false)}
 }
 const move=(i:number,n:number)=>{
  if(!blocks||blocks[i]?.layerLocked||i===n||n<0||n>=blocks.length)return
  const group=blocks[i].layerGroup
  const taken=group?blocks.map((b,j)=>b.layerGroup===group?j:-1).filter(j=>j>=0):[i]
  if(taken.includes(n)||taken.some(j=>blocks[j].layerLocked))return
  const list=blocks.filter((_,j)=>!taken.includes(j))
  const at=group?clamp(n-taken.filter(j=>j<n).length+(n>i?1:0),0,list.length):n
  list.splice(at,0,...taken.map(j=>blocks[j]))
  leaveWriting();setTarget(null);setSelectedObject(null);insertRef.current=null;setDeleteReady(false)
  closeDraft();activate(at+taken.indexOf(i));commit(list)
 }
 const insert=()=>{if(!blocks)return;if(![chapter,start,end].every(n=>Number.isInteger(n)&&n>=1&&n<=176)||end<start){setError('Verifica capítulo y versículos.');return}
 const name=books.find(b=>b[0]===book)?.[1];if(!name)return
 const token='[['+name+' '+chapter+':'+start+(start===end?'':'-'+end)+'|'+book+'|'+chapter+'|'+start+'|'+end+']]'
 if(target!==null&&(blocks[target]?.kind==='text'||target===draftIndex)&&insertRef.current){insertRef.current(token);insertRef.current=null}
 else if(target!==null&&blocks[target]?.kind==='citation')change(target,{value:token})
 else return
 setTarget(null)
 }
 const workspaceClass=workspace?'flex h-full min-h-0 min-w-0 flex-col overflow-hidden':'min-w-0'
 const sheetClass=workspace?'min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y':'min-w-0'
 const bodyFrame=(children:ReactNode)=><div data-plan-day-scroll={workspace?'true':undefined} className={sheetClass}><div className={workspace?'mx-auto min-w-0 max-w-5xl pb-[max(1rem,env(safe-area-inset-bottom))]':'min-w-0'}>{beforeSheet}{children}{afterSheet}</div></div>
 const readOnlyFrame=(children:ReactNode)=><section className={workspaceClass}>{header}{bodyFrame(children)}</section>
 if(!blocks&&value.startsWith("VIDA_PLAN_BLOCKS_V1\n"))return readOnlyFrame(<p role="alert" className="mx-3 py-4 text-sm text-rose-700">El contenido estructurado no se pudo abrir; no se modificará automáticamente.</p>)
 if(!blocks)return readOnlyFrame(<div className="p-3"><textarea aria-label="Enseñanza del día" value={value} onChange={e=>onChange(e.target.value)} rows={7} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-base leading-6 text-slate-900"/>{error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}</div>)
 if(published)return readOnlyFrame(<div className="px-3"><p className="mb-2 text-xs text-slate-600">Vuelve a borrador para editar este contenido interactivo.</p><PlanBlocksReader blocks={allBlocks??blocks} userId="" planId="editor-preview"/></div>)
 const deleteLayer=(i:number)=>{
  if(!blocks[i]||blocks[i].layerLocked)return
  leaveWriting();setTarget(null);setSelectedObject(null);insertRef.current=null;closeDraft()
  setDeleteReady(false)
  activate(Math.max(0,Math.min(blocks.length-2,i<active?active-1:active)))
  commit(blocks.filter((_,j)=>j!==i))
 }
 const pickObject=(i:number,keepTap=false)=>{
  if(!blocks[i])return
  flushSync(()=>{setWriting(null);if(!keepTap)lastTextTap.current=null;activate(i);setSelectedObject(i);setTarget(null);setDeleteReady(true)})
  canvas.current?.querySelector<HTMLElement>(`[data-plan-edit-index="${i}"]`)?.focus({preventScroll:true})
 }
 const removeObject=(i:number)=>{if(blocks[i]&&!blocks[i].layerLocked)deleteLayer(i)}
 const openWriting=(i:number,kind:'text'|'heading',point?:{x:number;y:number})=>{
  flushSync(()=>{lastTextTap.current=null;setWriting(i);setSelectedObject(null);activate(i);setDeleteReady(true);textClosedOn.current=null;setPanel('text')})
  if(kind==='heading')canvas.current?.querySelector<HTMLElement>(`[data-plan-edit-index="${i}"] input`)?.focus({preventScroll:true})
  else focusNote(i,false,false,point)
 }
 const eraseWithKey=(eventTarget:EventTarget|null, direction:-1|1)=>{
  if(!(eventTarget instanceof HTMLElement))return false
  if(selectedObject!==null&&eventTarget.matches('[data-plan-selected-object]')){
   removeObject(selectedObject)
   return true
  }
  if(eventTarget.closest('[data-cita]'))return false
  const editor=eventTarget.closest<HTMLElement>('[data-plan-note][contenteditable="true"]')
  const i=Number(editor?.closest<HTMLElement>('[data-plan-edit-index]')?.dataset.planEditIndex)
  if(!editor||!Number.isInteger(i)||blocks[i]?.freePosition)return false
  const selection=editor.ownerDocument.getSelection()
  if(!selection?.isCollapsed||!selection.rangeCount||!editor.contains(selection.anchorNode))return false
  const position=selection.getRangeAt(0),range=editor.ownerDocument.createRange()
  range.selectNodeContents(editor)
  if(direction<0)range.setEnd(position.startContainer,position.startOffset)
  else range.setStart(position.endContainer,position.endOffset)
  if(range.toString().replace(/\u200B/g,''))return false
  const step=i+direction,adjacent=blocks[step]
  if(!adjacent||adjacent.kind==='text'||adjacent.layerLocked||adjacent.layerHidden)return false
  pickObject(step);return true
 }
 const onEraseKey=(e:ReactKeyboardEvent<HTMLElement>)=>{
  if(e.isDefaultPrevented()||e.nativeEvent.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'&&selectedObject!==null){e.preventDefault();e.stopPropagation();setSelectedObject(null);return}
  if(e.key==='Enter'&&selectedObject!==null&&e.target instanceof HTMLElement&&e.target.matches('[data-plan-selected-object]')){
   const b=blocks[selectedObject]
   if(b&&!b.layerLocked&&(b.kind==='text'||b.kind==='heading')){e.preventDefault();openWriting(selectedObject,b.kind);return}
  }
  const direction=e.key==='Backspace'?-1:e.key==='Delete'?1:0
  if(direction&&eraseWithKey(e.target,direction)){e.preventDefault();e.stopPropagation()}
 }
 nativeDelete.current=e=>{
  if(e.defaultPrevented||e.isComposing)return
  const direction=e.inputType==='deleteContentBackward'?-1:e.inputType==='deleteContentForward'?1:0
  if(direction&&eraseWithKey(e.target,direction)){e.preventDefault();e.stopPropagation()}
 }
 const displayed=draftOpen?(reuseBlank?[{...blocks[0],...draftTail}]:[...blocks,draftTail]):blocks.length?blocks:[emptyText]
 const shownActive=Math.min(active,displayed.length-1)
 const current=displayed[shownActive]
 const focusPaper=(e:ReactMouseEvent<HTMLDivElement>)=>{
  const target=e.target as HTMLElement
  if(target.closest('[data-cita]')){lastTextTap.current=null;textClosedOn.current=null;setSelectedObject(null);setPanel('text');return}
  if(target.closest('button, input, a, [data-plan-inline-picker], [data-plan-object-tools]'))return
  const footprint=target.closest<HTMLElement>('[data-plan-image-footprint]')??document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-plan-image-footprint]')
  const imageLayer=footprint?.closest<HTMLElement>('[data-plan-edit-index]')
  if(imageLayer&&e.currentTarget.contains(imageLayer)){pickObject(Number(imageLayer.dataset.planEditIndex));return}
  const onLayer=target.closest<HTMLElement>('[data-plan-edit-index]')
  const index=onLayer?Number(onLayer.dataset.planEditIndex):-1
  const b=displayed[index]
  const besideImage=b?.kind==='image'&&!target.closest('[data-plan-image-footprint]')
  const surface=plane.current
  const inText=!!b&&(b.kind==='heading'||b.kind==='text'&&(!!b.value||draftOpen))
  if(onLayer&&!besideImage&&b?.kind!=='text'&&b?.kind!=='heading')return
  if(inText&&(b.layerLocked||b.layerHidden||writing===index))return
  if(!surface||(!onLayer&&target!==surface&&target!==e.currentTarget))return
  const key=inText?index:-1
  const time=performance.now(), last=lastTextTap.current
  const point={x:e.clientX,y:e.clientY}
  const twice=last?.page===shownPage&&last.index===key&&time-last.time<=380&&Math.hypot(point.x-last.x,point.y-last.y)<=28
  if(!twice){
   if(inText)pickObject(index,true)
   else{
    setWriting(null);setSelectedObject(null);setDeleteReady(false)
    canvas.current?.focus({preventScroll:true})
   }
   lastTextTap.current={page:shownPage,index:key,time,...point}
   return
  }
  lastTextTap.current=null
  if(inText){openWriting(index,b.kind==='heading'?'heading':'text',point);return}
  const rect=surface.getBoundingClientRect()
  startText({x:clamp(Math.round((point.x-rect.left)*100/Math.max(1,rect.width)),0,95),y:clamp(Math.round(point.y-rect.top),0,12000)})
 }

 const eraseSelected=()=>{
  if(draftOpen&&shownActive===draftIndex){closeDraft();activate(Math.max(0,blocks.length-1));setDeleteReady(false);return}
  const b=blocks[shownActive]
  if(!deleteReady||busy||!b||b.layerLocked||b.layerHidden)return
  const blockElement=canvas.current?.querySelector<HTMLElement>(`[data-plan-edit-index="${shownActive}"]`)
  if(b.kind==='text'){
   const links=[...blockElement?.querySelectorAll<HTMLElement>('[data-plan-note] [data-cita]')??[]]
   const i=links.findIndex(link=>link.getAttribute('aria-pressed')==='true')
   const citation=planInlineCitationLayers(b)[i]
   if(citation){setTarget(null);insertRef.current=null;change(shownActive,removePlanInlineCitation(b,citation.from));return}
  }
  removeObject(shownActive)
 }
 const {width,left:flowLeft}=layout(current)
 const left=current.freePosition?.x??flowLeft
 const setMargins=(w:number,x:number)=>{
  const safe=clamp(Math.round(x),0,Math.min(95,100-w))
  change(shownActive,{width:w,left:safe,...(current.freePosition?{freePosition:{...current.freePosition,x:safe},freeNatural:undefined}:{})})
 }

 const toolGroup=panel==='image'||panel==='layout'?'page':panel
 const row="grid grid-cols-9 items-center bg-white text-slate-800 [&>button]:grid [&>button]:h-10 [&>button]:place-items-center [&>button:disabled]:opacity-30 [&>button:hover]:bg-slate-100"
 return <section ref={section} className={workspaceClass} onKeyDownCapture={onEraseKey}>
 <div data-plan-fixed-tools className={(workspace?'relative shrink-0':'sticky top-0')+' z-20 min-w-0 border-b border-slate-200 bg-white text-slate-900'}>
 {header}
 <div className={workspace?'mx-auto max-w-5xl':'min-w-0'}>
 <div role="group" aria-label="Herramientas del día" className="pastoral-tool-dock flex w-full items-center gap-2 px-2 py-1">
 <div className="flex min-w-0 flex-1 items-stretch gap-1 rounded-full border border-slate-200 bg-white p-1">
 {([['paper','Fondos',Palette],['text','Texto',Type],['page','Capas',Layers]] as const).map(([id,label,Icon])=>
 <button key={id} ref={el=>{toolButtons.current[id]=el}} type="button" aria-label={label} aria-expanded={toolGroup===id} aria-pressed={toolGroup===id} aria-haspopup={id==='text'?undefined:'dialog'} aria-controls={id==='text'?panelId:panelId+'-floating'} onPointerDown={e=>e.preventDefault()} onMouseDown={e=>e.preventDefault()} onClick={()=>{if(id==='text')textClosedOn.current=toolGroup===id?shownActive:null;setPanel(toolGroup===id?null:id)}} title={label} className="flex min-h-10 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full bg-transparent px-2 py-1 text-slate-600 shadow-none"><Icon className={`size-[18px] ${toolGroup===id?'text-indigo-600':'text-slate-500'}`}/><small className="text-[10px] font-bold text-slate-700">{label}</small></button>)}
 </div>
 <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Borrar e historial">
  <button type="button" disabled={busy||!deleteReady||(!blocks[shownActive]&&!(draftOpen&&shownActive===draftIndex))||current.layerLocked||current.layerHidden} aria-label="Borrar elemento seleccionado" title="Borrar elemento seleccionado" onMouseDown={e=>e.preventDefault()} onClick={eraseSelected} className="grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-rose-700 hover:bg-rose-50 disabled:text-slate-400"><Trash2 size={18}/></button>
  <button type="button" disabled={busy||!history.undo} title="Deshacer" aria-label="Deshacer" onMouseDown={e=>e.preventDefault()} onClick={undo} className="grid size-11 place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:text-slate-300"><Undo2 size={18}/></button>
  <button type="button" disabled={busy||!history.redo} title="Rehacer" aria-label="Rehacer" onMouseDown={e=>e.preventDefault()} onClick={redo} className="grid size-11 place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:text-slate-300"><Redo2 size={18}/></button>
 </div>
 </div>
 <div id={panelId} hidden={panel!=='text'} className="border-t border-slate-100 px-2">
  <div className="flex min-h-12 min-w-0 items-center">
   <button type="button" aria-label="Añadir texto normal con márgenes" onMouseDown={e=>e.preventDefault()} onClick={()=>startText()} className="flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"><Plus size={14}/>Texto normal</button>
   <div ref={setToolbar} className="min-w-0 flex-1"/>
   {(current.kind!=='text'||current.layerLocked||current.layerHidden)&&<p className="min-w-0 flex-1 px-2 text-xs text-slate-600">Selecciona un texto editable para aplicar formato.</p>}
  </div>
 </div>
 {(toolGroup==='paper'||toolGroup==='page')&&<PlanFloatingTools anchor={toolButtons.current[toolGroup]??null} id={panelId+'-floating'} title={toolGroup==='paper'?'Fondos':'Capas'} close={()=>setPanel(null)}>
 {toolGroup==='page'&&<div role="group" aria-label="Herramientas de capas" className="flex flex-wrap gap-1 border-b border-slate-100 p-1">
 {([['page','Capas'],['image','Imagen'],['layout','Márgenes']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={panel===id} className="min-h-10 rounded-full px-3 text-xs font-bold aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700" onClick={()=>setPanel(id)}>{label}</button>)}
 </div>}
 {panel==='paper'&&<PlanBackgroundTools background={projectPaper} onBackgroundChange={projectPaper=>commit(blocks,{projectPaper})} library={<ArtLibrary docked inline label="Biblioteca de imágenes" onChoose={index=>add('image','vida-figure:'+index,planFigures[index].alt)} upload={file=>upload(file)}/>}/>}
 {panel==='paper'&&!projectPaper&&(paper||paperColors)&&<button type="button" onClick={()=>commit(blocks,{})} className="min-h-10 px-3 text-xs font-bold">Quitar fondo</button>}
 {panel==='image'&&<div className="flex flex-wrap items-center gap-1 p-1">
 <ArtLibrary docked label="Insertar imagen" onChoose={index=>add('image','vida-figure:'+index,planFigures[index].alt)} upload={file=>upload(file)}/>
 {current.kind==='image'&&!current.layerLocked&&!current.layerHidden&&<>
 {(['left','center','right'] as const).map((pos,k)=>{
 const Icon=[AlignLeft,AlignCenter,AlignRight][k]
 return <button type="button" key={pos} aria-label={['Imagen a la izquierda','Centrar imagen','Imagen a la derecha'][k]} className="grid size-10 place-items-center" onClick={()=>setMargins(width,Math.round(k*(100-width)/2))}><Icon size={18}/></button>})}
 <ArtLibrary docked label="Cambiar imagen" onChoose={index=>change(active,{value:'vida-figure:'+index,caption:planFigures[index].alt})} upload={file=>upload(file,true)}/>
 <input aria-label="Descripción de la ilustración" value={current.caption??''} onChange={e=>change(active,{caption:e.target.value})} placeholder="Descripción opcional" className="w-full rounded-lg bg-slate-50 p-2 text-slate-900"/>
 </>}
 </div>}
 {panel==='layout'&&<div className="space-y-1 p-2 text-sm">
 {['text','image'].includes(current.kind)&&blocks[shownActive]&&!current.layerLocked&&!current.layerHidden?<>
 <label className="flex w-full items-center gap-2">Ancho<input type="range" aria-label={current.kind==='image'?'Ancho de imagen':'Ancho de texto'} min={20} max={100} value={width} className="h-9 min-w-0 flex-1" onChange={e=>{
 const w=Number(e.target.value)
 setMargins(w,left+(width-w)/2)
 }}/>{width}%</label>
 <label className="flex w-full items-center gap-2 text-slate-700">Margen<input type="range" aria-label="Margen izquierdo" min={0} max={100-width} value={Math.min(left,100-width)} disabled={width===100} className="h-9 min-w-0 flex-1" onChange={e=>setMargins(width,Number(e.target.value))}/>{left}%</label>
 <button type="button" className="min-h-10" onClick={()=>change(active,{width:undefined,left:undefined,imageSize:undefined,minHeight:undefined,...(current.freePosition?{freePosition:{...current.freePosition,x:0}}:{})})}>Restablecer</button>
 </>:<p>Selecciona un bloque de texto o imagen para ajustar su ancho.</p>}
 </div>}
 {panel==='page'&&<div aria-label="Organizar hoja" role="group" className={row}>
 <div className="col-span-full flex min-h-12 items-center gap-3 border-b border-slate-100 px-2 py-1">
  <Layers size={20} className="shrink-0 text-indigo-600" aria-hidden="true"/>
  <div><h3 className="text-sm font-bold">Capas</h3><p className="text-xs text-slate-500">Objetos en el orden del documento</p></div>
 </div>
 <button type="button" disabled={busy||!blocks[shownActive]||current.layerLocked} title="Duplicar" aria-label="Duplicar" onClick={()=>{const next=blocks.slice();next.splice(active+1,0,{...current,layerLabel:undefined,layerColor:undefined});commit(next)}}><Copy size={18}/></button>
 <button type="button" disabled={busy||current.layerLocked||active===0||!blocks[shownActive]} title="Subir" aria-label="Subir" onClick={()=>move(active,active-1)}><ArrowUp size={18}/></button>
 <button type="button" disabled={busy||current.layerLocked||active>=blocks.length-1} title="Bajar" aria-label="Bajar" onClick={()=>move(active,active+1)}><ArrowDown size={18}/></button>
 <button type="button" disabled={busy||!blocks[shownActive]||current.layerLocked} title="Eliminar bloque" aria-label="Eliminar bloque" onClick={()=>deleteLayer(shownActive)}><Trash2 size={18}/></button>
 <label className="col-span-3 text-xs">Posición <select disabled={busy||!blocks[shownActive]||current.layerLocked} aria-label="Mover bloque a posición" value={active} onChange={e=>move(active,Number(e.target.value))} className="min-h-9 bg-white text-slate-900">{blocks.map((_,j)=><option key={j} value={j}>{j+1} de {blocks.length}</option>)}</select></label>
 <div className="col-span-full min-w-0"><PlanLayerPipeline items={blocks} active={shownActive} busy={busy} revision={value} page={shownPage} onMove={move} onFuse={fuseLayers} onUnfuse={unfuseLayer} onDecorate={(i,p)=>{if(!busy&&blocks[i]&&!blocks[i].layerLocked)commit(blocks.map((b,j)=>i===j?{...b,...p}:b))}}>{({dragHandle,fuseToggle,decorateToggle,decoratePanel})=><ol aria-label="Capas del documento" className="col-span-full space-y-1 px-1 pb-2">
 {(projectPaper||paper||paperColors)&&<li data-plan-background-layer className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-1 text-xs">
  <button type="button" aria-label="Editar fondo de la hoja" onClick={()=>setPanel('paper')} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 px-2 text-left"><span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-50 text-indigo-600"><Palette size={17} aria-hidden="true"/></span><strong>Fondo de la hoja</strong></button>
  <button type="button" aria-label="Eliminar fondo de la hoja" className="grid size-10 place-items-center rounded-lg text-rose-700 hover:bg-rose-50" onClick={()=>commit(blocks,{})}><Trash2 size={17}/></button>
 </li>}
 {blocks.map((block,j)=>{const Icon={text:Type,heading:Heading,image:ImageIcon,citation:BookOpen}[block.kind];const citations=planInlineCitationLayers(block);const excerpt=block.kind==='image'?block.caption:citations.reduceRight((text,c)=>text.slice(0,c.from)+c.label+text.slice(c.to),block.value);return <li key={j} data-plan-layer-row={j} className="data-[plan-layer-drop=before]:border-t-2 data-[plan-layer-drop=after]:border-b-2 border-indigo-500"><div className="flex min-w-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-1 hover:border-indigo-300" style={block.layerColor?{borderLeftWidth:4,borderLeftColor:PLAN_LAYER_COLORS[block.layerColor].hex}:undefined}>
 {dragHandle(j)}{fuseToggle(j)}
 <button type="button" aria-pressed={j===active} onClick={()=>{pickObject(j);canvas.current?.querySelector(`[data-plan-edit-index="${j}"]`)?.scrollIntoView({block:'nearest'})}} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-xs aria-pressed:bg-indigo-50"><span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-50 text-indigo-600"><Icon size={17} aria-hidden="true"/></span><strong className="min-w-0 shrink-0 max-w-[75%] truncate" title={block.layerLabel??labels[block.kind]}>{j+1}. {block.layerLabel??labels[block.kind]}</strong>{block.layerGroup&&<span aria-label="Capa fusionada" title="Capa fusionada" className="text-indigo-700"><Layers size={13}/></span>}<span className="truncate text-slate-600">{excerpt?.slice(0,96)||'Sin contenido'}</span></button>
 {decorateToggle(j)}
 <button type="button" aria-label={(block.layerHidden?'Mostrar':'Ocultar')+' capa '+(j+1)} aria-pressed={!!block.layerHidden} className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" onClick={()=>setLayer(j,{layerHidden:block.layerHidden?undefined:true})}>{block.layerHidden?<EyeOff size={17}/>:<Eye size={17}/>}</button>
 <button type="button" aria-label={(block.layerLocked?'Desbloquear':'Bloquear')+' capa '+(j+1)} aria-pressed={!!block.layerLocked} className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" onClick={()=>setLayer(j,{layerLocked:block.layerLocked?undefined:true})}>{block.layerLocked?<Lock size={17}/>:<Unlock size={17}/>}</button>
 <button type="button" disabled={busy||block.layerLocked} aria-label={'Eliminar '+labels[block.kind].toLowerCase()+' de la capa '+(j+1)} title={block.layerLocked?'Desbloquea la capa para eliminarla':'Eliminar de la hoja'} className="grid size-10 shrink-0 place-items-center rounded-lg text-rose-700 hover:bg-rose-50 disabled:opacity-30" onClick={()=>deleteLayer(j)}><Trash2 size={17}/></button>
 </div>
 {decoratePanel(j)}
 {citations.length>0&&<ul aria-label={'Citas dentro de la capa '+(j+1)} className="ml-6 border-l border-slate-200">
 {citations.map((citation,k)=><li key={citation.from} className="flex min-w-0 items-center justify-between gap-2 pl-2 text-xs">
  <button type="button" className="flex min-h-10 min-w-0 items-center gap-2 rounded-md px-1 text-left text-indigo-700" aria-label={'Ubicar '+citation.label+' en la capa '+(j+1)} onClick={()=>{
   if(block.layerHidden)return
   activate(j)
   const chip=canvas.current?.querySelectorAll<HTMLElement>(`[data-plan-edit-index="${j}"] [data-cita]`)[k]
   chip?.scrollIntoView({block:'nearest'})
   if(chip&&!block.layerLocked)chip.click()
  }} disabled={!!block.layerHidden}><BookOpen size={16} className="shrink-0" aria-hidden="true"/><span className="truncate">{citation.label}</span></button>
  <button type="button" aria-label={'Eliminar cita '+citation.label+' de la capa '+(j+1)} disabled={busy||block.layerLocked} className="grid size-10 shrink-0 place-items-center rounded-lg text-rose-700 hover:bg-rose-50 disabled:opacity-30" onClick={()=>{
   setTarget(null);insertRef.current=null
   change(j,removePlanInlineCitation(block,citation.from))
  }}><Trash2 size={16}/></button>
 </li>)}
 </ul>}
 </li>})}
 </ol>}</PlanLayerPipeline></div>
 </div>}
 </PlanFloatingTools>}
 </div>
 </div>
 {bodyFrame(<>
 {current.kind==='image'&&<p className="px-2 pt-2 text-xs text-slate-500">Mantén pulsada la imagen para moverla o pellizca para cambiar su tamaño. Usa una imagen transparente si no quieres que lleve fondo.</p>}
 {busy&&<p role="status">Preparando imagen…</p>}
 <div className="bg-slate-100"><div data-plan-book-margins className="mx-auto max-w-2xl px-4 pt-4 sm:px-6 sm:pt-7 space-y-5">
 {Array.from({length:pageCount},(_,index)=>{
  const number=index+1
  const activePage=number===shownPage
  const previewBlocks=(allBlocks??[]).filter(b=>(b.page??1)===number)
  if(sheet&&previewBlocks.length)previewBlocks[0]={...previewBlocks[0],paper,paperColors,projectPaper}
  return <section data-plan-editor-page={number} key={number} aria-label={'Página '+number+' de '+pageCount} className="relative scroll-mt-3">
  {pageCount>1&&<p className="mb-1 text-center text-xs font-semibold text-slate-600">Página {number} de {pageCount}</p>}
  {!activePage?<div style={previewBlocks.length?undefined:planDocumentStyle(sheet)} className="relative min-h-[72dvh] bg-white shadow-sm">
   <div aria-hidden="true" inert><PlanBlocksReader embeddedPage blocks={previewBlocks} userId="" planId="editor-preview"/></div>
   {!previewBlocks.length&&<PlanPaperIllustration paper={projectPaper}/>}
   <button type="button" aria-label={'Editar página '+number} onClick={event=>activatePageAt(number,event)} className="absolute inset-0 z-10 rounded-lg focus-visible:outline-2 focus-visible:outline-indigo-600"><span className="sr-only">Editar página {number}</span></button>
  </div>:<div data-plan-canvas tabIndex={-1} ref={canvas} style={planDocumentStyle(sheet)} className={planDocumentInk+' relative isolate min-h-[72dvh] touch-manipulation shadow-sm '+(sheet?'rounded-lg px-3 py-4 sm:px-8':'')} onClick={focusPaper}>
 <PlanPaperIllustration paper={projectPaper}/>
 <div data-plan-free-plane ref={plane} className="relative isolate flow-root" style={{minHeight:'max(72dvh, var(--plan-free-extent, 0px))'}}>
 {displayed.map((b,i)=>{
 const chosen=selectedObject===i
 const resizeText=b.kind==='text'&&!b.layerLocked&&!b.layerHidden&&shownActive===i
 const movable=shownActive===i&&i<blocks.length&&b.kind!=='image'&&!b.layerLocked&&!b.layerHidden&&(b.kind!=='text'||!!b.value.trim())
 const placed=planFreeObjectStyle(b)
 const firstFlow=!displayed.slice(0,i).some(previous=>!previous.freePosition&&!previous.layerHidden)
 const positionStyle={
  ...(b.kind==='text'&&b.width&&!placed?planImageLayout(b):{}),
  marginTop:placed?undefined:(b.paragraphGap??(firstFlow?undefined:20)),
  ...(b.kind==='text'?{minHeight:b.minHeight}:{}),
  ...placed,
  zIndex:deleteReady&&shownActive===i?90:placed?i+2:undefined,
 }

 const firstObjectTap=(e:ReactMouseEvent<HTMLDivElement>)=>{
  const node=e.target as HTMLElement
  if(b.kind==='text'||b.kind==='heading'||node.closest('[data-plan-object-tools]')||(b.kind==='image'&&!node.closest('[data-plan-image-footprint]')))return
  pickObject(i)
 }
 const objectTools=chosen&&!b.layerHidden&&(b.kind==='image'||b.kind==='citation')?<div data-plan-object-tools className="absolute -top-2 right-1 z-10 flex items-center gap-1 rounded-full border border-slate-200 bg-white p-0.5 shadow-sm">
  {b.kind==='citation'&&!b.layerLocked&&<button type="button" title="Editar pasaje" aria-label="Editar pasaje" className="grid size-10 place-items-center rounded-full text-indigo-700" onClick={()=>{setSelectedObject(null);openCitation(i)}}><Pencil size={17}/></button>}
  <button type="button" aria-label={'Eliminar '+(b.kind==='image'?'imagen':labels[b.kind].toLowerCase())} title={b.layerLocked?'Desbloquea esta capa para eliminarla':'Eliminar de la hoja'} disabled={busy||b.layerLocked} onPointerDown={e=>e.preventDefault()} onClick={()=>removeObject(i)} className="grid size-10 place-items-center rounded-full text-rose-700 hover:bg-rose-50 disabled:opacity-30"><Trash2 size={18}/></button>
 </div>:null
 return <div key={i} data-plan-layer={i<blocks.length?i:undefined} data-plan-text-box={b.kind==='text'?true:undefined} data-plan-edit-index={i} data-plan-move-block data-plan-free-object={b.freePosition?true:undefined} data-plan-selected-object={chosen?'true':undefined} hidden={!!b.layerHidden} onFocusCapture={()=>{activate(i);setDeleteReady(true)}} onPointerDown={e=>{if(b.kind==='text'||b.kind==='heading')return;if(b.kind==='image'){
  const target=e.target as HTMLElement
  if(!target.closest('[data-plan-image-footprint]')){setSelectedObject(null);setDeleteReady(false);return}
  if(!target.closest('[data-plan-object-tools]')){
   leaveWriting();setTarget(null);setSelectedObject(i)
   e.currentTarget.focus({preventScroll:true})
  }
 }activate(i);setDeleteReady(true)}} onClick={firstObjectTap} tabIndex={-1} className={'group/block relative flow-root min-w-0 '+(chosen&&b.kind==='citation'?'rounded-lg ring-1 ring-indigo-400 ring-inset':'')+' '+(resizeText?'outline-1 -outline-offset-1 outline-dashed outline-indigo-400/65':'')} style={positionStyle}>
 {(movable||b.kind==='text'&&i<blocks.length&&!b.layerLocked&&!b.layerHidden&&!!b.value.trim())&&<PlanFreeTextHandle direct={b.kind==='text'} label={b.kind==='text'?'Mover párrafo':'Mover '+labels[b.kind].toLowerCase()} natural={!!b.freeNatural} place={position=>placeOverlay(i,position)} select={()=>pickObject(i)}/>}
 {resizeText&&<PlanTextResizeHandle left={b.freePosition?.x??b.left??0} width={b.width??100} minHeight={b.minHeight} natural={!!b.freeNatural} change={({width,minHeight,horizontal})=>{
  if(b.freeNatural&&!horizontal){change(i,{minHeight});return}
  if(!horizontal&&b.width===undefined){change(i,{minHeight});return}
  const nextWidth=clamp(Math.round(width),20,100)
  change(i,{width:nextWidth,left:Math.min(b.left??0,100-nextWidth),minHeight,...(horizontal?{freeNatural:undefined}:{})})
 }}/>}
 {b.kind!=='image'&&objectTools}
 {b.kind==='heading'?(writing===i&&!b.layerLocked?<input data-plan-free-source aria-label="Subtítulo" value={b.value} onChange={e=>change(i,{value:e.target.value})} className="w-full bg-transparent py-2 font-serif text-xl font-semibold text-slate-900"/>:<div data-plan-free-source className="min-h-10 w-full bg-transparent py-2 font-serif text-xl font-semibold text-slate-900">{b.value}</div>):b.kind==='text'?<PlanNote writing={writing===i} readOnly={!!b.layerLocked} splitParagraph={(before,after)=>splitParagraph(i,before,after)} toolsVisible={panel==='text'} undo={undo} redo={redo} toolbar={shownActive===i&&!b.layerHidden&&!b.layerLocked?toolbar:null} splitRef={splitRef} block={b} save={next=>change(i,next)} insertRef={insertRef} picker={(hint,range)=>openCitation(i,hint,range)}/>:b.kind==='citation'?<button data-plan-free-source type="button" aria-pressed={chosen} className="min-h-10 text-sm font-bold text-[#A93226]">{b.value?b.value.split('|')[0].replace('[[',''):'Elegir pasaje bíblico'}</button>:<>
 <MoveImage block={b} index={i} locked={b.layerLocked} selected={chosen} tools={objectTools} onFreePlace={position=>placeOverlay(i,position)} place={(index,left,width)=>{
   if(b.layerLocked)return
   const next=blocks.slice()
   next.splice(i,1);next.splice(index,0,{...b,left:Math.min(left,100-width),width,...(b.freePosition?{freePosition:{...b.freePosition,x:clamp(left,0,95)}}:{})})
   activate(index);commit(next)
 }}>
 {originalFigureIndex(b.value)!==null?<PlanIllustration index={originalFigureIndex(b.value)!} title={b.caption||'Ilustración'} className="text-[#866038]"/>:b.value&&<img src={b.value} alt={b.caption||'Ilustración'} className="mx-auto object-contain"/>}
 </MoveImage></>}

 </div>})}
 </div>
 {target!==null&&citationAnchor&&<div data-plan-inline-picker role="dialog" ref={citationPicker} style={{...citationAnchor,transformOrigin:citationOrigin.current+'px top'}} aria-label="Elegir cita" className="absolute z-20 max-h-[min(46dvh,16rem)] space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 text-slate-900 shadow-lg" onClick={e=>e.stopPropagation()}>
<label className="block text-xs font-bold">Libro<select value={book} onChange={e=>{resetRange();setBook(e.target.value);setChapter(1)}} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900">{books.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><div className="grid grid-cols-3 gap-1">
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
 <div className="flex gap-2"><button type="button" disabled={!verses.length} onClick={insert} className="min-h-10 rounded-lg bg-[#C0392B] px-3 text-xs font-bold text-[#ffffff]">Insertar</button><button type="button" onClick={closeCitation} className="text-xs font-bold">Cancelar</button></div></div>}
 </div>}</section>
 })}
 </div></div>
 <nav aria-label="Páginas de este día" className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 sm:px-6">
  <div className="flex items-center gap-1">
   <button type="button" aria-label="Página anterior" disabled={shownPage<=1} onClick={()=>goPage(shownPage-1)} className="grid size-11 place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:text-slate-300"><ChevronLeft size={19}/></button>
   <span role="status" className="whitespace-nowrap text-xs font-semibold text-slate-700">Página {shownPage} de {pageCount}</span>
   <button type="button" aria-label="Página siguiente" disabled={shownPage>=pageCount} onClick={()=>goPage(shownPage+1)} className="grid size-11 place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:text-slate-300"><ChevronRight size={19}/></button>
  </div>
  <div className="flex flex-wrap items-center gap-1">
  <button type="button" disabled={pageCount>=MAX_PLAN_PAGES} onClick={addPage} className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:text-slate-400"><Plus size={16}/>Añadir página</button>
  {pageCount>1&&<button type="button" aria-controls={panelId+'-remove-page'} aria-expanded={confirmPage===shownPage} disabled={busy} onClick={()=>{
   if(blocks.some(b=>b.layerLocked)){setError('Desbloquea las capas de esta página antes de eliminarla.');return}
   setError('');setConfirmPage(confirmPage===shownPage?null:shownPage)
  }} className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:text-slate-400"><Trash2 size={16}/>Eliminar página</button>}
  </div>
  {confirmPage===shownPage&&pageCount>1&&<div id={panelId+'-remove-page'} className="w-full rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs text-slate-900">
   <p>¿Eliminar la página {shownPage} y sus elementos? El día se conserva. Puedes usar Deshacer.</p>
   <div className="flex flex-wrap items-center gap-2">
    <button type="button" className="min-h-11 px-2 font-semibold text-slate-700" onClick={()=>setConfirmPage(null)}>Cancelar</button>
    <button type="button" className="min-h-11 px-2 font-bold text-rose-800" onClick={removePage}>Confirmar eliminar página {shownPage}</button>
   </div>
  </div>}
 </nav>
 {error&&<p role="alert" className="px-3 text-xs text-rose-700">{error}</p>}
 </>)}
 </section>
}
