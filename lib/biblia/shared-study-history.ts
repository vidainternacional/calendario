import type {StudyTarget} from './embedded-study-scope'
export type SharedStudyEntry={target:StudyTarget;translationId:string;translationName:string}
const key=(owner:string)=>'vida-estudio-compartido-v1:'+owner
const memory=new Map<string,SharedStudyEntry[]>()
const entryId=(item:SharedStudyEntry)=>item.translationId+':'+item.target.label+':'+item.target.items.map(part=>part.query).join('|')
function merge(entries:SharedStudyEntry[]){
  const seen=new Set<string>()
  return entries.filter(item=>{const id=entryId(item);if(seen.has(id))return false;seen.add(id);return true}).slice(0,30)
}
function parse(raw:string|null):SharedStudyEntry[]{
  try{const value=JSON.parse(raw??'[]');if(!Array.isArray(value))return []
    return value.filter((entry):entry is SharedStudyEntry=>typeof entry?.target?.label==='string'&&entry.target.label.length<=500&&Array.isArray(entry.target.items)&&entry.target.items.length>0&&entry.target.items.length<=200&&entry.target.items.every((item:any)=>typeof item?.query==='string'&&item.query.length<=500&&typeof item.label==='string')&&typeof entry.translationId==='string'&&typeof entry.translationName==='string').slice(0,30)
  }catch{return []}
}
export function readSharedStudyHistory(owner?:string):SharedStudyEntry[]{
  if(!owner||typeof window==='undefined')return []
  let saved:SharedStudyEntry[]=[]
  try{saved=parse(window.sessionStorage.getItem(key(owner)))}catch{}
  return merge([...(memory.get(owner)??[]),...saved])
}
export function rememberSharedStudy(owner:string|undefined,entry:SharedStudyEntry,previous:SharedStudyEntry[]=[]){
  const next=merge([entry,...readSharedStudyHistory(owner),...previous])
  if(owner&&typeof window!=='undefined'){
    const compact=next.map(item=>({...item,target:{label:item.target.label,items:item.target.items.map(({query,label})=>({query,label}))}}))
    memory.set(owner,compact)
    try{window.sessionStorage.setItem(key(owner),JSON.stringify(compact))}catch{}
  }
  return next
}
