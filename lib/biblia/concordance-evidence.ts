import type {WordStudyResult} from './word-study-candidates'
export async function concordanceEvidence(text:string,result:WordStudyResult,lexicalId:string,language:WordStudyResult['editions'][number]['language']){
  const edition=result.editions.find(item=>item.language===language)
  const original=edition?.words.flatMap(word=>word.morphemes.filter(part=>part.lexicalId===lexicalId).map(part=>({form:part.surfaceForm||word.surfaceForm,gloss:part.glossEs??null})))??[]
  const positions=new Set<number>()
  const decision=result.status==='ready'?result.dictamen:undefined
  if(!edition||!decision||decision.language!==language||!globalThis.crypto?.subtle)return {original,positions:[] as number[]}
  const tokens=[...text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)]
  const sequence=tokens.map(token=>token[0].normalize('NFC').toLocaleLowerCase('es')).join(' ')
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sequence)))
  const hash=Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('')
  if(hash!==decision.texto)return {original,positions:[] as number[]}
  const morphemes=edition.words.flatMap(word=>word.morphemes)
  for(const [span,status,indices] of decision.grupos){
    if(status!=='directa'&&status!=='expresion')continue
    // Solo grupos íntegramente vinculados al identificador seleccionado.
    const matches=indices.length>0&&indices.every(index=>language==='hebrew'
      ?morphemes[index-1]?.lexicalId===lexicalId
      :edition.words.find(word=>word.displayWordIndex===index)?.morphemes.some(part=>part.lexicalId===lexicalId))
    if(matches)span.forEach(index=>{if(tokens[index])positions.add(index)})
  }
  return {original,positions:[...positions].sort((a,b)=>a-b)}
}
