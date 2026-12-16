'use client'
import {createPortal} from 'react-dom'
import {typedBibleReference} from '@/lib/biblia/typed-plan-reference'
import {BOOKS} from "@/lib/biblia/libros-planes"
import {useState,useLayoutEffect,useRef,type MutableRefObject} from 'react'
import {Bold,Italic,Underline,Undo2,Redo2,AlignLeft,AlignCenter,AlignRight,List,BookOpen} from 'lucide-react'
import {mysteryTextParts} from '@/lib/biblia/mystery-book-episodes'
import {type PlanContentBlock,type PlanRun} from '@/lib/biblia/plan-content-blocks'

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
type Props={undo:()=>void;redo:()=>void;toolbar:HTMLElement|null;splitRef:MutableRefObject<(()=>number|null)|null>;block:PlanContentBlock;save:(b:PlanContentBlock)=>void;picker:(choice?:CitationChoice)=>void;insertRef:MutableRefObject<((token:string)=>void)|null>}
function citation(token:string){
 const chip=document.createElement('span')
 chip.contentEditable='false'
 chip.dataset.cita=token
 chip.textContent=mysteryTextParts(token)[0]?.text??''
 chip.className='font-bold text-[#a93226] underline underline-offset-4'
 return chip
}
function paint(root:HTMLElement,b:PlanContentBlock){
 root.replaceChildren()
 let offset=0
 for(const [length,marks,size] of b.runs??[[b.value.length,0,3]]){
  const source=b.value.slice(offset,offset+length)
  offset+=length
  for(const part of mysteryTextParts(source)){
   if(part.passage){
    const p=part.passage
    root.append(citation('[['+p.reference+'|'+p.bookCode+'|'+p.chapter+'|'+p.start+'|'+p.end+']]'))
   }else{
    let node:HTMLElement=document.createElement('span')
    node.textContent=part.text
    for(const [bit,tag] of [[1,'b'],[2,'i'],[4,'u']] as const){
     if(marks&bit){const wrapper=document.createElement(tag);wrapper.append(node);node=wrapper}
    }
    const font=document.createElement('font')
    if(marks&8)font.setAttribute('face','Georgia')
    if(size!==3)font.setAttribute('size',String(size))
    font.append(node)
    root.append(font)
   }
  }
 }
}
// Solo se guarda texto y un conjunto limitado de marcas. Nunca se almacena HTML.
function read(root:HTMLElement,block:PlanContentBlock):PlanContentBlock{
 let value=''
 const runs:PlanRun[]=[]
 function append(text:string,marks:number,size:number){
  if(!text)return
  value+=text
  const last=runs.at(-1)
  if(last&&last[1]===marks&&last[2]===size)last[0]+=text.length
  else runs.push([text.length,marks,size])
 }
 function visit(n:Node,marks=0,size=3){
  if(n.nodeType===Node.TEXT_NODE){append(n.textContent??'',marks,size);return}
  if(!(n instanceof HTMLElement))return
  if(n.dataset.cita){append(n.dataset.cita,0,3);return}
  if(n.tagName==='BR'){if(n.parentNode!==root||root.childNodes.length>1)append('\n',marks,size);return}
  if(n.tagName==='DIV'||n.tagName==='P'){
   if(value&&!value.endsWith('\n'))append('\n',0,3)
  }
  if(n.matches('b,strong')||n.style.fontWeight==='bold')marks|=1
  if(n.matches('em,i')||n.style.fontStyle==='italic')marks|=2
  if(n.matches('u')||n.style.textDecoration.includes('underline'))marks|=4
  if(n.hasAttribute('face'))marks=n.getAttribute('face')==='Georgia'?marks|8:marks&~8
  if(n.hasAttribute('size'))size=Number(n.getAttribute('size'))||3
  n.childNodes.forEach(c=>visit(c,marks,size))
 }
 root.childNodes.forEach(n=>visit(n))
 return {...block,value,runs:runs.some(([,m,s])=>m||s!==3)?runs:undefined}
}
export default function PlanNote({undo,redo,toolbar,splitRef,block,save,picker,insertRef}:Props){
 const auto=useRef<number|undefined>(undefined)
 useLayoutEffect(()=>()=>window.clearTimeout(auto.current),[toolbar])
 const [hints,suggest]=useState<Suggestion[]>([])
 const editor=useRef<HTMLDivElement>(null)
 const selection=useRef<Range|null>(null)
 const latest=useRef('')
 const version=JSON.stringify([block.value,block.runs])
 useLayoutEffect(()=>{
  if(editor.current&&latest.current!==version){
   paint(editor.current,block)
   selection.current=null
   latest.current=version
  }
 },[block,version])
 useLayoutEffect(()=>{
  if(!toolbar)return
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
 },[toolbar,block,splitRef])
 function remember(){
  const s=window.getSelection()
  if(s?.rangeCount&&editor.current?.contains(s.getRangeAt(0).commonAncestorContainer))selection.current=s.getRangeAt(0).cloneRange()
 }
 function command(name:string,value=''){
  const root=editor.current
  if(!root?.isConnected)return
  const range=selection.current?.cloneRange()
  root.focus()
  const s=window.getSelection()
  if(s){
   const chosen=range&&root.contains(range.commonAncestorContainer)?range:document.createRange()
   if(chosen!==range){chosen.selectNodeContents(root);chosen.collapse(false)}
   s.removeAllRanges();s.addRange(chosen)
  }
  document.execCommand(name,false,value)
  remember()
 }
 function linkChoice(h:Suggestion){
  window.clearTimeout(auto.current)
  const range=h.range.cloneRange()
  insertRef.current=token=>{selection.current=range;command('insertHTML',citation(token).outerHTML+'&#32;')}
  suggest([]);picker(h)
 }
 function sync(e:React.FormEvent<HTMLDivElement>){
  if(!editor.current)return
  remember()
  window.clearTimeout(auto.current)
  const found=selection.current?bookHints(selection.current):[]
  suggest(found)
  const match=found[0],event=e.nativeEvent as InputEvent
  if(match&&event.inputType==='insertText'&&!event.isComposing&&match.range.toString().trim()===match.range.toString()&&
     (typedBibleReference(match.range.toString())||BOOKS.some(([code,name])=>code===match.id&&clean(name)===clean(match.range.toString())))){
    auto.current=window.setTimeout(()=>{
      const cursor=window.getSelection()
      if(document.activeElement===editor.current&&cursor?.isCollapsed&&cursor.focusNode===match.range.endContainer&&cursor.focusOffset===match.range.endOffset)linkChoice(match)
    },550)
  }
  const next=read(editor.current,block)
  latest.current=JSON.stringify([next.value,next.runs])
  save(next)
 }
 return <div>
  {toolbar&&createPortal(<>
  {hints.length>0&&<div className="absolute inset-x-0 top-full z-20 flex flex-wrap items-center gap-2 bg-white px-2 text-xs text-slate-600 shadow-md">
   Enlazar cita
   {hints.map(h=><button key={h.id} type="button" className="min-h-10 font-semibold text-[#a93226]" onMouseDown={e=>e.preventDefault()} onClick={()=>linkChoice(h)}>{h.name}</button>)}
   <button type="button" aria-label="Ocultar sugerencias" className="ml-auto size-9" onClick={()=>{window.clearTimeout(auto.current);suggest([])}}>×</button>
  </div>}
  <div role="toolbar" aria-label="Formato del texto" className="flex items-center gap-1 bg-white py-1 text-slate-900 [&>*]:shrink-0">
   <button type="button" aria-label="Insertar cita en el texto" onMouseDown={e=>e.preventDefault()} onClick={()=>{
    window.clearTimeout(auto.current);suggest([]);remember()
    insertRef.current=token=>{command('insertHTML',citation(token).outerHTML+'&#32;')}
    picker()
   }} className="flex min-h-10 items-center gap-1 rounded-lg px-1 text-xs font-bold text-[#A93226]"><BookOpen className="size-4"/>Cita</button>
   <details name="day-tools" className="group">
    <summary onMouseDown={e=>{remember();e.preventDefault()}} className="cursor-pointer px-1 py-3 text-xs font-semibold">Formato</summary>
    <div className="absolute inset-x-0 top-full z-30 flex flex-wrap items-center gap-2 rounded-b-xl bg-white p-3 text-slate-900 shadow-lg" onKeyDown={e=>{if(e.key==='Escape')e.currentTarget.closest('details')?.removeAttribute('open')}}>
   <select aria-label="Tipografía" className="h-10 rounded-lg bg-slate-100 px-1 text-sm text-slate-900" value="" onChange={e=>command('fontName',e.target.value)}>
    <option value="" disabled>Fuente</option><option value="Arial">Moderna</option><option value="Georgia">Editorial</option>
   </select>
   <select aria-label="Tamaño" value="" className="h-10 rounded-lg bg-slate-100 px-1 text-sm text-slate-900" onChange={e=>command('fontSize',e.target.value)}>
    <option value="" disabled>Tamaño</option>{['Pequeño','Normal','Grande','Subtítulo','Título'].map((s,i)=><option key={i} value={i+2}>{s}</option>)}
   </select>
   {([['bold','Negrita',Bold],['italic','Cursiva',Italic],['underline','Subrayado',Underline],['undo','Deshacer',Undo2],['redo','Rehacer',Redo2]] as const).map(([action,label,Icon])=>
    <button key={action} type="button" aria-label={label} title={label} onMouseDown={e=>e.preventDefault()} onClick={()=>{if(action==='undo')undo();else if(action==='redo')redo();else command(action)}} className="grid size-10 place-items-center rounded-lg hover:bg-slate-100"><Icon className="size-4"/></button>)}
   {([['left',AlignLeft],['center',AlignCenter],['right',AlignRight]] as const).map(([align,Icon])=><button type="button" key={align} aria-label={align==='left'?'Alinear a la izquierda':align==='center'?'Centrar texto':'Alinear a la derecha'} aria-pressed={(block.align??'left')===align} className="grid size-10 place-items-center rounded-lg aria-pressed:bg-slate-100" onClick={()=>save({...block,align})}><Icon className="size-4"/></button>)}
   <button type="button" aria-label="Viñeta" className="grid size-10 place-items-center" onMouseDown={e=>e.preventDefault()} onClick={()=>command('insertText','• ')}><List className="size-4"/></button>
   <button type="button" className="min-h-10 px-2 text-xs font-semibold" onMouseDown={e=>e.preventDefault()} onClick={()=>command('removeFormat')}>Limpiar formato</button>
   <button type="button" className="ml-auto min-h-10 px-2 text-xs font-semibold" onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')}>Listo</button>
   </div></details>
  </div></>,toolbar)}
  <div ref={editor} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Texto del bloque"
   className="min-h-28 whitespace-pre-wrap break-words py-3 text-base leading-[1.85] text-slate-900 outline-none empty:before:text-slate-500 empty:before:content-[attr(data-placeholder)]"
   style={{textAlign:block.align}} data-placeholder="Escribe o pega aquí la enseñanza…"
   onPaste={e=>{e.preventDefault();remember();command('insertText',e.clipboardData.getData('text/plain'))}}
   onDrop={e=>e.preventDefault()} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo()}else if(e.ctrlKey&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}}} onInput={sync} onKeyUp={e=>{remember();if(e.key.startsWith('Arrow')||e.key==='Escape')suggest([])}} onMouseUp={()=>{remember();suggest([])}} onBlur={()=>{window.clearTimeout(auto.current);remember()}} onSelect={remember}/>
 </div>
}
