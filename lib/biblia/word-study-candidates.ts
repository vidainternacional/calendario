import type { cargarPalabrasDelVersiculo } from '@/app/actions/biblia-palabras'
import { studyGlossScore,normalizeStudyTerm } from '@/lib/biblia/word-study-match'
export type WordStudyResult=Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type WordContext={reference:string;translation:string;text?:string;offset?:number}
type ReviewedLink={lexicalId:string;wordIndex:number;language?:'aramaic'|'greek';context?:string}
const reviewedRv1909:Record<string,ReviewedLink>={
  // RV1909, eBible, texto público; cotejo editorial de cada forma contra la ocurrencia en Neon.
  // No se copiaron etiquetas Strong de paquetes: varios tramos compuestos asignan otro lema.
  'exo 12:48:·:peregrinare':{lexicalId:'H1481A',wordIndex:2,context:"Aquí es vivir como forastero: el versículo habla de alguien que reside entre el pueblo y quiere celebrar la Pascua."},
  'exo 12:49:·:peregrinare':{lexicalId:'H1481A',wordIndex:6,context:"Describe al extranjero que vive entre el pueblo. La misma ley se aplica a él y al natural del país."},
  'lev 19:34:·:peregrinare':{lexicalId:'H1481A',wordIndex:6,context:"Se refiere al extranjero que vive entre ellos. El mandato dice que lo traten como a uno de su propio pueblo."},
  'ezr 1:4:·:peregrinare':{lexicalId:'H1481A',wordIndex:7,context:"Se refiere al lugar donde la persona vive como forastera y donde sus vecinos pueden ayudarla."},
  'ezk 47:23:·:peregrinare':{lexicalId:'H1481A',wordIndex:4,context:"Indica la tribu donde vive el extranjero. Allí, según el versículo, se le asigna su parte de la tierra."},
  'gen 6:1:·:hombres':{lexicalId:'H0120G',wordIndex:4,context:"Se refiere a la humanidad en conjunto: el versículo habla de su aumento en la tierra."},
  'gen 6:4:·:hombres':{lexicalId:'H0120G',wordIndex:15,context:"En «hijas de los hombres», designa a los seres humanos, no al nombre propio Adán."},
  'dan 2:5:·:rey':{lexicalId:'H4430',wordIndex:2,language:'aramaic',context:'Es el título de Nabucodonosor cuando responde a los caldeos.'},
  'dan 2:37:·:dios':{lexicalId:'H0426',wordIndex:6,language:'aramaic',context:'Daniel se refiere al Dios del cielo, a quien atribuye la autoridad que recibió el rey.'},
  'dan 2:37:·:reino':{lexicalId:'H4437',wordIndex:8,language:'aramaic',context:'Aquí describe el poder de gobernar que recibe el rey, no solamente un territorio.'},
  'exo 12:12:·:hombres':{lexicalId:'H0120G',wordIndex:11,context:"Aquí significa «personas»: el versículo contrapone a los seres humanos con los animales, no se refiere al nombre propio Adán."},
}
// Cada posición es un índice de palabra española (base cero), no un índice griego.
const reviewedOccurrences:Record<string,{text:string;links:Record<number,ReviewedLink>}>={
  'jhn 1:1':{
    text:'en el principio era el verbo y el verbo era con dios y el verbo era dios',
    links:{
      2:{lexicalId:'G0746',wordIndex:2,language:'greek',context:'Sitúa al Verbo en el principio, donde el versículo afirma que ya existía.'},
      5:{lexicalId:'G3056',wordIndex:5,language:'greek',context:'Es la primera mención del Verbo. Juan presenta su existencia en el principio.'},
      8:{lexicalId:'G3056',wordIndex:8,language:'greek',context:'La segunda mención del Verbo afirma que estaba con Dios.'},
      11:{lexicalId:'G2316A',wordIndex:12,language:'greek',context:'Es la primera mención de Dios, en la expresión «con Dios».'},
      14:{lexicalId:'G3056',wordIndex:17,language:'greek',context:'El cierre del versículo identifica al Verbo como el sujeto de «era Dios».'},
      16:{lexicalId:'G2316A',wordIndex:14,language:'greek',context:'Es la segunda mención de Dios, en lo que el versículo afirma del Verbo.'},
    },
  },
}
const reviewedBooks:Record<string,string>={gen:'gen',genesis:'gen',exo:'exo',exodo:'exo',lev:'lev',levitico:'lev',ezr:'ezr',esdras:'ezr',ezk:'ezk',ezequiel:'ezk',dan:'dan',daniel:'dan',jhn:'jhn',juan:'jhn'}
function reviewedLink(term:string,context?:WordContext){
  if(context?.translation!=='spa_r09')return undefined
  const reference=/^(.+?)\s+(\d+):(\d+)$/.exec(normalizeStudyTerm(context.reference))
  if(!reference)return undefined
  const book=reviewedBooks[reference[1]]
  if(!book||!context.text)return undefined
  const key=`${book} ${reference[2]}:${reference[3]}`
  const normalizedTerm=term.toLocaleLowerCase('es').normalize('NFC')
  const positioned=reviewedOccurrences[key]
  if(positioned){
    // Tokenizar antes de normalizar conserva los offsets del texto que se tocó.
    const tokens=[...context.text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)]
    const words=tokens.map(token=>token[0].toLocaleLowerCase('es').normalize('NFC'))
    if(words.join(' ')!==positioned.text)return undefined
    const index=tokens.findIndex(token=>token.index===context.offset)
    return words[index]===normalizedTerm?positioned.links[index]:undefined
  }
  const link=reviewedRv1909[`${key}:·:${normalizedTerm}`]
  if(!link)return undefined
  const words=context.text.toLocaleLowerCase('es').normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)??[]
  return words.filter(word=>word===normalizedTerm).length===1?link:undefined
}
export function studyCandidates(result:WordStudyResult|null,term:string,context?:WordContext){
  if(!result||result.status!=='ready')return []
  const reviewed=reviewedLink(term,context)
  const original=normalizeStudyTerm(term)
  const semitic=result.editions.some(edition=>edition.language==='hebrew'||edition.language==='aramaic')
  const candidates=result.editions.flatMap((edition,editionIndex)=>semitic&&edition.language==='greek'?[]:edition.words.map(word=>({edition,word,id:`${editionIndex}:${word.displayWordIndex}`}))).map(item=>{
    const isReviewed=Boolean(reviewed&&item.edition.language===(reviewed.language??'hebrew')&&item.word.displayWordIndex===reviewed.wordIndex&&item.word.morphemes.some(part=>part.lexicalId===reviewed.lexicalId))
    const primary=studyGlossScore(term,[item.word.glossEs,...item.word.morphemes.map(part=>part.glossEs)])
    const alternatives=studyGlossScore(term,item.word.morphemes.flatMap(part=>[...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[])]))
    const isOriginalForm=/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(original)
      && [item.word.surfaceForm,...item.word.morphemes.map(part=>part.lemma)].some(value=>value&&normalizeStudyTerm(value)===original)
    return {...item,reviewed:isReviewed,isOriginalForm,contextNote:isReviewed?reviewed?.context:undefined,score:isReviewed?10000:original?(isOriginalForm?100:0)+primary*10+alternatives:0}
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
  if(candidates[0]?.reviewed)return candidates.filter(item=>item.reviewed)
  const seen=new Set<string>()
  return candidates.filter(item=>{const key=item.word.morphemes.filter(part=>part.tokenKind==='word').map(part=>part.lexicalId).join('|')||item.id;if(seen.has(key))return false;seen.add(key);return true})
}
