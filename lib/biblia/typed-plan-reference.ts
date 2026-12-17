import {BOOKS} from './libros-planes'
export type TypedBibleReference={bookCode:string;label:string;length:number;chapter?:number;start?:number;end?:number}
const names=[...BOOKS.map(([code,name])=>({code,name})),{code:'PSA',name:'Salmo'}].sort((a,b)=>b.name.length-a.name.length)
export function typedBibleReference(text:string):TypedBibleReference|null{
 for(const {code,name} of names){
  const match=new RegExp('(?:^|[^\\p{L}0-9])('+name+'(?:\\s+(\\d{1,3})(?::(\\d{1,3})(?:[-–](\\d{1,3}))?)?)?)$','iu').exec(text)
  if(!match)continue
  const [,label,c,a,b]=match,chapter=c?Number(c):undefined,start=a?Number(a):undefined,end=b?Number(b):start
  if(chapter===0||start===0||end===0||(start!==undefined&&end!==undefined&&end<start))return null
  return {bookCode:code,label,length:label.length,chapter,start,end}
 }return null
}
