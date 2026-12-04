/** Candidatos del pasaje, no alineación certificada ni raíz etimológica española. */
export function normalizeStudyTerm(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim()}
function singular(value:string){return value.endsWith('ces')?`${value.slice(0,-3)}z`:value.length>4&&/[aeiou]s$/.test(value)?value.slice(0,-1):value}
export function studyGlossScore(term:string,glosses:Array<string|null|undefined>):number{
  const needle=normalizeStudyTerm(term)
  if(!/^\p{L}[\p{L}\p{M}]*$/u.test(needle))return 0
  let score=0
  for(const gloss of glosses){
    if(!gloss)continue
    for(const candidate of normalizeStudyTerm(gloss).split(/[;,+/|]/).map(value=>value.trim())){
      if(candidate===needle)score=Math.max(score,3)
      else if(needle.length<3)continue
      else if(singular(candidate)===singular(needle))score=Math.max(score,2)
      else if(candidate.split(/\s+/).some(word=>word===needle||singular(word)===singular(needle)))score=Math.max(score,1)
    }
  }
  return score
}
