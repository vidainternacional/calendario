/** Candidatos del pasaje: no certifica alineación entre traducciones. */
export function normalizeStudyTerm(value:string){return value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es').trim()}
const irregular:Record<string,string[]>={dijo:['decir'],dijeron:['decir'],dice:['decir'],dicen:['decir'],decía:['decir'],decían:['decir'],dicho:['decir'],es:['ser'],era:['ser'],eran:['ser'],son:['ser'],fue:['ser','ir'],fueron:['ser','ir'],sea:['ser'],sean:['ser'],está:['estar'],están:['estar'],estaba:['estar'],estaban:['estar'],estuvo:['estar'],estuvieron:['estar'],hizo:['hacer'],hicieron:['hacer'],hace:['hacer'],hacen:['hacer'],hecho:['hacer'],tiene:['tener'],tienen:['tener'],tenía:['tener'],tenían:['tener'],tuvo:['tener'],tuvieron:['tener'],dio:['dar'],dieron:['dar'],da:['dar'],dan:['dar'],vio:['ver'],vieron:['ver'],ve:['ver'],ven:['ver','venir'],viose:['ver'],vino:['venir'],vinieron:['venir'],viene:['venir'],vienen:['venir'],ha:['haber'],han:['haber'],había:['haber'],hubo:['haber'],haya:['haber'],hayan:['haber'],creó:['crear'],creo:['creer'],atiende:['atender'],atienden:['atender'],atienda:['atender'],atiendan:['atender']}
function inflected(term:string,infinitive:string){
  const original=term.toLocaleLowerCase('es').normalize('NFC'),known=irregular[original]
  if(known)return known.some(lemma=>normalizeStudyTerm(lemma)===infinitive)
  const ending=infinitive.slice(-2),stem=infinitive.slice(0,-2),needle=normalizeStudyTerm(term)
  if(stem.length<2||!['ar','er','ir'].includes(ending))return false
  if(['e','as','a','emos','eis','an','ia','ias','iamos','iais','ian'].some(suffix=>needle===infinitive+suffix))return true
  const participle=stem+(ending==='ar'?'ad':'id')
  if(['o','a','os','as'].some(suffix=>needle===participle+suffix))return true
  const endings=ending==='ar'?['o','as','a','amos','ais','an','aba','abas','abamos','aban','aste','asteis','aron','e','es','emos','en','ado','ando']:['o','es','e','emos','imos','en','ia','ias','iamos','ian','i','iste','isteis','io','ieron','a','as','amos','an','ido','iendo']
  return endings.some(suffix=>needle===stem+suffix)
}
const diacriticPairs=new Set(['de','el','mas','mi','se','si','te','tu'])
function equivalent(term:string,gloss:string){
  const needle=normalizeStudyTerm(term),candidate=normalizeStudyTerm(gloss)
  const spelling=term.toLocaleLowerCase('es').normalize('NFC')
  if(candidate===needle)return !diacriticPairs.has(needle)||spelling===gloss?3:0
  if(irregular[spelling]?.some(lemma=>normalizeStudyTerm(lemma)===candidate))return 1
  if(needle.length<3)return 0
  if(needle===candidate+'s'||needle===candidate+'es'||candidate.endsWith('z')&&needle===candidate.slice(0,-1)+'ces'||candidate===needle+'s'||candidate===needle+'es')return 2
  return inflected(term,candidate)?1:0
}
export function studyGlossScore(term:string,glosses:Array<string|null|undefined>):number{
  const needle=normalizeStudyTerm(term)
  if(!/^\p{L}[\p{L}\p{M}]*$/u.test(needle))return 0
  let score=0
  for(const gloss of glosses){
    if(!gloss)continue
    const alternatives=gloss.toLocaleLowerCase('es').normalize('NFC').replace(/\([^)]*\)/g,'').split(/[;,+/|]/)
    for(const value of alternatives){
      const candidate=value.trim()
      score=Math.max(score,equivalent(term,candidate))
      if(needle.length>=3&&candidate.includes(' ')&&candidate.split(/\s+/).some(word=>equivalent(term,word)>0))score=Math.max(score,1)
    }
  }
  return score
}
