export type WorkingVerse={id:string;book:string;chapter:number;verse:number;reference:string;text:string;translation:string;translationName?:string}
export const selectionKey=(owner:string)=>`vida-biblia-trabajo-v1:${encodeURIComponent(owner)}`
export function readWorkingSelection(owner:string):WorkingVerse[]{
  if(!owner||typeof window==='undefined')return[]
  const value=JSON.parse(localStorage.getItem(selectionKey(owner))??'[]')
  if(!Array.isArray(value))throw Error('selection-format')
  const seen=new Set<string>()
  return value.filter((item):item is WorkingVerse=>{
    if(!item||typeof item.book!=='string'||!Number.isSafeInteger(item.chapter)||item.chapter<1||!Number.isSafeInteger(item.verse)||item.verse<1||typeof item.reference!=='string'||typeof item.text!=='string'||!item.text.trim()||typeof item.translation!=='string')return false
    const id=`${item.book}:${item.chapter}:${item.verse}`
    if(item.id!==id||seen.has(id))return false
    seen.add(id);return true
  })
}
export function saveWorkingSelection(owner:string,items:WorkingVerse[]){
  if(!owner||typeof window==='undefined')return false
  try{localStorage.setItem(selectionKey(owner),JSON.stringify(items));return true}catch{return false}
}
export function replaceChapterSelection(items:WorkingVerse[],book:string,chapter:number,chosen:WorkingVerse[]){
  const ids=new Set(chosen.map(item=>item.id))
  const retained=items.filter(item=>item.book!==book||item.chapter!==chapter||ids.has(item.id))
  return [...retained,...chosen.filter(item=>!retained.some(previous=>previous.id===item.id))]
}
