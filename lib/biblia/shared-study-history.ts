import type {StudyTarget} from './embedded-study-scope'
export type SharedStudyEntry={target:StudyTarget;translationId:string;translationName:string}
const key=(owner:string)=>`vida-estudio-compartido-v1:${owner}`
export function readSharedStudyHistory(owner?:string):SharedStudyEntry[]{
  if(!owner||typeof window==='undefined')return []
  try{
    const raw=JSON.parse(window.sessionStorage.getItem(key(owner))??'[]')
    if(!Array.isArray(raw))return []
    return raw.filter((entry):entry is SharedStudyEntry=>typeof entry?.target?.label==='string'&&entry.target.label.length<=500&&Array.isArray(entry.target.items)&&entry.target.items.length>0&&entry.target.items.length<=200&&entry.target.items.every((item:any)=>typeof item?.query==='string'&&item.query.length<=500&&typeof item.label==='string')&&typeof entry.translationId==='string'&&typeof entry.translationName==='string').slice(0,30)
  }catch{return []}
}
export function rememberSharedStudy(owner:string|undefined,entry:SharedStudyEntry,previous:SharedStudyEntry[]=[]){
  const merged=[entry,...readSharedStudyHistory(owner),...previous]
  const seen=new Set<string>()
  const next=merged.filter(item=>{const id=item.translationId+':'+item.target.label+':'+item.target.items.map(part=>part.query).join('|');if(seen.has(id))return false;seen.add(id);return true}).slice(0,30)
  if(owner&&typeof window!=='undefined')try{
    // Store references and search strings only, not results or personal notes.
    const compact=next.map(item=>({...item,target:{label:item.target.label,items:item.target.items.map(({query,label})=>({query,label}))}}))
    window.sessionStorage.setItem(key(owner),JSON.stringify(compact))
  }catch{}
  return next
}
