export type ReaderPosition={trad:string;libro:string;capitulo:number;verso?:number|null;seleccion?:number[];readingVerse?:number}
export function readWorkspace<T>(owner:string|undefined,part:string,persistent=false):T|null{
  if(!owner||typeof window==='undefined')return null
  try{return JSON.parse((persistent?window.localStorage:window.sessionStorage).getItem('vida-biblia-workspace-v2:'+owner+':'+part)??'null') as T|null}catch{return null}
}
export function writeWorkspace<T>(owner:string|undefined,part:string,value:T,persistent=false){
  if(!owner||typeof window==='undefined')return
  try{(persistent?window.localStorage:window.sessionStorage).setItem('vida-biblia-workspace-v2:'+owner+':'+part,JSON.stringify(value))}catch{}
}
export function readReaderPosition(owner?:string){
  const saved=readWorkspace<ReaderPosition>(owner,'position',true)
  return saved&&typeof saved.trad==='string'&&typeof saved.libro==='string'&&Number.isInteger(saved.capitulo)&&saved.capitulo>0?saved:null
}
