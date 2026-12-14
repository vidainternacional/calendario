export type BibleTab='leer'|'estudio'|'comparar'|'notas'
export type ReaderPosition={trad:string;libro:string;capitulo:number;verso?:number|null;seleccion?:number[];readingVerse?:number}
export type WorkspaceUi={vista:BibleTab;visited:Record<BibleTab,boolean>;positions:Partial<Record<BibleTab,number>>;compareScroll?:number;tradComparada?:string;modoComparacion?:'dos'|'todas'}
const tabs=['leer','estudio','comparar','notas'] as const
export function readWorkspace<T>(owner:string|undefined,part:string,persistent=false):T|null{
  if(!owner||typeof window==='undefined')return null
  try{return JSON.parse((persistent?window.localStorage:window.sessionStorage).getItem('vida-biblia-workspace-v2:'+owner+':'+part)??'null') as T|null}catch{return null}
}
export function writeWorkspace<T>(owner:string|undefined,part:string,value:T,persistent=false){
  if(!owner||typeof window==='undefined')return
  try{(persistent?window.localStorage:window.sessionStorage).setItem('vida-biblia-workspace-v2:'+owner+':'+part,JSON.stringify(value))}catch{}
}
export function validTab(value:unknown):value is BibleTab{return tabs.includes(value as BibleTab)}
export function readReaderPosition(owner?:string){
  const saved=readWorkspace<ReaderPosition>(owner,'position',true)
  return saved&&typeof saved.trad==='string'&&typeof saved.libro==='string'&&Number.isInteger(saved.capitulo)&&saved.capitulo>0?saved:null
}
export function visibleReadingVerse(elements:Iterable<HTMLElement>,line:number):number|undefined{
  let nearest:number|undefined,distance=Infinity
  for(const el of elements){const rect=el.getBoundingClientRect();if(rect.height<=0||rect.bottom<=0||rect.top>=window.innerHeight)continue
    const value=Number(el.id.replace('versiculo-',''));if(!Number.isInteger(value)||value<1)continue
    const gap=rect.top<=line&&rect.bottom>=line?0:Math.min(Math.abs(rect.top-line),Math.abs(rect.bottom-line))
    if(gap<distance){distance=gap;nearest=value}
  }
  return nearest
}
