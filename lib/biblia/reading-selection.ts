export type SelectionPreferences = { multiple: boolean; style: 'fondo' | 'borde'; color: 'violeta' | 'azul' | 'dorado' }
export const DEFAULT_SELECTION: SelectionPreferences = { multiple: true, style: 'fondo', color: 'violeta' }
export function selectionPreferences(raw: Partial<SelectionPreferences> | null): SelectionPreferences {
  return { multiple: raw?.multiple !== false, style: raw?.style === 'borde' ? 'borde' : 'fondo', color: raw?.color === 'azul' || raw?.color === 'dorado' ? raw.color : 'violeta' }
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
