'use client'
import { useEffect,useRef,useState } from 'react'
import { createPortal } from 'react-dom'
import { Highlighter,Eraser,MousePointer2,Bookmark,Volume2,Square,NotebookPen } from 'lucide-react'
import { crearNotaBiblicaLocal,leerNotasBiblicasLocales,guardarNotasBiblicasLocales,reemplazarNotasBiblicasLocalesDesdeServidor,type NotaBiblicaLocal } from '@/lib/biblia/notes-local'
import { obtenerNotasBiblicasRemotasMezcladas } from '@/lib/biblia/notes-remote'
import { MARKS_CHANGED,readHighlight,readHighlights,eraseHighlight,mergePaintWords,markerColor,wordRange,type MarkerPreferences,type BiblePaintWord,type BibleHighlight } from '@/lib/biblia/highlights'
import { projectRv1909Highlight } from '@/lib/biblia/rv1909-spacing'
import type { SelectionPreferences } from '@/lib/biblia/reading-selection'
import { hapticFeedback } from '@/lib/ui/interaction-feedback'
import { mostrarToast } from '@/lib/ui/toast'
export type BibleInteraction='leer'|'seleccionar'|'marcador'

type Draft=Omit<BibleHighlight,'id'|'settings'|'book'|'chapter'>&{text?:string}
function caret(x:number,y:number){
  const doc=document as Document&{caretPositionFromPoint?:(x:number,y:number)=>{offsetNode:Node;offset:number}|null;caretRangeFromPoint?:(x:number,y:number)=>Range|null}
  const point=doc.caretPositionFromPoint?.(x,y)
  if(point)return{node:point.offsetNode,offset:point.offset}
  const range=doc.caretRangeFromPoint?.(x,y)
  return range?{node:range.startContainer,offset:range.startOffset}:null
}
function rangeForWord(slot:HTMLElement,start:number,end:number){
  const walker=document.createTreeWalker(slot,NodeFilter.SHOW_TEXT);let node:Node|null,offset=0,first:{node:Node;offset:number}|null=null
  while((node=walker.nextNode())){const length=node.textContent?.length??0;if(!first&&start<offset+length)first={node,offset:start-offset};if(first&&end<=offset+length){const range=document.createRange();range.setStart(first.node,first.offset);range.setEnd(node,end-offset);return range}offset+=length}
  return null
}
export type BibleNoteQuote={id:string;reference:string;text:string;verse:number;translation:string;translationName?:string;book?:string;chapter?:number}
type PaintRect={left:number;top:number;width:number;height:number}
export default function BibleReaderTools({active=true,userId,book,bookName,chapter,mode,onMode,settings,onMarks,palette,pen,theme,reading,onAudio,selected,onSendNote,onRemoveSelected,onClearSelected,onVisitSelected}:{active?:boolean;userId?:string;book:string;bookName:string;chapter:number;mode:BibleInteraction;onMode:(mode:BibleInteraction)=>void;settings:SelectionPreferences;onMarks:(marks:BibleHighlight[])=>void;palette:string;pen:MarkerPreferences;theme:'claro'|'oscuro'|'sepia';reading:boolean;onAudio:(items?:BibleNoteQuote[])=>void;selected:BibleNoteQuote[];onSendNote:(items:BibleNoteQuote[])=>Promise<void>;onRemoveSelected?:(id:string)=>void;onClearSelected?:()=>void;onVisitSelected?:(item:BibleNoteQuote)=>void}){
  const [erasing,setErasing]=useState(false)
  const hold=useRef<ReturnType<typeof setTimeout>|null>(null),held=useRef(false)
  useEffect(()=>{
    const stop=(event:Event)=>{if((event.target as Element)?.closest?.('[aria-label="Herramientas de lectura"]')){event.preventDefault();window.getSelection()?.removeAllRanges()}}
    document.addEventListener('selectstart',stop,true);document.addEventListener('contextmenu',stop,true)
    return()=>{document.removeEventListener('selectstart',stop,true);document.removeEventListener('contextmenu',stop,true)}
  },[])
  const cancelHold=()=>{if(hold.current)clearTimeout(hold.current);hold.current=null}
  useEffect(()=>()=>{if(hold.current)clearTimeout(hold.current)},[])
  const [notes,setNotes]=useState<NotaBiblicaLocal[]>([])
  const [listOpen,setListOpen]=useState(false)
  const [tab,setTab]=useState<'selection'|'marks'>('marks')
  const [excluded,setExcluded]=useState<Set<string>>(new Set())
  const [marksToRemove,setMarksToRemove]=useState<{book:string;chapter:number;ids:string[]}|null>(null)
  const [sending,setSending]=useState(false)
  const [copyMessage,setCopyMessage]=useState('')
  const [preview,setPreview]=useState<PaintRect[]>([])
  const current=useRef({book,bookName,chapter,mode,settings,pen,userId,onMarks,erasing});useEffect(()=>{current.current={book,bookName,chapter,mode,settings,pen,userId,onMarks,erasing}},[book,bookName,chapter,mode,settings,pen,userId,onMarks,erasing])
  useEffect(()=>{
    if(!userId)return
    let active=true
    const publish=(values:NotaBiblicaLocal[])=>{if(active){setNotes(values);onMarks(values.flatMap(readHighlights))}}
    const load=async()=>{
      const local=await Promise.resolve(leerNotasBiblicasLocales(userId));publish(local)
      try{
        const remote=await obtenerNotasBiblicasRemotasMezcladas(userId,local)
        if(!active||!remote.actualizadas||JSON.stringify(leerNotasBiblicasLocales(userId))!==JSON.stringify(local))return
        if(reemplazarNotasBiblicasLocalesDesdeServidor(remote.notas,userId))publish(remote.notas)
      }catch{}
    }
    const refresh=()=>publish(leerNotasBiblicasLocales(userId))
    void load();window.addEventListener('storage',refresh);window.addEventListener(MARKS_CHANGED,refresh)
    return()=>{active=false;window.removeEventListener('storage',refresh);window.removeEventListener(MARKS_CHANGED,refresh)}
  },[userId,onMarks])
  const publish=(values:NotaBiblicaLocal[])=>{setNotes(values);onMarks(values.flatMap(readHighlights))}
  const save=useRef<(drafts:Draft[],target?:{book:string;bookName:string;chapter:number})=>void>(()=>{})
  useEffect(()=>{save.current=(drafts,target)=>{
    const context=target?{...current.current,...target,erasing:false}:current.current
    if(!context.userId){mostrarToast('Inicia sesión para guardar tus marcas.','error');return}
    if(context.erasing){
      let changed=false
      const values=leerNotasBiblicasLocales(context.userId).map(note=>{
        const active=readHighlights(note).filter(mark=>mark.book===context.book&&mark.chapter===context.chapter)
        const replacements=new Map<string,Record<string,unknown>[]>()
        for(const mark of active){
          const parts=eraseHighlight(mark,drafts)
          if(parts.length===1&&parts[0]===mark)continue
          changed=true
          replacements.set(mark.id,parts.map(part=>({...part,id:crypto.randomUUID(),version:1,active:true})))
        }
        if(!replacements.size)return note
        const store=note.contexto.vidaBibleMarkerStore as {marks?:Array<Record<string,unknown>>}|undefined
        if(store?.marks)return{...note,actualizadaEn:new Date().toISOString(),contexto:{...note.contexto,vidaBibleMarkerStore:{...store,marks:store.marks.flatMap(mark=>replacements.has(String(mark.id))?[{...mark,active:false},...replacements.get(String(mark.id))!]:[mark])}}}
        return{...note,actualizadaEn:new Date().toISOString(),contexto:{...note.contexto,vidaBibleHighlight:{...(note.contexto.vidaBibleHighlight as object),active:false},vidaBibleMarkerStore:{version:1,book:context.book,chapter:context.chapter,translation:active[0].translation,marks:replacements.get(note.id)??[]}}}
      })
      if(changed){if(guardarNotasBiblicasLocales(values,context.userId))publish(values);else mostrarToast('No se pudo guardar el borrado en este dispositivo.','error')}
      return
    }
    const groups=new Map<string,Draft[]>()
    for(const draft of drafts){if(!draft.translation||!draft.quote.trim()||draft.quote.length>30000||!Number.isInteger(draft.verse))continue;groups.set(draft.translation,[...(groups.get(draft.translation)??[]),draft])}
    for(const [translation,items] of groups){
      const values=leerNotasBiblicasLocales(context.userId)
      const existing=values.find(note=>{const store=note.contexto?.vidaBibleMarkerStore as {version?:number;book?:string;chapter?:number;translation?:string}|undefined;return store?.version===1&&store.book===context.book&&store.chapter===context.chapter&&store.translation===translation})
      const stored=existing?.contexto.vidaBibleMarkerStore as {marks?:Array<Record<string,unknown>>}|undefined
      const marks=[...(stored?.marks??[])]
      for(const {text,...draft} of items){
        const index=marks.findIndex(mark=>{
          if(mark.verse!==draft.verse)return false
          const saved=readHighlight({id:String(mark.id),contexto:{vidaBibleHighlight:mark}})
          const visible=text&&saved?projectRv1909Highlight(saved,text):mark
          return visible?.start===draft.start&&visible.end===draft.end
        })
        const mark={...draft,id:index>=0?marks[index].id:crypto.randomUUID(),book:context.book,chapter:context.chapter,settings:context.settings,pen:context.pen,version:1,active:true}
        if(index>=0)marks[index]=mark;else marks.push(mark)
      }
      const note=crearNotaBiblicaLocal({...existing,titulo:existing?.titulo??`Marcas · ${context.bookName} ${context.chapter}`,contenido:existing?.contenido??'Anotaciones privadas de lectura bíblica',tipo:existing?.tipo??'versiculo',referencia:existing?.referencia??`${context.bookName} ${context.chapter}`,origen:existing?.origen??'biblia_notas',contexto:{...existing?.contexto,vidaBibleMarkerStore:{version:1,book:context.book,chapter:context.chapter,translation,marks}},actualizadaEn:new Date().toISOString()})
      if(!guardarNotasBiblicasLocales([note,...values.filter(item=>item.id!==note.id)],context.userId)){mostrarToast('No se pudo guardar el resaltado en este dispositivo.','error');return}
    }
    publish(leerNotasBiblicasLocales(context.userId))
  }})
  useEffect(()=>{
    if(!active||mode!=='marcador')return
    window.getSelection()?.removeAllRanges()
    let whole:Draft|null=null,last:{x:number;y:number}|null=null,suppress=false
    const words=new Map<string,BiblePaintWord&{slot:HTMLElement}>()
    let frame:number|null=null,originals:BibleHighlight[]=[]
    const paint=()=>{
      frame=null
      if(current.current.erasing){
        const ranges=mergePaintWords([...words.values()])
        current.current.onMarks(originals.flatMap(mark=>mark.book===book&&mark.chapter===chapter?eraseHighlight(mark,ranges):[mark]))
        return
      }
      const rects:PaintRect[]=[]
      for(const word of mergePaintWords([...words.values()])){
        const slot=[...words.values()].find(item=>item.translation===word.translation&&item.verse===word.verse)?.slot
        const range=slot?rangeForWord(slot,word.start,word.end):null
        if(!range)continue
        for(const rect of range.getClientRects()){
          if(rect.width<=0||rect.height<=0||rect.bottom<0||rect.top>window.innerHeight)continue
          const next={left:rect.left,top:current.current.pen.style==='subrayado'?rect.bottom-current.current.pen.thickness:rect.top+(rect.height-current.current.pen.thickness)/2,width:rect.width,height:current.current.pen.thickness}
          const match=rects.find(box=>Math.abs(box.top-next.top)<2&&next.left<=box.left+box.width+1&&next.left+next.width>=box.left-1)
          if(match){const end=Math.max(match.left+match.width,next.left+next.width);match.left=Math.min(match.left,next.left);match.width=end-match.left}else rects.push(next)
        }
      }
      setPreview(rects)
    }
    const schedule=()=>{if(frame===null)frame=requestAnimationFrame(paint)}
    const hit=(x:number,y:number)=>{
      const slot=document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-vida-bible-text="true"]')
      if(!slot||slot.closest('[inert]')||!slot.getClientRects().length)return
      const point=caret(x,y);if(!point||!slot.contains(point.node))return
      const before=document.createRange();before.selectNodeContents(slot);before.setEnd(point.node,point.offset)
      const text=slot.textContent??'',part=wordRange(text,before.toString().length)
      if(!part)return
      const translation=slot.dataset.translation??'',verse=Number(slot.dataset.verse),key=`${translation}:${verse}:${part.start}:${part.end}`
      if(!words.has(key)){words.set(key,{...part,translation,verse,text,slot});schedule()}
    }
    const down=(event:PointerEvent)=>{
      if(!event.isPrimary||event.button!==0)return
      suppress=false;whole=null;last=null;words.clear();originals=current.current.userId?leerNotasBiblicasLocales(current.current.userId).flatMap(readHighlights):[]
      const target=event.target as Element,slot=target.closest<HTMLElement>('[data-vida-bible-text="true"]')
      if(!slot){const paragraph=target.closest<HTMLElement>('[data-vida-marker-verse]'),text=paragraph?.dataset.markerText;if(paragraph&&text&&!paragraph.closest('[inert]')){whole={translation:paragraph.dataset.translation??'',verse:Number(paragraph.dataset.vidaMarkerVerse),start:0,end:text.length,quote:text,text};event.preventDefault()}return}
      event.preventDefault();window.getSelection()?.removeAllRanges();slot.setPointerCapture?.(event.pointerId)
      last={x:event.clientX,y:event.clientY};hit(last.x,last.y)
    }
    const move=(event:PointerEvent)=>{
      if(!event.isPrimary||!last)return
      event.preventDefault()
      const dx=event.clientX-last.x,dy=event.clientY-last.y,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6))
      for(let step=1;step<=steps;step++)hit(last.x+dx*step/steps,last.y+dy*step/steps)
      last={x:event.clientX,y:event.clientY}
    }
    const clear=()=>{if(frame!==null)cancelAnimationFrame(frame);frame=null;setPreview([]);if(current.current.erasing&&words.size)current.current.onMarks(originals);words.clear();last=null;whole=null;window.getSelection()?.removeAllRanges()}
    const up=(event:PointerEvent)=>{
      if(!event.isPrimary)return
      if(whole){const value=whole;clear();save.current([value]);suppress=true;return}
      if(!last)return
      hit(event.clientX,event.clientY)
      const ranges=mergePaintWords([...words.values()]).map(({translation,verse,start,end,quote,text})=>({translation,verse,start,end,quote,text}))
      clear();if(ranges.length)save.current(ranges);suppress=true
    }
    const click=(event:MouseEvent)=>{if(suppress){suppress=false;event.preventDefault();event.stopPropagation()}}
    const stopNative=(event:Event)=>{if((event.target as Element)?.closest?.('[data-vida-bible-text],[data-vida-marker-verse]')){event.preventDefault();window.getSelection()?.removeAllRanges()}}
    document.addEventListener('pointerdown',down,true);document.addEventListener('pointermove',move,{capture:true,passive:false});document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',clear,true);document.addEventListener('click',click,true);document.addEventListener('selectstart',stopNative,true);document.addEventListener('contextmenu',stopNative,true);document.addEventListener('touchstart',stopNative,{capture:true,passive:false});document.addEventListener('touchmove',stopNative,{capture:true,passive:false})
    return()=>{document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',clear,true);document.removeEventListener('click',click,true);document.removeEventListener('selectstart',stopNative,true);document.removeEventListener('contextmenu',stopNative,true);document.removeEventListener('touchstart',stopNative,true);document.removeEventListener('touchmove',stopNative,true);clear()}
  },[active,mode,book,chapter])
  const allMarks=notes.flatMap(readHighlights)
  const marks=allMarks.filter(mark=>mark.book===book&&mark.chapter===chapter)
  const edit=(ids:string[],remove:boolean)=>{
    if(!userId)return
    const selectedIds=new Set(ids)
    const updatedAt=new Date().toISOString()
    let changed=false
    const values=leerNotasBiblicasLocales(userId).map(note=>{
      const matches=new Set(readHighlights(note).filter(mark=>mark.book===book&&mark.chapter===chapter&&selectedIds.has(mark.id)).map(mark=>mark.id))
      if(!matches.size)return note
      changed=true
      const update=remove?{active:false}:{pen,settings}
      const store=note.contexto.vidaBibleMarkerStore as {version?:number;marks?:Array<Record<string,unknown>>}|undefined
      const contexto=store?.version===1&&Array.isArray(store.marks)
        ? {...note.contexto,vidaBibleMarkerStore:{...store,marks:store.marks.map(mark=>matches.has(String(mark?.id))?{...mark,...update}:mark)}}
        : {...note.contexto,vidaBibleHighlight:{...(note.contexto.vidaBibleHighlight as object),...update}}
      return {...note,actualizadaEn:updatedAt,contexto}
    }).sort((a,b)=>b.actualizadaEn.localeCompare(a.actualizadaEn))
    if(!changed)return true
    if(!guardarNotasBiblicasLocales(values,userId)){
      mostrarToast('No se pudo actualizar tus marcas en este dispositivo.','error')
      return false
    }
    publish(values)
    return true
  }
  const isMarked=(item:BibleNoteQuote)=>allMarks.some(mark=>{
    if(mark.book!==item.book||mark.chapter!==item.chapter||mark.verse!==item.verse||mark.translation!==item.translation)return false
    const visible=projectRv1909Highlight(mark,item.text)
    return visible?.start===0&&visible.end===item.text.length
  })
  const markSelected=(item:BibleNoteQuote)=>{
    if(!item.book||!item.chapter)return
    save.current([{translation:item.translation,verse:item.verse,start:0,end:item.text.length,quote:item.text,text:item.text}],{book:item.book,chapter:item.chapter,bookName:item.reference.replace(/\s\d+:\d+$/,'')})
  }
  const choices:BibleNoteQuote[]=tab==='selection'?selected:marks.map(mark=>({id:mark.id,reference:`${bookName} ${chapter}:${mark.verse}`,text:mark.quote,verse:mark.verse,translation:mark.translation}))
  const included=choices.filter(item=>!excluded.has(item.id))
  const includesAll=choices.length===included.length
  const removal=marksToRemove?.book===book&&marksToRemove.chapter===chapter?marksToRemove:null
  const openTab=(next:'selection'|'marks')=>{
    setTab(next)
    setExcluded(new Set())
    setMarksToRemove(null)
    setCopyMessage('')
  }

  return <><div className={`fixed bottom-[calc(env(safe-area-inset-bottom)+7rem)] right-3 z-[85] max-w-[calc(100vw-24px)] pointer-events-none rounded-2xl border p-1.5 font-sans text-xs shadow-sm ${palette}`}>
    <div role="toolbar" aria-label="Herramientas de lectura" className="pointer-events-auto flex select-none items-center gap-1" style={{WebkitTouchCallout:'none',WebkitUserSelect:'none',userSelect:'none'}} onContextMenu={event=>event.preventDefault()}>
      <button type="button" aria-label="Seleccionar versículos" aria-pressed={mode==='seleccionar'} onClick={()=>onMode(mode==='seleccionar'?'leer':'seleccionar')} className={`grid h-11 w-11 place-items-center rounded-full border ${mode==='seleccionar'?'border-violet-500 bg-violet-500/20':'border-current/20'}`}><MousePointer2 className="h-5 w-5"/></button>
      <button type="button" aria-label={erasing?'Borrador bíblico':'Marcador bíblico'} title={erasing?'Borrador · mantén presionado para volver al marcador':'Marcador · mantén presionado para borrar'} aria-pressed={mode==='marcador'} style={{touchAction:'none',WebkitTouchCallout:'none',WebkitUserSelect:'none',userSelect:'none'}} onPointerDown={event=>{if(!event.isPrimary||event.button!==0)return;event.preventDefault();held.current=false;cancelHold();hold.current=setTimeout(()=>{held.current=true;window.getSelection()?.removeAllRanges();hapticFeedback('mode');setErasing(value=>!value);onMode('marcador')},550)}} onPointerUp={cancelHold} onPointerLeave={cancelHold} onPointerCancel={()=>{cancelHold();held.current=false}} onContextMenu={event=>event.preventDefault()} onClick={event=>{if(held.current){event.preventDefault();held.current=false;return}onMode(mode==='marcador'?'leer':'marcador')}} className={`grid h-11 w-11 place-items-center rounded-full border ${mode==='marcador'?(erasing?'border-sky-500 bg-sky-500/20':'border-amber-500 bg-amber-500/25'):'border-current/20'}`}>{erasing?<Eraser className="h-5 w-5"/>:<Highlighter className="h-5 w-5"/>}</button>
      <button type="button" aria-label={`Mis marcas · ${marks.length}`} title="Guardados y selección" onClick={()=>{setListOpen(value=>!value);openTab(selected.length?'selection':'marks')}} aria-expanded={listOpen} className={`relative grid h-11 w-11 place-items-center rounded-full border ${listOpen?'border-violet-500 bg-violet-500/15':'border-current/20'}`}><Bookmark className="h-5 w-5"/><span className="absolute right-1 top-0 text-[9px]">{selected.length||marks.length}</span></button>
      <button type="button" aria-label={reading?'Detener lectura':'Escuchar selección o texto visible'} aria-pressed={reading} disabled={listOpen&&!included.length&&!reading} onClick={()=>onAudio(listOpen?included:undefined)} className={`grid h-11 w-11 place-items-center rounded-full border ${reading?'border-indigo-500 bg-indigo-500/20':'border-current/20'}`}>{reading?<Square className="h-5 w-5"/>:<Volume2 className="h-5 w-5"/>}</button>
      {listOpen&&<button type="button" aria-label="Enviar textos a una nota" disabled={!included.length||sending} onClick={async()=>{setSending(true);try{await onSendNote(included)}finally{setSending(false)}}} className="grid h-11 w-11 place-items-center rounded-full border border-current/20 disabled:opacity-40"><NotebookPen className="h-5 w-5"/></button>}

    </div>
    {listOpen&&<div aria-label="Guardados de lectura" className="pointer-events-auto max-h-56 max-w-[290px] space-y-2 overflow-y-auto border-t border-current/15 p-2">
      <div className="flex gap-3">
        <button type="button" aria-pressed={tab==='selection'} className={`min-h-10 border-b-2 font-semibold ${tab==='selection'?'border-current':'border-transparent opacity-70'}`} onClick={()=>openTab('selection')}>Seleccionados · {selected.length}</button>
        <button type="button" aria-pressed={tab==='marks'} className={`min-h-10 border-b-2 font-semibold ${tab==='marks'?'border-current':'border-transparent opacity-70'}`} onClick={()=>openTab('marks')}>Marcados · {marks.length}</button>
      </div>
      {choices.length>0&&<>
        <div className="flex flex-wrap gap-x-3">
          <button type="button" className="min-h-10 underline" onClick={()=>setExcluded(new Set(includesAll?choices.map(item=>item.id):[]))}>{includesAll?'Excluir todos':'Incluir todos'}</button>
          {tab==='selection'?<>
            {onClearSelected&&<button type="button" className="min-h-10 underline" onClick={onClearSelected}>Limpiar selección completa</button>}
            <button type="button" aria-label="Marcar todos los seleccionados" aria-pressed={selected.every(isMarked)} className="min-h-10 font-semibold underline" onClick={()=>selected.forEach(markSelected)}>{selected.every(isMarked)?'Todos marcados':'Marcar todos'}</button>
          </>:!removal&&<button type="button" className="min-h-10 underline" onClick={()=>setMarksToRemove({book,chapter,ids:marks.map(mark=>mark.id)})}>Quitar todas las marcas</button>}
        </div>
        {tab==='marks'&&removal&&<div className="border-y border-current/15 py-1">
          <p>¿Quitar las marcas de {bookName} {chapter}?</p>
          <div className="flex flex-wrap gap-x-3">
            <button type="button" className="min-h-10 font-semibold underline" onClick={()=>{if(edit(removal.ids,true))setMarksToRemove(null)}}>Quitar {removal.ids.length} {removal.ids.length===1?'marca':'marcas'}</button>
            <button type="button" className="min-h-10 underline" onClick={()=>setMarksToRemove(null)}>Cancelar</button>
          </div>
        </div>}
        <div>
          <button type="button" aria-label="Copiar selección" disabled={!included.length} className="min-h-10 underline disabled:opacity-40" onClick={async()=>{
            try {
              await navigator.clipboard.writeText(included.map(item=>`${item.reference} · ${item.translationName??item.translation}\n${item.text}`).join('\n\n'))
              setCopyMessage('Selección copiada')
            } catch {
              setCopyMessage('No se pudo copiar. Revisa el permiso de portapapeles del navegador.')
            }
          }}>Copiar selección</button>
          {copyMessage&&<p role="status" className="text-xs">{copyMessage}</p>}
        </div>
      </>}
      {choices.length?choices.map(item=><div key={item.id}>
        <label className="flex items-start gap-2">
          <input type="checkbox" aria-label={`Incluir ${item.reference} en las acciones`} checked={!excluded.has(item.id)} onChange={()=>setExcluded(previous=>{
            const next=new Set(previous)
            if(next.has(item.id))next.delete(item.id)
            else next.add(item.id)
            return next
          })}/>
          <span className="line-clamp-2">{item.reference} · {item.translationName??item.translation} — {item.text}</span>
        </label>
        {tab==='selection'?<div className="flex flex-wrap gap-x-3">
          {onVisitSelected&&<button type="button" className="min-h-10 underline" onClick={()=>{onVisitSelected(item);setListOpen(false)}}>Ir al pasaje</button>}
          {item.book&&item.chapter&&<button type="button" aria-label={`Marcar ${item.reference}`} aria-pressed={isMarked(item)} className={`min-h-10 underline ${isMarked(item)?`font-semibold ${theme==='oscuro'?'text-amber-400':'text-amber-700'}`:''}`} onClick={()=>markSelected(item)}>{isMarked(item)?'Marcado':'Marcar'}</button>}
          {onRemoveSelected&&<button type="button" aria-label={`Quitar ${item.reference} de la selección`} className="min-h-10 underline" onClick={()=>onRemoveSelected(item.id)}>Quitar</button>}
        </div>:<div className="flex gap-3">
          <button type="button" className="min-h-10 underline" onClick={()=>edit([item.id],false)}>Aplicar estilo actual</button>
          <button type="button" className="min-h-10 underline" onClick={()=>edit([item.id],true)}>Quitar marca</button>
        </div>}
      </div>):<p>{tab==='selection'?'Selecciona versículos para enviarlos juntos.':'Tus resaltados aparecerán aquí.'}</p>}
    </div>}
  </div>{active&&preview.length>0&&createPortal(<div aria-hidden="true" data-vida-marker-preview="true" className="pointer-events-none fixed inset-0 z-[84]" style={{mixBlendMode:theme==='oscuro'?'screen':'multiply'}}>{preview.map((rect,index)=><div key={index} style={{position:'fixed',...rect,borderRadius:3,backgroundColor:markerColor(pen)}}/>)}</div>,document.body)}</>
}
