export type StudyItem={query:string;label:string;text?:string}
export type StudyTarget={label:string;items:StudyItem[]}
export type StudyScope='verse'|'selection'|'chapter'
export type StudyChoice={scope:StudyScope;caption:string;target:StudyTarget}

/** Las herramientas de estudio leen solo los versículos del capítulo visible.
 * No reciben el historial global de selecciones ni modifican marcas o favoritos.
 */
export function localStudyChoices(book:string,name:string,chapter:number,verses:Array<{n:number;t:string}>,selected:ReadonlySet<number>,active:number|null):StudyChoice[]{
  if(!book||!name||!verses.length)return []
  const base=`${name} ${chapter}`,query=`${book} ${chapter}`
  const item=(verse:{n:number;t:string}):StudyItem=>({query:`${query}:${verse.n}`,label:`${base}:${verse.n}`,text:verse.t})
  const local=verses.filter(v=>selected.has(v.n))
  const current=verses.find(v=>v.n===active&&selected.has(v.n))??local.at(-1)
  const choices:StudyChoice[]=[]
  if(current)choices.push({scope:'verse',caption:'Versículo activo',target:{label:item(current).label,items:[item(current)]}})
  if(local.length>1)choices.push({scope:'selection',caption:`Selección actual · ${local.length} versículos`,target:{label:`${base}:${local.map(v=>v.n).join(', ')}`,items:local.map(item)}})
  choices.push({scope:'chapter',caption:'Capítulo completo',target:{label:base,items:[{query,label:base}]}})
  return choices
}

/** El motor principal admite una referencia singular; una lista o rango se
 * descompone para que no se pierdan versículos ni se rellenen huecos.
 */
export function manualStudyTarget(raw:string):StudyTarget|null{
  const label=raw.trim()
  if(!label||label.length>500)return null
  const parsed=/^(.+?\s+\d{1,3}):\s*(\d{1,3}(?:\s*[-–,]\s*\d{1,3})*)$/.exec(label)
  if(!parsed)return {label,items:[{query:label,label}]}
  const numbers=new Set<number>()
  for(const part of parsed[2].split(',')){
    const bounds=part.trim().split(/[-–]/).map(Number)
    if(bounds.length>2||bounds.some(n=>!Number.isInteger(n)||n<1||n>200)||bounds.length===2&&bounds[0]>bounds[1])return null
    for(let n=bounds[0];n<=(bounds[1]??bounds[0]);n++)numbers.add(n)
  }
  return {label,items:[...numbers].map(n=>({query:`${parsed[1]}:${n}`,label:`${parsed[1]}:${n}`}))}
}
