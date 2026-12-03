'use client'
import { useEffect,useRef,useState } from 'react'
import { Highlighter,MousePointer2,Bookmark } from 'lucide-react'
import { crearNotaBiblicaLocal,leerNotasBiblicasLocales,guardarNotasBiblicasLocales,reemplazarNotasBiblicasLocalesDesdeServidor,type NotaBiblicaLocal } from '@/lib/biblia/notes-local'
import { obtenerNotasBiblicasRemotasMezcladas } from '@/lib/biblia/notes-remote'
import { readHighlight,wordRange,type BibleHighlight } from '@/lib/biblia/highlights'
import type { SelectionPreferences } from '@/lib/biblia/reading-selection'
import { mostrarToast } from '@/lib/ui/toast'
export type BibleInteraction='leer'|'seleccionar'|'marcador'

type Draft=Omit<BibleHighlight,'id'|'settings'|'book'|'chapter'>
function caret(x:number,y:number){
  const doc=document as Document&{caretPositionFromPoint?:(x:number,y:number)=>{offsetNode:Node;offset:number}|null;caretRangeFromPoint?:(x:number,y:number)=>Range|null}
  const point=doc.caretPositionFromPoint?.(x,y)
  if(point)return{node:point.offsetNode,offset:point.offset}
  const range=doc.caretRangeFromPoint?.(x,y)
  return range?{node:range.startContainer,offset:range.startOffset}:null
}
function draftsFromRange(range:Range):Draft[]{
  const result:Draft[]=[]
  document.querySelectorAll<HTMLElement>('[data-vida-bible-text="true"]').forEach(slot=>{
    if(!slot.getClientRects().length||!range.intersectsNode(slot)||slot.closest('[inert]'))return
    const text=slot.textContent??'',before=range.cloneRange(),after=range.cloneRange()
    before.selectNodeContents(slot);after.selectNodeContents(slot)
    let start=0,end=text.length
    if(slot.contains(range.startContainer)){before.setEnd(range.startContainer,range.startOffset);start=before.toString().length}
    if(slot.contains(range.endContainer)){after.setEnd(range.endContainer,range.endOffset);end=after.toString().length}
    if(end>start)result.push({translation:slot.dataset.translation??'',verse:Number(slot.dataset.verse),start,end,quote:text.slice(start,end)})
  })
  return result
}
export default function BibleReaderTools({userId,book,bookName,chapter,mode,onMode,settings,onMarks,palette}:{userId?:string;book:string;bookName:string;chapter:number;mode:BibleInteraction;onMode:(mode:BibleInteraction)=>void;settings:SelectionPreferences;onMarks:(marks:BibleHighlight[])=>void;palette:string}){
  const [notes,setNotes]=useState<NotaBiblicaLocal[]>([])
  const [listOpen,setListOpen]=useState(false)
  const current=useRef({book,bookName,chapter,mode,settings,userId,onMarks});useEffect(()=>{current.current={book,bookName,chapter,mode,settings,userId,onMarks}},[book,bookName,chapter,mode,settings,userId,onMarks])
  useEffect(()=>{
    if(!userId)return
    let active=true
    const publish=(values:NotaBiblicaLocal[])=>{if(active){setNotes(values);onMarks(values.map(readHighlight).filter((mark):mark is BibleHighlight=>!!mark))}}
    const load=async()=>{
      const local=await Promise.resolve(leerNotasBiblicasLocales(userId));publish(local)
      try{const remote=await obtenerNotasBiblicasRemotasMezcladas(userId,local);if(active&&remote.actualizadas){reemplazarNotasBiblicasLocalesDesdeServidor(remote.notas,userId);publish(remote.notas)}}catch{}
    }
    const refresh=()=>publish(leerNotasBiblicasLocales(userId))
    void load();window.addEventListener('storage',refresh)
    return()=>{active=false;window.removeEventListener('storage',refresh)}
  },[userId,onMarks])
  const publish=(values:NotaBiblicaLocal[])=>{setNotes(values);onMarks(values.map(readHighlight).filter((mark):mark is BibleHighlight=>!!mark))}
  const save=useRef<(drafts:Draft[])=>void>(()=>{})
  useEffect(()=>{save.current=drafts=>{
    const context=current.current
    if(!context.userId){mostrarToast('Inicia sesión para guardar tus marcas.');return}
    for(const draft of drafts){
      if(!draft.translation||!draft.quote.trim()||draft.quote.length>30000||!Number.isInteger(draft.verse))continue
      const values=leerNotasBiblicasLocales(context.userId)
      const existing=values.find(note=>{const mark=readHighlight(note);return mark?.translation===draft.translation&&mark.book===context.book&&mark.chapter===context.chapter&&mark.verse===draft.verse&&mark.start===draft.start&&mark.end===draft.end})
      const mark={...draft,book:context.book,chapter:context.chapter,settings:context.settings,version:1,active:true}
      const input={...(existing??{}),titulo:`Resaltado · ${context.bookName} ${context.chapter}:${draft.verse}`,contenido:draft.quote,tipo:'versiculo' as const,referencia:`${context.bookName} ${context.chapter}:${draft.verse}`,origen:'biblia_notas',contexto:{...(existing?.contexto??{}),vidaBibleHighlight:mark},actualizadaEn:new Date().toISOString()}
      const note=crearNotaBiblicaLocal(input)
      if(!guardarNotasBiblicasLocales([note,...values.filter(item=>item.id!==note.id)],context.userId)){mostrarToast('No se pudo guardar el resaltado en este dispositivo.');return}
    }
    publish(leerNotasBiblicasLocales(context.userId));mostrarToast('Resaltado guardado en tu cuaderno privado.')
  }})
  useEffect(()=>{
    if(mode!=='marcador')return
    let start:ReturnType<typeof caret>=null,range:Range|null=null,slot:HTMLElement|null=null,whole:Draft|null=null,dragged=false,suppress=false
    const down=(event:PointerEvent)=>{
      if(!event.isPrimary||event.button!==0)return
      suppress=false;whole=null
      const target=event.target as Element;slot=target.closest<HTMLElement>('[data-vida-bible-text="true"]')
      if(!slot){const paragraph=target.closest<HTMLElement>('[data-vida-marker-verse]');const text=paragraph?.dataset.markerText;if(paragraph&&text&&!paragraph.closest('[inert]')){whole={translation:paragraph.dataset.translation??'',verse:Number(paragraph.dataset.vidaMarkerVerse),start:0,end:text.length,quote:text};event.preventDefault()}return}
      start=caret(event.clientX,event.clientY);range=null;dragged=false
      if(start){event.preventDefault();slot.setPointerCapture?.(event.pointerId)}
    }
    const move=(event:PointerEvent)=>{
      if(!event.isPrimary)return
      if(!start||!slot)return
      const end=caret(event.clientX,event.clientY);if(!end)return
      const a=document.createRange(),b=document.createRange();a.setStart(start.node,start.offset);a.collapse(true);b.setStart(end.node,end.offset);b.collapse(true)
      const next=document.createRange()
      if(a.compareBoundaryPoints(Range.START_TO_START,b)<=0){next.setStart(start.node,start.offset);next.setEnd(end.node,end.offset)}else{next.setStart(end.node,end.offset);next.setEnd(start.node,start.offset)}
      if(next.collapsed)return
      range=next;dragged=true;event.preventDefault();const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(next)
    }
    const up=(event:PointerEvent)=>{
      if(!event.isPrimary)return
      if(whole){save.current([whole]);whole=null;suppress=true;return}
      if(!start||!slot)return
      suppress=true
      if(dragged&&range)save.current(draftsFromRange(range))
      else{const before=document.createRange();before.selectNodeContents(slot);before.setEnd(start.node,start.offset);const text=slot.textContent??'',part=wordRange(text,before.toString().length);if(part)save.current([{...part,translation:slot.dataset.translation??'',verse:Number(slot.dataset.verse)}])}
      window.getSelection()?.removeAllRanges();start=null;range=null;slot=null
    }
    const click=(event:MouseEvent)=>{if(suppress){suppress=false;event.preventDefault();event.stopPropagation()}}
    const cancel=()=>{start=null;range=null;slot=null;whole=null;window.getSelection()?.removeAllRanges()}
    document.addEventListener('pointerdown',down,true);document.addEventListener('pointermove',move,{capture:true,passive:false});document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',cancel,true);document.addEventListener('click',click,true)
    return()=>{document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',cancel,true);document.removeEventListener('click',click,true);cancel()}
  },[mode,book,chapter])
  const marks=notes.map(readHighlight).filter((mark):mark is BibleHighlight=>!!mark&&mark.book===book&&mark.chapter===chapter)
  const edit=(id:string,remove:boolean)=>{
    if(!userId)return
    const values=leerNotasBiblicasLocales(userId).map(note=>note.id!==id?note:{...note,actualizadaEn:new Date().toISOString(),contexto:{...note.contexto,vidaBibleHighlight:{...(note.contexto.vidaBibleHighlight as object),...(remove?{active:false}:{settings})}}})
    if(guardarNotasBiblicasLocales(values,userId))publish(values)
  }
  return <div className={`fixed bottom-[calc(env(safe-area-inset-bottom)+7rem)] right-3 z-[85] max-w-[calc(100vw-24px)] pointer-events-none rounded-2xl border p-1.5 font-sans text-xs shadow-sm ${palette}`}>
    <div role="toolbar" aria-label="Herramientas de lectura" className="pointer-events-auto flex items-center gap-1">
      <button type="button" aria-label="Seleccionar versículos" aria-pressed={mode==='seleccionar'} onClick={()=>onMode(mode==='seleccionar'?'leer':'seleccionar')} className={`grid h-11 w-11 place-items-center rounded-full border ${mode==='seleccionar'?'border-violet-500 bg-violet-500/20':'border-current/20'}`}><MousePointer2 className="h-5 w-5"/></button>
      <button type="button" aria-label="Marcador bíblico" aria-pressed={mode==='marcador'} onClick={()=>onMode(mode==='marcador'?'leer':'marcador')} className={`grid h-11 w-11 place-items-center rounded-full border ${mode==='marcador'?'border-amber-500 bg-amber-500/25':'border-current/20'}`}><Highlighter className="h-5 w-5"/></button>
      <button type="button" aria-label={`Mis marcas · ${marks.length}`} title="Mis marcas" onClick={()=>setListOpen(value=>!value)} aria-expanded={listOpen} className="relative grid h-11 w-11 place-items-center rounded-full border border-current/20"><Bookmark className="h-5 w-5"/><span className="absolute right-1 top-0 text-[9px]">{marks.length}</span></button>
    </div>
    {listOpen&&<div aria-label="Marcas del capítulo" className="pointer-events-auto max-h-56 max-w-[290px] space-y-2 overflow-y-auto border-t border-current/15 p-2">{marks.length?marks.map(mark=><div key={mark.id}><p className="line-clamp-2">{mark.verse}. {mark.quote}</p><div className="flex gap-3"><button type="button" className="min-h-10 underline" onClick={()=>edit(mark.id,false)}>Aplicar estilo actual</button><button type="button" className="min-h-10 underline" onClick={()=>edit(mark.id,true)}>Quitar marca</button></div></div>):<p>Tus resaltados aparecerán aquí.</p>}</div>}
  </div>
}
