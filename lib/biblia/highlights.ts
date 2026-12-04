import { selectionPreferences,type SelectionPreferences } from '@/lib/biblia/reading-selection'
export type BibleHighlight={id:string;translation:string;book:string;chapter:number;verse:number;start:number;end:number;quote:string;settings:SelectionPreferences;pen?:MarkerPreferences}
export function readHighlight(note:{id:string;contexto?:Record<string,unknown>}):BibleHighlight|null{
  const value=note.contexto?.vidaBibleHighlight as Partial<BibleHighlight>&{version?:number;active?:boolean}|undefined
  if(!value||value.version!==1||value.active===false||typeof value.translation!=='string'||typeof value.book!=='string'||typeof value.quote!=='string'||!Number.isInteger(value.chapter)||!Number.isInteger(value.verse)||!Number.isInteger(value.start)||!Number.isInteger(value.end)||value.start!<0||value.end!<=value.start!)return null
  return {id:note.id,translation:value.translation,book:value.book,chapter:value.chapter!,verse:value.verse!,start:value.start!,end:value.end!,quote:value.quote,settings:selectionPreferences(value.settings??null),...(value.pen?{pen:markerPreferences(value.pen)}:{})}
}
export function applicableHighlights(marks:BibleHighlight[],translation:string,verse:number,text:string){return marks.filter(mark=>mark.translation===translation&&mark.verse===verse&&mark.end<=text.length&&text.slice(mark.start,mark.end)===mark.quote)}
export function wordRange(text:string,offset:number){
  for(const match of text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)){const start=match.index!,end=start+match[0].length;if(offset>=start&&offset<=end)return{start,end,quote:text.slice(start,end)}}
  return null
}

export type BiblePaintWord={translation:string;verse:number;start:number;end:number;quote:string;text:string}
/** Une solo palabras alcanzadas y el espacio entre palabras adyacentes. */
export function mergePaintWords(words:BiblePaintWord[]):BiblePaintWord[]{
  const groups=new Map<string,BiblePaintWord[]>()
  for(const word of words){const key=`${word.translation}:${word.verse}`;groups.set(key,[...(groups.get(key)??[]),word])}
  const result:BiblePaintWord[]=[]
  for(const group of groups.values()){
    let current:BiblePaintWord|null=null
    for(const word of group.sort((a,b)=>a.start-b.start)){
      if(current&&(word.start<=current.end||current.text.slice(current.end,word.start).trim()==='')){
        current.end=Math.max(current.end,word.end);current.quote=current.text.slice(current.start,current.end)
      }else{if(current)result.push(current);current={...word}}
    }
    if(current)result.push(current)
  }
  return result
}

export type MarkerPreferences={color:SelectionPreferences['color'];opacity:number;thickness:number}
export const DEFAULT_MARKER:MarkerPreferences={color:'dorado',opacity:35,thickness:16}
export function markerPreferences(value:Partial<MarkerPreferences>|null):MarkerPreferences{
  return {color:selectionPreferences({color:value?.color}).color,...(!value?.color?{color:DEFAULT_MARKER.color}:{}),opacity:typeof value?.opacity==='number'&&Number.isFinite(value.opacity)?Math.min(60,Math.max(5,value.opacity)):35,thickness:typeof value?.thickness==='number'&&Number.isFinite(value.thickness)?Math.min(32,Math.max(4,value.thickness)):16}
}
export function markerColor(value:MarkerPreferences){const rgb={violeta:[139,92,246],azul:[59,130,246],dorado:[245,158,11],verde:[16,185,129],rosa:[236,72,153],turquesa:[6,182,212],naranja:[249,115,22],rojo:[239,68,68]}[value.color];return `rgba(${rgb.join(',')},${value.opacity/100})`}
export function markerAppearance(value:MarkerPreferences){const color=markerColor(value),half=value.thickness/2;return{backgroundColor:'transparent',color:'inherit',paddingBlock:`calc(max(0px, ${value.thickness}px - 1em) / 2)`,boxDecorationBreak:'clone' as const,WebkitBoxDecorationBreak:'clone' as const,backgroundImage:`linear-gradient(transparent calc(50% - ${half}px),${color} calc(50% - ${half}px),${color} calc(50% + ${half}px),transparent calc(50% + ${half}px))`}}

type MarkerNote={id:string;tipo?:string;titulo?:string;contenido?:string;contexto?:Record<string,unknown>}
export function readHighlights(note:MarkerNote):BibleHighlight[]{
  const store=note.contexto?.vidaBibleMarkerStore as {version?:number;marks?:unknown[]}|undefined
  if(store?.version===1&&Array.isArray(store.marks))return store.marks.flatMap(value=>{if(!value||typeof value!=='object')return[];const raw=value as Record<string,unknown>;if(typeof raw.id!=='string')return[];const mark=readHighlight({id:raw.id,contexto:{vidaBibleHighlight:raw}});return mark?[mark]:[]})
  const mark=readHighlight(note);return mark?[mark]:[]
}
/** Anotaciones automáticas se conservan para sincronizar, pero no son notas creadas por el usuario. */
export function isMarkerStorageNote(note:MarkerNote){
  const store=note.contexto?.vidaBibleMarkerStore as {version?:number}|undefined
  if(store?.version===1)return Boolean((!note.tipo||note.tipo==='versiculo')&&note.titulo?.startsWith('Marcas · ')&&note.contenido==='Anotaciones privadas de lectura bíblica')
  const mark=note.contexto?.vidaBibleHighlight as {quote?:string;version?:number}|undefined
  return Boolean(mark?.version===1&&note.titulo?.startsWith('Resaltado · ')&&note.contenido===mark.quote)
}

/** Recorta solo la tinta alcanzada; no modifica el texto ni las notas. */
export function eraseHighlight(mark:BibleHighlight,ranges:Array<{translation:string;verse:number;start:number;end:number;quote:string}>):BibleHighlight[]{
  let parts=[mark]
  for(const range of ranges){
    if(range.translation!==mark.translation||range.verse!==mark.verse)continue
    parts=parts.flatMap(part=>{
      const start=Math.max(part.start,range.start),end=Math.min(part.end,range.end)
      if(start>=end||part.quote.slice(start-part.start,end-part.start)!==range.quote.slice(start-range.start,end-range.start))return[part]
      return [[part.start,start],[end,part.end]].flatMap(([a,b])=>{
        const quote=part.quote.slice(a-part.start,b-part.start),leading=quote.length-quote.trimStart().length,trailing=quote.length-quote.trimEnd().length
        return quote.trim()?[{...part,start:a+leading,end:b-trailing,quote:quote.trim()}]:[]
      })
    })
  }
  return parts
}
