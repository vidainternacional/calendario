'use client'
import {createPortal} from 'react-dom'
import PlanFloatingTools from './PlanFloatingTools'
import {typedBibleReference} from '@/lib/biblia/typed-plan-reference'
import {BOOKS} from "@/lib/biblia/libros-planes"
import {useState,useLayoutEffect,useRef,type MutableRefObject} from 'react'
import {Bold,Italic,Underline,Strikethrough,AlignLeft,AlignCenter,AlignRight,AlignJustify,List,ListOrdered,ChevronDown,RemoveFormatting} from 'lucide-react'
import {mysteryTextParts} from '@/lib/biblia/mystery-book-episodes'
import {PLAN_TEXT_COLORS,PLAN_PASTORAL_FONTS,PLAN_TEXT_ROLES,type PlanTextRole,type PlanPastoralFont,slicePlanTextRuns,type PlanTextRun,PLAN_LINE_SPACING,PLAN_FONTS,type PlanLineSpacing,type PlanContentBlock,type PlanRun,type PlanFont} from '@/lib/biblia/plan-content-blocks'

export type CitationChoice={id:string;chapter:number;start:number;end:number}
type Suggestion=CitationChoice&{name:string;range:Range}
const clean=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function bookHints(caret:Range):Suggestion[]{
 const node=caret.startContainer
 if(!caret.collapsed||node.nodeType!==Node.TEXT_NODE||node.parentElement?.closest('[data-cita]'))return []
 const before=node.textContent?.slice(Math.max(0,caret.startOffset-64),caret.startOffset)??''
 const exact=typedBibleReference(before)
 if(exact){
  const range=caret.cloneRange()
  range.setStart(node,caret.startOffset-exact.length)
  return [{id:exact.bookCode,name:exact.label,chapter:exact.chapter??1,start:exact.start??1,end:exact.end??1,range}]
 }
 const result:Suggestion[]=[]
 const words=clean(before).replace(/\s/g,' ')
  const found=/(?:^|[^a-z0-9])((?:[123] ?)?[a-z]+(?: [a-z]+)?)(?: +(\d{1,3})(?::(\d{1,3})(?:[-–](\d{1,3}))?)?)? *$/.exec(words)
  if(!found)return []
 for(const [id,name] of BOOKS){
  const suffix=found[1]
  const short=suffix.split(' ').at(-1)!
  const norm=clean(name)
  const prefix=norm.startsWith(suffix)?suffix:short
  if(prefix.length<2||!norm.startsWith(prefix)||found[2]&&prefix!==norm)continue
  const range=caret.cloneRange()
  range.setStart(node,caret.startOffset-words.length+words.lastIndexOf(prefix))
  result.push({id,name,chapter:Number(found[2]||1),start:Number(found[3]||1),end:Number(found[4]||found[3]||1),range})
 }
 return result.sort((a,b)=>a.range.startOffset-b.range.startOffset).slice(0,4)
}
type Props={readOnly?:boolean;writing?:boolean;toolsVisible:boolean;splitParagraph:(before:PlanContentBlock,after:PlanContentBlock)=>boolean;undo:()=>void;redo:()=>void;toolbar:HTMLElement|null;splitRef:MutableRefObject<(()=>number|null)|null>;block:PlanContentBlock;save:(b:PlanContentBlock)=>void;picker:(choice?:CitationChoice,range?:Range)=>void;insertRef:MutableRefObject<((token:string)=>void)|null>}
function citation(token:string){
 const chip=document.createElement('span')
 chip.contentEditable='false'
 chip.dataset.cita=token
 chip.textContent=mysteryTextParts(token)[0]?.text??''
 chip.className='font-bold text-[#a93226] underline underline-offset-4 aria-pressed:bg-rose-100 focus-visible:outline focus-visible:outline-2'
 return chip
}
function paint(root:HTMLElement,b:PlanContentBlock){
 root.replaceChildren()
 const chosen=b.textRuns??b.runs?.map(([n,f,s])=>[n,f,s,0,-1] as PlanTextRun)??[[b.value.length,0,3,0,-1]]
 function draw (target:HTMLElement,start:number,end:number){
  let offset=start
  for(const [length,marks,size,strike,color] of slicePlanTextRuns(chosen,start,end)??[]){
   const source=b.value.slice(offset,offset+length)
   offset+=length
   for(const part of mysteryTextParts(source)){
    if(part.passage){
     const p=part.passage
     target.append(citation('[['+p.reference+'|'+p.bookCode+'|'+p.chapter+'|'+p.start+'|'+p.end+']]'))
    }else{
     let node:HTMLElement=document.createElement('span')
     node.textContent=part.text
     for(const [bit,tag] of [[1,'b'],[2,'i'],[4,'u']] as const){
      if(marks&bit){const wrapper=document.createElement(tag);wrapper.append(node);node=wrapper}
     }
     if(strike){const wrapper=document.createElement('s');wrapper.append(node);node=wrapper}
     const font=document.createElement('font')
     if(marks&8)font.setAttribute('face','Georgia')
     if(size!==3)font.setAttribute('size',String(size))
     if(color>=0)font.setAttribute('color',PLAN_TEXT_COLORS[color])
     font.append(node);target.append(font)
    }
   }
  }
 }
 if(b.list){
  const list=document.createElement(b.list==='number'?'ol':'ul')
  let offset=0
  for(const line of b.value.split('\n')){
   const item=document.createElement('li')
   draw(item,offset,offset+line.length)
   if(!line)item.append(document.createElement('br'))
   list.append(item);offset+=line.length+1
  }
  root.append(list)
 }else draw(root,0,b.value.length)
}
function textColor(value:string){
 const rgb=/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(value)
 const color=rgb?'#'+rgb.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join(''):value.toLowerCase()
 return PLAN_TEXT_COLORS.findIndex(x=>x===color)
}
// Solo se guarda texto y marcas verificadas, nunca HTML.
function read(root:HTMLElement,block:PlanContentBlock):PlanContentBlock{
 let value=''
 let sawListItem=false
 const runs:PlanTextRun[]=[]
 function append(text:string,marks:number,size:number,strike:0|1=0,color=-1){
  if(!text)return
  value+=text
  const last=runs.at(-1)
  if(last&&last[1]===marks&&last[2]===size&&last[3]===strike&&last[4]===color)last[0]+=text.length
  else runs.push([text.length,marks,size,strike,color])
 }
 function visit(n:Node,marks=0,size=3,strike:0|1=0,color=-1){
  if(n.nodeType===Node.TEXT_NODE){append(n.textContent??'',marks,size,strike,color);return}
  if(!(n instanceof HTMLElement))return
  if(n.dataset.cita){append(n.dataset.cita,0,3);return}
  if(n.tagName==='BR'){if(!(n.parentElement?.tagName==='LI'&&n.parentElement.childNodes.length===1)&&(n.parentNode!==root||root.childNodes.length>1))append('\n',marks,size,strike,color);return}
  if(n.tagName==='LI'){
   if(sawListItem)append('\n',0,3)
   sawListItem=true
  }else if(n.tagName==='DIV'||n.tagName==='P'){
   if(value&&!value.endsWith('\n'))append('\n',0,3)
  }
  if(n.matches('b,strong')||n.style.fontWeight==='bold')marks|=1
  if(n.matches('em,i')||n.style.fontStyle==='italic')marks|=2
  if(n.matches('u')||n.style.textDecoration.includes('underline'))marks|=4
  if(n.matches('s,strike,del')||n.style.textDecoration.includes('line-through'))strike=1
  if(n.hasAttribute('face'))marks=n.getAttribute('face')==='Georgia'?marks|8:marks&~8
  if(n.hasAttribute('size'))size=Number(n.getAttribute('size'))||3
  const declaredColor=n.getAttribute('color')||n.style.color
  if(declaredColor)color=textColor(declaredColor)
  n.childNodes.forEach(c=>visit(c,marks,size,strike,color))
 }
 root.childNodes.forEach(n=>visit(n))
 return {...block,value,runs:runs.some(([,m,s])=>m||s!==3)?runs.map(([n,m,s])=>[n,m,s] as PlanRun):undefined,textRuns:runs.some(([, , ,strike,color])=>strike||color>=0)?runs:undefined}
}
// List markup may change on repaint. Measure visible characters instead of preserving stale DOM endpoints.
function visibleOffset(root:HTMLElement,node:Node,offset:number){
 const before=root.ownerDocument.createRange()
 before.selectNodeContents(root);before.setEnd(node,offset)
 return before.toString().replace(/\n/g,'').length
}
function restoreVisibleRange(root:HTMLElement,start:number,end:number){
 const range=root.ownerDocument.createRange()
 range.selectNodeContents(root)
 const resolve=(position:number):[Node,number]=>{
  const walker=root.ownerDocument.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let node:Node|null
  while(node=walker.nextNode()){
   const text=node.textContent??'',chip=node.parentElement?.closest('[data-cita]')
   if(chip){if(position<=text.length&&chip.parentNode)return [chip.parentNode,Array.from(chip.parentNode.childNodes).indexOf(chip)+(position>0?1:0)];position-=text.length;continue}
   for(let k=0;k<=text.length;k++){
    if(position===0)return [node,k]
    if(k<text.length&&text[k]!=='\n')position--
   }
  }
  return [root,root.childNodes.length]
 }
 range.setStart(...resolve(start));range.setEnd(...resolve(end))
 return range
}
export default function PlanNote({readOnly=false,writing=true,toolsVisible,splitParagraph,undo,redo,toolbar,splitRef,block,save,picker,insertRef}:Props){
 const auto=useRef<number|undefined>(undefined)
 useLayoutEffect(()=>()=>window.clearTimeout(auto.current),[toolbar])
 const [toolsPanel,setToolsPanel]=useState<'palette'|'fonts'|'styles'|null>(null)
 const [toolAnchor,setToolAnchor]=useState<HTMLButtonElement|null>(null)
 const openTool=(name:'palette'|'fonts'|'styles',button:HTMLButtonElement)=>{setToolAnchor(button);setToolsPanel(v=>v===name?null:name)}
 useLayoutEffect(()=>{if(!toolsVisible||!toolbar)setToolsPanel(null)},[toolsVisible,toolbar])
 const [size,setSize]=useState(3)
 const [currentColor,setCurrentColor]=useState<string>('#0f172a')
 const [format,setFormat]=useState({bold:false,italic:false,underline:false,strikeThrough:false})
 const [hints,suggest]=useState<Suggestion[]>([])
 const [hintAnchor,setHintAnchor]=useState<{left:number;top:number}|null>(null)
 const editor=useRef<HTMLDivElement>(null)
 // On iOS the layout viewport can stay fixed while the keyboard shrinks the visual viewport.
 // Move only this day's scroll area, leaving the persistent tools/app navigation in place.
 useLayoutEffect(()=>{
  const note=editor.current
  const scroll=note?.closest<HTMLElement>('[data-plan-day-scroll]')
  if(!note||!scroll||readOnly)return
  const view=window.visualViewport
  let frame=0, settledFrame=0
  const reveal=()=>{
   if(document.activeElement!==note)return
   const selected=window.getSelection()
   if(!selected?.rangeCount||!selected.focusNode||!note.contains(selected.focusNode))return
   const range=selected.getRangeAt(0)
   const caret=range.cloneRange()
   caret.setStart(selected.focusNode,selected.focusOffset)
   caret.collapse(true)
   const caretRect=caret.getBoundingClientRect()
   const noteRect=note.getBoundingClientRect()
   const selectedRect=range.getBoundingClientRect()
   const scrollingRect=scroll.getBoundingClientRect()
   const top=Math.max(scrollingRect.top,view?.offsetTop??0)
   const bottom=Math.min(scrollingRect.bottom,(view?.offsetTop??0)+(view?.height??window.innerHeight))
   if(bottom-top<48)return
   const focus=caretRect.height?caretRect:(selectedRect.height?selectedRect:noteRect)
   const region=!selected.isCollapsed&&selectedRect.height>0&&selectedRect.height<=bottom-top-32?selectedRect:focus
   const padding=Math.min(24,(bottom-top)*.15)
   if(region.top<top+padding||region.bottom>bottom-padding){
    scroll.scrollTop+=(region.top+region.bottom-top-bottom)/2
   }
  }
  const follow=()=>{
   if(document.activeElement!==note)return
   cancelAnimationFrame(frame);cancelAnimationFrame(settledFrame)
   // Let the parent apply its visualViewport CSS height before measuring the caret.
   frame=requestAnimationFrame(()=>{settledFrame=requestAnimationFrame(reveal)})
  }
  view?.addEventListener('resize',follow)
  view?.addEventListener('scroll',follow)
  window.addEventListener('resize',follow)
  return ()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(settledFrame)
   view?.removeEventListener('resize',follow);view?.removeEventListener('scroll',follow)
   window.removeEventListener('resize',follow)
  }
 },[readOnly])
 const selection=useRef<Range|null>(null)
 const pendingListSelection=useRef<[number,number]|null>(null)
 const [selectedCitation,setSelectedCitation]=useState<HTMLElement|null>(null)
 const [citationMenuAnchor,setCitationMenuAnchor]=useState<{left:number;top:number}|null>(null)
 const latest=useRef('')
 const version=JSON.stringify([block.value,block.runs,block.textRuns,block.list])
 useLayoutEffect(()=>{
  if(editor.current&&latest.current!==version){
   paint(editor.current,block)
   setSelectedCitation(null)
   selection.current=null
   const offsets=pendingListSelection.current
   pendingListSelection.current=null
   if(offsets){
    const root=editor.current,range=restoreVisibleRange(root,...offsets)
    selection.current=range
    if(document.activeElement===root){
     const cursor=window.getSelection()
     cursor?.removeAllRanges();cursor?.addRange(range)
    }
   }
   latest.current=version
  }
 },[block,version])
 useLayoutEffect(()=>{
  for(const chip of editor.current?.querySelectorAll<HTMLElement>('[data-cita]')??[]){
   if(readOnly){
    chip.removeAttribute('role');chip.removeAttribute('tabindex');chip.removeAttribute('aria-pressed')
   }else{
    chip.role='button';chip.tabIndex=0;chip.setAttribute('aria-pressed',String(chip===selectedCitation))
   }
  }
 },[readOnly,selectedCitation,version])
 function selectCitation(target:EventTarget|null){
  if(readOnly||!(target instanceof Element))return
  const chip=target.closest<HTMLElement>('[data-cita]')
  if(!chip||!editor.current?.contains(chip)){setSelectedCitation(null);return}
  window.clearTimeout(auto.current);suggest([])
  const parent=editor.current?.parentElement
  if(parent){
   const area=parent.getBoundingClientRect(),rect=chip.getBoundingClientRect()
   setCitationMenuAnchor({left:Math.min(Math.max(0,rect.left-area.left),Math.max(0,area.width-244)),top:rect.bottom-area.top+4})
  }
  setSelectedCitation(chip)
 }
 const paragraphInput=useRef<(e:InputEvent)=>void>(()=>{})
 paragraphInput.current=e=>{
  const root=editor.current,cursor=root?.ownerDocument.getSelection()
  if(readOnly||block.list||!root||!cursor?.rangeCount||e.inputType!=='insertParagraph'||e.isComposing||e.defaultPrevented||!e.cancelable)return
  const current=cursor.getRangeAt(0)
  if(!root.contains(current.commonAncestorContainer)||current.startContainer.parentElement?.closest('[data-cita]')||current.endContainer.parentElement?.closest('[data-cita]'))return
  const left=root.ownerDocument.createRange(),right=root.ownerDocument.createRange()
  left.selectNodeContents(root);right.selectNodeContents(root)
  left.setEnd(current.startContainer,current.startOffset);right.setStart(current.endContainer,current.endOffset)
  const part=(range:Range)=>{const scratch=root.ownerDocument.createElement('div');scratch.append(range.cloneContents());return read(scratch,block)}
  if(splitParagraph(part(left),part(right))){e.preventDefault();window.clearTimeout(auto.current)}
 }
 useLayoutEffect(()=>{
  const root=editor.current
  if(!root)return
  const receive=(e:Event)=>paragraphInput.current(e as InputEvent)
  root.addEventListener('beforeinput',receive)
  return ()=>root.removeEventListener('beforeinput',receive)
 },[])
 function reviseCitation(chip:HTMLElement|null,keepText:boolean){
  const root=editor.current
  if(readOnly||!chip||!root?.contains(chip)||!chip.parentNode)return
  window.clearTimeout(auto.current);suggest([])
  const parent=chip.parentNode,index=Array.from(parent.childNodes).indexOf(chip)
  const plain=keepText?document.createTextNode(chip.textContent??''):null
  if(plain)chip.replaceWith(plain);else chip.remove()
  root.focus({preventScroll:true})
  const range=document.createRange()
  if(plain)range.setStartAfter(plain);else range.setStart(parent,index)
  range.collapse(true)
  const cursor=window.getSelection()
  cursor?.removeAllRanges();cursor?.addRange(range)
  selection.current=range.cloneRange();setSelectedCitation(null)
  const next=read(root,block)
  latest.current=JSON.stringify([next.value,next.runs,next.textRuns,next.list])
  save(next)
 }
 useLayoutEffect(()=>{
  if(readOnly||!toolbar)return
  splitRef.current=()=>{
   const root=editor.current,range=selection.current
   if(!root||!range||!root.contains(range.endContainer))return null
   const prefix=document.createRange()
   prefix.selectNodeContents(root)
   prefix.setEnd(range.endContainer,range.endOffset)
   const copy=document.createElement('div')
   copy.append(prefix.cloneContents())
   const text=read(copy,block).value
   return block.value.startsWith(text)?text.length:null
  }
  return ()=>{splitRef.current=null}
 },[readOnly,toolbar,block,splitRef])
 function remember(){
  const s=window.getSelection()
  if(s?.rangeCount&&editor.current?.contains(s.getRangeAt(0).commonAncestorContainer)){
   selection.current=s.getRangeAt(0).cloneRange()
   const query=(action:string)=>document.queryCommandState(action)
   setFormat({bold:query('bold'),italic:query('italic'),underline:query('underline'),strikeThrough:query('strikeThrough')})
   const selectedSize=Number(document.queryCommandValue('fontSize'))
   if(Number.isInteger(selectedSize)&&selectedSize>=1&&selectedSize<=7)setSize(selectedSize)
   const index=textColor(document.queryCommandValue('foreColor')||'')
   setCurrentColor(PLAN_TEXT_COLORS[index]??'#0f172a')
  }
 }
 function command(name:string,value=''){
  const root=editor.current
  if(!root?.isConnected)return
  const range=selection.current?.cloneRange()
  if(document.activeElement!==root)root.focus({preventScroll:true})
  const s=window.getSelection()
  if(s){
   const chosen=range&&root.contains(range.commonAncestorContainer)?range:document.createRange()
   if(chosen!==range){chosen.selectNodeContents(root);chosen.collapse(false)}
   s.removeAllRanges();s.addRange(chosen)
  }
  document.execCommand(name,false,value)
  remember()
 }
 function toggleList(list:'bullet'|'number'){
  const root=editor.current,range=selection.current
  if(root&&range&&root.contains(range.commonAncestorContainer)){
   pendingListSelection.current=[visibleOffset(root,range.startContainer,range.startOffset),visibleOffset(root,range.endContainer,range.endOffset)]
  }
  save({...block,list:block.list===list?undefined:list})
 }
 const citationSequence=useRef(0)
 function insertCitation(token:string,range?:Range){
  const root=editor.current
  if(!root)return
  if(range&&root.contains(range.commonAncestorContainer))selection.current=range
  const chip=citation(token)
  chip.dataset.insertingCita=String(++citationSequence.current)
  command('insertHTML',chip.outerHTML+'&#32;')
  const inserted=root.querySelector<HTMLElement>(`[data-inserting-cita="${chip.dataset.insertingCita}"]`)
  if(!inserted)return
  inserted.removeAttribute('data-inserting-cita')
  const after=document.createRange(),space=inserted.nextSibling
  if(space?.nodeType===Node.TEXT_NODE&&/^\s/.test(space.textContent??''))after.setStart(space,1)
  else after.setStartAfter(inserted)
  after.collapse(true)
  const native=window.getSelection()
  native?.removeAllRanges();native?.addRange(after)
  selection.current=after.cloneRange()
 }
 function linkChoice(h:Suggestion){
  window.clearTimeout(auto.current)
  const range=h.range.cloneRange()
  insertRef.current=token=>insertCitation(token,range)
  suggest([]);picker(h,range)
 }
 function sync(e:React.FormEvent<HTMLDivElement>){
  if(!editor.current)return
  if(selectedCitation&&!editor.current.contains(selectedCitation))setSelectedCitation(null)
  remember()
  window.clearTimeout(auto.current)
  const found=selection.current?bookHints(selection.current):[]
  suggest(found)
  if(found.length&&selection.current){
   const caret=selection.current.cloneRange();caret.collapse(false)
   const rect=caret.getClientRects()[0],wrapper=editor.current.parentElement
   if(rect&&wrapper){
    const area=wrapper.getBoundingClientRect()
    setHintAnchor({left:Math.min(Math.max(0,rect.left-area.left),Math.max(0,area.width-220)),top:rect.bottom-area.top+4})
   }
  }
  const match=found[0],event=e.nativeEvent as InputEvent
  if(match&&event.inputType==='insertText'&&!event.isComposing&&match.range.toString().trim()===match.range.toString()&&
     (typedBibleReference(match.range.toString())||BOOKS.some(([code,name])=>code===match.id&&clean(name)===clean(match.range.toString())))){
    auto.current=window.setTimeout(()=>{
      const cursor=window.getSelection()
      if(document.activeElement===editor.current&&cursor?.isCollapsed&&cursor.focusNode===match.range.endContainer&&cursor.focusOffset===match.range.endOffset)linkChoice(match)
    },550)
  }
  const next=read(editor.current,block)
  latest.current=JSON.stringify([next.value,next.runs,next.textRuns,next.list])
  save(next)
 }
 return <div className="relative">
  {!readOnly&&hintAnchor&&hints.length>0&&<div data-plan-inline-picker style={hintAnchor} className="absolute z-10 flex max-w-full items-center gap-2 overflow-x-auto whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 shadow-md">
   Enlazar cita
   {hints.map(h=><button key={h.id} type="button" className="min-h-10 font-semibold text-[#a93226]" onPointerDown={e=>e.preventDefault()} onClick={()=>linkChoice(h)}>{h.name}</button>)}
   <button type="button" aria-label="Ocultar sugerencias" className="ml-auto size-9" onClick={()=>{window.clearTimeout(auto.current);suggest([])}}>×</button>
  </div>}
  {!readOnly&&selectedCitation&&citationMenuAnchor&&<div data-plan-inline-picker style={citationMenuAnchor} role="group" aria-label="Acciones de la cita seleccionada" className="absolute z-10 flex max-w-full touch-pan-x items-center gap-x-2 overflow-x-auto whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 shadow-md">
   <span role="status" className="font-semibold text-slate-600">{selectedCitation.textContent}</span>
   <button type="button" className="min-h-10 px-2 font-bold text-indigo-700" onPointerDown={e=>e.preventDefault()} onClick={()=>reviseCitation(selectedCitation,true)}>Desvincular cita</button>
   <button type="button" className="min-h-10 px-2 font-bold text-rose-700" onPointerDown={e=>e.preventDefault()} onClick={()=>reviseCitation(selectedCitation,false)}>Quitar cita</button>
  </div>}

  {!readOnly&&toolbar&&createPortal(<div className="col-span-full min-w-0 px-1 py-0.5"
   onPointerDown={e=>{if(e.target instanceof Element&&e.target.closest('button,summary')){remember();e.preventDefault()}}}
   onKeyDown={e=>{if(e.key==='Escape'&&toolsPanel){e.stopPropagation();setToolsPanel(null)}}}>

   <div role="toolbar" aria-label="Formato del texto" className="flex min-w-0 w-full touch-pan-x items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:grid [&>button]:h-11 [&>button]:min-w-10 [&>button]:shrink-0 [&>button]:place-items-center [&>button]:rounded-full [&>button]:border [&>button]:border-slate-200 [&>button]:bg-white [&>button]:text-slate-700 [&>button[aria-pressed=true]]:border-indigo-500 [&>button[aria-pressed=true]]:bg-indigo-50">
   <button type="button" aria-label="Reducir tamaño de letra" disabled={size<=1} onMouseDown={e=>e.preventDefault()} onClick={()=>command('fontSize',String(size-1))}>A−</button>
   <output className="shrink-0 px-1 text-xs font-black text-slate-500" aria-label="Tamaño de letra actual">{[0,11,13,16,18,24,32,48][size]}</output>
   <button type="button" aria-label="Aumentar tamaño de letra" disabled={size>=7} onMouseDown={e=>e.preventDefault()} onClick={()=>command('fontSize',String(size+1))}>A+</button>
   <button type="button" aria-label="Estilos de texto" aria-haspopup="dialog" aria-expanded={toolsPanel==='styles'} aria-pressed={toolsPanel==='styles'} onClick={e=>openTool('styles',e.currentTarget)}><span className="flex items-center gap-0.5 px-2 text-xs font-bold">{block.textRole?PLAN_TEXT_ROLES[block.textRole].label:"Texto"}<ChevronDown size={12}/></span></button>
   <button type="button" aria-label="Elegir fuente" aria-haspopup="dialog" aria-expanded={toolsPanel==='fonts'} aria-pressed={toolsPanel==='fonts'} onClick={e=>openTool('fonts',e.currentTarget)}><span className="flex items-center gap-0.5 text-xs font-bold">Aa<ChevronDown size={12}/></span></button>
   <span className="h-7 w-px shrink-0 bg-slate-200" aria-hidden="true"/>
   {([['bold','Negrita',Bold],['italic','Cursiva',Italic],['underline','Subrayado',Underline],['strikeThrough','Tachado',Strikethrough]] as const).map(([action,label,Icon])=>
    <button key={action} type="button" aria-label={label} title={label} aria-pressed={format[action]} onMouseDown={e=>e.preventDefault()} onClick={()=>command(action)}><Icon size={16}/></button>)}
   <button type="button" aria-label="Color de texto" aria-haspopup="dialog" aria-expanded={toolsPanel==='palette'} aria-pressed={toolsPanel==='palette'} onMouseDown={e=>e.preventDefault()} onClick={e=>openTool('palette',e.currentTarget)}><span className="size-5 rounded-full border border-slate-300" style={{backgroundColor:currentColor}}/></button>
   <span className="h-7 w-px shrink-0 bg-slate-200" aria-hidden="true"/>
   {([['bullet','Lista con viñetas',List],['number','Lista numerada',ListOrdered]] as const).map(([list,label,Icon])=>
    <button type="button" key={list} aria-label={label} aria-pressed={block.list===list} onMouseDown={e=>e.preventDefault()} onClick={()=>toggleList(list)}><Icon size={16}/></button>)}
   <span className="h-7 w-px shrink-0 bg-slate-200" aria-hidden="true"/>

   {[-.05,0,.05].map(step=>{
    const line=block.textLineHeight??PLAN_LINE_SPACING[block.lineSpacing??'normal']
    return step===0?<output key={step} className="shrink-0 px-1 text-xs font-black text-slate-500" aria-label="Interlineado actual">{line.toFixed(2)}</output>:<button type="button" key={step} aria-label={step<0?'Reducir interlineado':'Aumentar interlineado'} disabled={step<0?line<=1.1:line>=3} onClick={()=>save({...block,textLineHeight:Math.max(1.1,Math.min(3,Number((line+step).toFixed(2))))})}>{step<0?'↕−':'↕+'}</button>
   })}
   <span className="h-7 w-px shrink-0 bg-slate-200" aria-hidden="true"/>
   {([['left','Alinear a la izquierda',AlignLeft],['center','Centrar',AlignCenter],['right','Alinear a la derecha',AlignRight],['justify','Justificar',AlignJustify]] as const).map(([align,label,Icon])=>
    <button type="button" key={align} aria-label={label} aria-pressed={(block.justify?'justify':block.align??'left')===align} onMouseDown={e=>e.preventDefault()} onClick={()=>save({...block,justify:align==='justify'?true:undefined,align:align==='justify'?undefined:align})}><Icon size={16}/></button>)}
   <span className="h-7 w-px shrink-0 bg-slate-200" aria-hidden="true"/>
   <button type="button" aria-label="Limpiar formato" title="Limpiar formato" onClick={()=>command('removeFormat')}><RemoveFormatting size={16}/></button>
   </div>
  </div>,toolbar)}
  {!readOnly&&toolsVisible&&toolbar&&toolsPanel&&toolAnchor&&<PlanFloatingTools anchor={toolAnchor} title={toolsPanel==='palette'?'Color de texto':toolsPanel==='fonts'?'Fuentes':'Estilos de texto'} close={()=>setToolsPanel(null)}>
   <div onMouseDown={e=>{if(e.target instanceof Element&&e.target.closest('button')){remember();e.preventDefault()}}}>
   {toolsPanel==='palette'&&<div className="flex min-w-0 flex-wrap items-center gap-2 p-1" role="group" aria-label="Colores de texto">{PLAN_TEXT_COLORS.map(color=><button key={color} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>command('foreColor',color)} aria-label={'Color de texto '+color} aria-pressed={currentColor===color} className="size-10 shrink-0 rounded-full border-2 border-slate-200 aria-pressed:border-indigo-500" style={{backgroundColor:color}}/>)}</div>}
   {toolsPanel==='fonts'&&<div role="group" aria-label="Fuentes disponibles" className="flex min-w-0 flex-wrap items-center gap-1 p-1">
    {(['default',...Object.keys(PLAN_PASTORAL_FONTS)] as ('default'|PlanPastoralFont)[]).map(font=><button type="button" key={font} aria-pressed={(block.pastoralFont??(block.font==='editorial'?'Georgia':block.font==='classic'?'Times New Roman':block.font==='mono'?'Courier New':block.font??'default'))===font} onMouseDown={e=>e.preventDefault()} onClick={()=>{save({...block,pastoralFont:font==='default'?undefined:font,font:font==='default'?undefined:block.font})}} className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 aria-pressed:border-indigo-200 aria-pressed:bg-indigo-50" style={{fontFamily:font==='default'?undefined:PLAN_PASTORAL_FONTS[font]}}>{font==='default'?'Fuente del plan':font}</button>)}
   </div>}
   {toolsPanel==='styles'&&<div role="group" aria-label="Estilos del texto seleccionado" className="flex min-w-0 flex-wrap items-center gap-1 p-1">
    {(Object.keys(PLAN_TEXT_ROLES) as PlanTextRole[]).map(role=><button key={role} type="button" aria-label={'Aplicar estilo '+PLAN_TEXT_ROLES[role].label} aria-pressed={block.textRole===role} onPointerDown={e=>e.preventDefault()} onClick={()=>save({...block,textRole:block.textRole===role?undefined:role})} className={`min-h-11 shrink-0 whitespace-nowrap border-b-2 border-transparent px-1 text-center aria-pressed:border-indigo-500 aria-pressed:text-indigo-700 ${role==='titulo'?'text-[15px] font-extrabold':role==='subtitulo'?'text-[13px] font-semibold':'text-[11px]'}`}>{PLAN_TEXT_ROLES[role].label}</button>)}
   </div>}
   </div>
  </PlanFloatingTools>}
  <div ref={editor} data-plan-note contentEditable={writing&&!readOnly} suppressContentEditableWarning role="textbox" aria-readonly={readOnly||!writing} aria-multiline="true" aria-label="Texto del bloque"
   onDragStart={e=>e.preventDefault()}
   className="min-h-[1.85em] whitespace-pre-wrap break-words bg-transparent text-base leading-[1.85] text-slate-900 outline-none [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6"
   style={{fontSize:block.textRole?PLAN_TEXT_ROLES[block.textRole].fontSize:undefined,fontWeight:block.textRole?PLAN_TEXT_ROLES[block.textRole].fontWeight:undefined,textAlign:block.justify?'justify':block.align,fontFamily:block.pastoralFont?PLAN_PASTORAL_FONTS[block.pastoralFont]:PLAN_FONTS[block.font??'default'],lineHeight:block.textLineHeight??(block.lineSpacing?PLAN_LINE_SPACING[block.lineSpacing]:block.textRole?PLAN_TEXT_ROLES[block.textRole].lineHeight:PLAN_LINE_SPACING.normal)}}
   onPaste={e=>{e.preventDefault();remember();command('insertText',e.clipboardData.getData('text/plain'))}}
   onClick={e=>selectCitation(e.target)}
   onDrop={e=>e.preventDefault()} onKeyDown={e=>{
    const chip=e.target instanceof HTMLElement?e.target.closest<HTMLElement>('[data-cita]'):null
    if(!readOnly&&chip&&['Enter',' ','Backspace','Delete'].includes(e.key)){
     e.preventDefault()
     if(e.key==='Backspace'||e.key==='Delete')reviseCitation(chip,false)
     else selectCitation(chip)
     return
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo()}else if(e.ctrlKey&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}}} onInput={writing?sync:undefined} onKeyUp={e=>{remember();if(e.key.startsWith('Arrow')||e.key==='Escape')suggest([])}} onMouseUp={()=>{remember();suggest([])}} onBlur={()=>{window.clearTimeout(auto.current);remember()}} onSelect={remember}/>
 </div>
}
