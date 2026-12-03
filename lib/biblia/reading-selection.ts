export type SelectionPreferences = { multiple: boolean; style: 'fondo' | 'borde'; color: 'violeta' | 'azul' | 'dorado' | 'verde' | 'rosa' | 'turquesa' | 'naranja' | 'rojo' }
export const DEFAULT_SELECTION: SelectionPreferences = { multiple: true, style: 'fondo', color: 'violeta' }
export function selectionPreferences(raw: Partial<SelectionPreferences> | null): SelectionPreferences {
  return { multiple: raw?.multiple !== false, style: raw?.style === 'borde' ? 'borde' : 'fondo', color: raw?.color && ['azul','dorado','verde','rosa','turquesa','naranja','rojo'].includes(raw.color) ? raw.color : 'violeta' }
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
  return `${preferences.style === 'borde' ? 'ring-2' : `ring-1 ${colors[0]}`} ${colors[1]}`
}
