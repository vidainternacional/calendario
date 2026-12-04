export type SelectionPreferences = { multiple: boolean; style: 'fondo' | 'borde' | 'subrayado' | 'inverso'; intensity?:number; color: 'violeta' | 'azul' | 'dorado' | 'verde' | 'rosa' | 'turquesa' | 'naranja' | 'rojo' }
export const DEFAULT_SELECTION: SelectionPreferences = { multiple: true, style: 'fondo', color: 'violeta' }
export function selectionPreferences(raw: Partial<SelectionPreferences> | null): SelectionPreferences {
  return { multiple: raw?.multiple !== false, style: raw?.style && ['borde','subrayado','inverso'].includes(raw.style) ? raw.style : 'fondo', intensity:typeof raw?.intensity==='number'&&Number.isFinite(raw.intensity)?Math.min(100,Math.max(raw?.style==='inverso'?85:5,raw.intensity)):(raw?.style==='inverso'?100:15), color: raw?.color && ['azul','dorado','verde','rosa','turquesa','naranja','rojo'].includes(raw.color) ? raw.color : 'violeta' }
}
export function toggleVerseSelection(previous: Set<number>, number: number, multiple: boolean) {
  const next = multiple ? new Set(previous) : new Set<number>()
  if (previous.has(number)) next.delete(number)
  else next.add(number)
  return next
}
export function verseNumbersLabel(numbers: number[]): string {
  const sorted = [...new Set(numbers)].sort((a,b)=>a-b), ranges: string[]=[]
  for(let index=0;index<sorted.length;index++) { const start=sorted[index];let end=start;while(sorted[index+1]===end+1)end=sorted[++index];ranges.push(start===end?String(start):`${start}-${end}`) }
  return ranges.join(',')
}

export function selectionClasses(preferences: SelectionPreferences): string {
  const colors = {
    violeta: ['bg-violet-500/15','ring-violet-400'], azul: ['bg-blue-500/15','ring-blue-400'],
    dorado: ['bg-amber-500/15','ring-amber-400'], verde: ['bg-emerald-500/15','ring-emerald-400'],
    rosa: ['bg-pink-500/15','ring-pink-400'], turquesa: ['bg-cyan-500/15','ring-cyan-400'],
    naranja: ['bg-orange-500/15','ring-orange-400'], rojo: ['bg-red-500/15','ring-red-400'],
  }[preferences.color]
  return preferences.style==='subrayado'?'rounded-none':`${preferences.style === 'borde' ? 'ring-2' : preferences.style==='inverso'?'ring-1':`ring-1 ${colors[0]}`} ${colors[1]}`
}

export function selectionAppearance(preferences:SelectionPreferences,mode:'claro'|'oscuro'|'sepia'='claro'){
  const rgb={violeta:[139,92,246],azul:[59,130,246],dorado:[245,158,11],verde:[16,185,129],rosa:[236,72,153],turquesa:[6,182,212],naranja:[249,115,22],rojo:[239,68,68]}[preferences.color]
  const dark={violeta:[46,16,101],azul:[23,37,84],dorado:[69,26,3],verde:[2,44,34],rosa:[80,7,36],turquesa:[8,51,68],naranja:[67,20,7],rojo:[69,10,10]}[preferences.color]
  const alpha=Math.min(100,Math.max(5,preferences.intensity??15))/100
  const color=`rgba(${rgb.join(',')},${alpha})`
  if(preferences.style==='inverso')return {backgroundColor:`rgba(${dark.join(',')},${Math.max(.85,alpha)})`,color:'#ffffff'}
  if(preferences.style==='subrayado')return {backgroundColor:'transparent',textDecorationLine:'underline',textDecorationThickness:'3px',textDecorationColor:color,textUnderlineOffset:'5px'}
  if(preferences.style==='borde')return {backgroundColor:'transparent',boxShadow:`0 0 0 2px ${color}`}
  const base=mode==='oscuro'?[2,6,23]:mode==='sepia'?[239,229,208]:[247,247,244]
  const luminance=rgb.map((value,index)=>(value*alpha+base[index]*(1-alpha))/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0)
  return {backgroundColor:color,color:luminance>.179?'#000000':'#ffffff'}
}
