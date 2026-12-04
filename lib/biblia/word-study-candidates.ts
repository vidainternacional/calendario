import type { cargarPalabrasDelVersiculo } from '@/app/actions/biblia-palabras'
import { studyGlossScore } from '@/lib/biblia/word-study-match'
export type WordStudyResult=Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
export function studyCandidates(result:WordStudyResult|null,term:string){
  if(!result||result.status!=='ready')return []
  const semitic=result.editions.some(edition=>edition.language==='hebrew'||edition.language==='aramaic')
  const candidates=result.editions.flatMap((edition,editionIndex)=>semitic&&edition.language==='greek'?[]:edition.words.map(word=>({edition,word,id:`${editionIndex}:${word.displayWordIndex}`}))).map(item=>{
    const primary=studyGlossScore(term,[item.word.glossEs,...item.word.morphemes.map(part=>part.glossEs)])
    const alternatives=studyGlossScore(term,item.word.morphemes.flatMap(part=>[...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[])]))
    return {...item,score:primary*10+alternatives}
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
  const seen=new Set<string>()
  return candidates.filter(item=>{const key=item.word.morphemes.filter(part=>part.tokenKind==='word').map(part=>part.lexicalId).join('|')||item.id;if(seen.has(key))return false;seen.add(key);return true})
}
