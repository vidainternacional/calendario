'use client'
import {BOOKS} from '@/lib/biblia/libros-planes'
import {InlinePassage,usePlanReadingVersions} from '@/components/biblia/MysteryBookReading'
const names=[...BOOKS.map(([,name])=>name),'Salmo'].join('|')
const pattern=new RegExp('(?<![\\p{L}0-9])('+names+')\\s+(\\d{1,3}):(\\d{1,3})(?:[-–](\\d{1,3}))?(?!\\d)','giu')
export default function VideoLectura({text,userId=''}:{text:string;userId?:string}){
 const {versions,version,ready}=usePlanReadingVersions(userId,'devocionales','spa_r09')
 let cursor=0
 const parts=[]
 for(const match of text.matchAll(pattern)){
  const [reference,name,ch,v,end]=match
  const book=BOOKS.find(([,n])=>n.toLowerCase()===name.toLowerCase())?.[0]??'PSA'
  if(!+ch||!+v||Number(end??v)<+v)continue
  parts.push(text.slice(cursor,match.index),<InlinePassage key={match.index} version={version} versions={versions} ready={ready}
    passage={{reference,bookCode:book,chapter:+ch,start:+v,end:Number(end??v)}}/>)
  cursor=match.index+reference.length
 }
 return <div className="mt-6 whitespace-pre-wrap break-words text-base leading-8 text-slate-700">{parts}{text.slice(cursor)}</div>
}
