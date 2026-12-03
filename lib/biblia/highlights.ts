import { selectionPreferences,type SelectionPreferences } from '@/lib/biblia/reading-selection'
export type BibleHighlight={id:string;translation:string;book:string;chapter:number;verse:number;start:number;end:number;quote:string;settings:SelectionPreferences}
export function readHighlight(note:{id:string;contexto?:Record<string,unknown>}):BibleHighlight|null{
  const value=note.contexto?.vidaBibleHighlight as Partial<BibleHighlight>&{version?:number;active?:boolean}|undefined
  if(!value||value.version!==1||value.active===false||typeof value.translation!=='string'||typeof value.book!=='string'||typeof value.quote!=='string'||!Number.isInteger(value.chapter)||!Number.isInteger(value.verse)||!Number.isInteger(value.start)||!Number.isInteger(value.end)||value.start!<0||value.end!<=value.start!)return null
  return {id:note.id,translation:value.translation,book:value.book,chapter:value.chapter!,verse:value.verse!,start:value.start!,end:value.end!,quote:value.quote,settings:selectionPreferences(value.settings??null)}
}
export function applicableHighlights(marks:BibleHighlight[],translation:string,verse:number,text:string){return marks.filter(mark=>mark.translation===translation&&mark.verse===verse&&mark.end<=text.length&&text.slice(mark.start,mark.end)===mark.quote)}
export function wordRange(text:string,offset:number){
  for(const match of text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)){const start=match.index!,end=start+match[0].length;if(offset>=start&&offset<=end)return{start,end,quote:text.slice(start,end)}}
  return null
}
