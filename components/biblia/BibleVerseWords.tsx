'use client'

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { studyCandidates,type WordStudyResult } from '@/lib/biblia/word-study-candidates'
import {normalizeStudyTerm} from '@/lib/biblia/word-study-match'
import { loadStudyWords } from '@/lib/biblia/word-study-cache'
import {concordanceEvidence} from '@/lib/biblia/concordance-evidence'
import { bibleChapterUrl, selectedVerseText } from '@/lib/biblia/verse-compare'
import { createPortal } from 'react-dom'
import { buscarUsosDePalabra, type cargarPalabrasDelVersiculo, type UsoDePalabra } from '@/app/actions/biblia-palabras'

type Result = Awaited<ReturnType<typeof cargarPalabrasDelVersiculo>>
type Edition = Result['editions'][number]
type Word = Edition['words'][number]
const LANGUAGES: Record<Edition['language'], string> = {
  hebrew: 'Hebreo',
  aramaic: 'Arameo',
  greek: 'Griego',
}
const LANGUAGE_TAGS: Record<Edition['language'], string> = {
  hebrew: 'he',
  aramaic: 'arc',
  greek: 'grc',
}

export const WORD_CARD_SIZES = {
  normal: 'Legible',
  grande: 'Grande',
  'muy-grande': 'Muy grande',
}
export type WordCardSize = keyof typeof WORD_CARD_SIZES

const cardTextSize: Record<WordCardSize, string> = {
  normal: 'text-lg',
  grande: 'text-xl',
  'muy-grande': 'text-[1.375rem]',
}
const cardText = 'break-words font-sans leading-[1.6]'
const title = 'text-[1.25em] font-semibold leading-[1.3]'
const originalTitle = 'text-[1.75em] font-semibold leading-[1.4] [&:lang(arc)]:text-[2em] [&:lang(he)]:text-[2em]'
const subtitle = 'text-[1.0625em] font-semibold leading-[1.4]'
const metadata = 'text-[0.875em] opacity-90'
const explanatoryNote = 'text-[0.75em] leading-[1.5] opacity-90'

function cardPalette(mode: 'claro'|'oscuro'|'sepia') {
  if (mode === 'oscuro') return 'border-slate-500 bg-[#0b1426] text-slate-100'
  if (mode === 'sepia') return 'border-[#ab9165] bg-[#f1e4c8] text-[#493c2d]'
  return 'border-slate-400 bg-[#f0f2f6] text-slate-800'
}

function PassageNote({ children }: { children: string }) {
  return <div className={`border-l-2 border-current/30 pl-2.5 ${explanatoryNote}`} aria-label="En este pasaje">
    <h3 className="font-semibold">En este pasaje</h3>
    <p>{children}</p>
  </div>
}

function WordCardDetails({ children }: { children: React.ReactNode }) {
  return <details className="border-t border-current/15">
    <summary className={`min-h-11 cursor-pointer py-2.5 ${subtitle}`}>Otros sentidos y detalles</summary>
    <div className={`space-y-2 pb-2 ${explanatoryNote}`}>{children}</div>
  </details>
}

export function BibleWordCardPreview({ mode, size }: { mode: 'claro'|'oscuro'|'sepia'; size: WordCardSize }) {
  return <section aria-label="Vista previa de la ficha de palabras" className={`max-w-[400px] space-y-2 rounded-2xl border p-3 ${cardPalette(mode)} ${cardTextSize[size]} ${cardText}`}>
    <h2 className={title}>pastor</h2>
    <p className={metadata}>Salmos 23:1</p>
    <p className={subtitle}>Palabra original · Hebreo</p>
    <p className={originalTitle} lang="he" dir="rtl">רֹעִי</p>
    <p><strong>Traducción del léxico:</strong> mi pastor</p>
    <PassageNote>El salmista describe a Jehová como el pastor que lo guía y lo cuida.</PassageNote>
    <WordCardDetails>
      <p>La imagen del pastor continúa con los pastos y el agua del versículo siguiente. Esas imágenes muestran cómo el pastor alimenta, guía y protege a quienes están bajo su cuidado.</p>
    </WordCardDetails>
  </section>
}

type Uses = Awaited<ReturnType<typeof buscarUsosDePalabra>>
type UsesCache = { current: Map<string,Promise<Uses>> }

function scrollInWordCard(target: HTMLElement | null, align: 'start' | 'nearest') {
  const panel=target?.closest<HTMLElement>('[role="dialog"]')
  if(!target||!panel)return
  const bounds=panel.getBoundingClientRect()
  const element=target.getBoundingClientRect()
  const scale=bounds.height/panel.offsetHeight||1
  const offset=(element.top-bounds.top)/scale-panel.clientTop
  if(align==='start'||offset<0)panel.scrollTop+=offset
  else if(element.bottom>bounds.bottom)panel.scrollTop+=Math.min(offset,(element.bottom-bounds.bottom)/scale+panel.clientTop)
}

function Concordancias({ lexicalId, lemma, showLemma, language, cache, translation, onExpand }: { lexicalId: string; lemma?:string;showLemma?:boolean;language:Edition['language']; cache: UsesCache; translation:{id:string;name:string};onExpand:(value:boolean)=>void }) {
  const [open,setOpen]=useState(false)
  const [result,setResult]=useState<Uses|null>(null)
  const [index,setIndex]=useState<number|null>(null)
  const [passage,setPassage]=useState<{key:string;text:string|null;error?:boolean;evidence?:Awaited<ReturnType<typeof concordanceEvidence>>}|null>(null)
  const [retry,setRetry]=useState(0)
  const chapters=useRef(new Map<string,unknown>())
  const heading=useRef<HTMLElement>(null)
  const empty=result?.status==='ready'&&!result.references.length
  const selected=index===null?null:result?.references[index]
  const key=selected?`${translation.id}:${selected.bookCode}:${selected.chapter}:${selected.verse}`:''
  useEffect(()=>{
    if(!open||result)return
    let active=true
    let request=cache.current.get(lexicalId)
    if(!request){request=buscarUsosDePalabra(lexicalId);cache.current.set(lexicalId,request)}
    request.then(value=>{if(value.status==='error')cache.current.delete(lexicalId);if(active)setResult(value)}).catch(()=>{cache.current.delete(lexicalId);if(active)setResult({status:'error',references:[]})})
    return()=>{active=false}
  },[open,result,lexicalId,cache])
  useEffect(()=>{
    if(!selected||!open)return
    const controller=new AbortController();let active=true
    const chapterKey=`${translation.id}:${selected.bookCode}:${selected.chapter}`
    const load=async()=>{
      try{
        let payload=chapters.current.get(chapterKey)
        if(!payload){const response=await fetch(bibleChapterUrl(translation.id,selected.bookCode,selected.chapter),{signal:controller.signal});if(!response.ok)throw Error('pasaje');payload=await response.json();if(active)chapters.current.set(chapterKey,payload)}
        const text=selectedVerseText(payload,selected.verse)
        if(active)setPassage({key,text})
        if(text){try{const data=await loadStudyWords(`${selected.bookCode} ${selected.chapter}:${selected.verse}`,undefined,translation.id);const evidence=await concordanceEvidence(text,data,lexicalId,language);if(active)setPassage({key,text,evidence})}catch{if(active)setPassage({key,text,evidence:{original:[],positions:[]}})}}
      }catch{if(active)setPassage({key,text:null,error:true})}
    }
    void load();return()=>{active=false;controller.abort()}
  },[key,selected,translation.id,open,retry,lexicalId,language])
  useEffect(()=>{
    if(!open)return
    if(empty){onExpand(false);return}
    const frame=requestAnimationFrame(()=>scrollInWordCard(heading.current,'start'))
    return()=>cancelAnimationFrame(frame)
  },[open,empty,result,onExpand])
  if(empty)return null
  return <details onToggle={event=>{if(event.target===event.currentTarget){setOpen(event.currentTarget.open);onExpand(event.currentTarget.open)}}} className="border-t border-current/15">
    <summary ref={heading} className="min-h-11 cursor-pointer py-2.5 font-semibold">Ver concordancias de esta palabra{showLemma&&lemma&&<> · <bdi>{lemma}</bdi></>}</summary>
    {open&&<div className="space-y-3 py-2" aria-live="polite">
      {!result?<p>Cargando concordancias…</p>:result.status==='error'?<p>No pudimos cargar las concordancias. Cierra y vuelve a abrir esta palabra para reintentar.</p>:<>
        <p className={explanatoryNote}>Pasajes con el mismo identificador del léxico original. La traducción al español puede variar según el contexto.</p>
        {selected?<section aria-label="Pasaje de concordancia" className="space-y-3">
          <button type="button" className="min-h-11 font-semibold underline" onClick={()=>setIndex(null)}>← Volver a las concordancias</button>
          <div className="flex items-center justify-between gap-2"><button type="button" aria-label="Concordancia anterior" disabled={index===0} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/20 disabled:opacity-30" onClick={()=>setIndex(value=>Math.max(0,(value??0)-1))}>‹</button><div className="text-center"><h3 className="font-semibold">{selected.bookName} {selected.chapter}:{selected.verse}</h3><p className={metadata}>{(index??0)+1} de {result.references.length} · {translation.name}</p></div><button type="button" aria-label="Concordancia siguiente" disabled={index===result.references.length-1} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/20 disabled:opacity-30" onClick={()=>setIndex(value=>Math.min(result.references.length-1,(value??0)+1))}>›</button></div>
          {passage?.key!==key?<p>Cargando pasaje…</p>:passage.error?<><p>No se pudo cargar este pasaje.</p><button type="button" className="min-h-11 underline" onClick={()=>setRetry(value=>value+1)}>Reintentar pasaje</button></>:passage.text?<><p className="whitespace-pre-wrap">{highlightConcordance(passage.text,passage.evidence?.positions??[])}</p>{passage.evidence?<div className="space-y-1 border-t border-current/15 pt-2"><p className={metadata}>Coincidencia en {LANGUAGES[language]} · {lemma??lexicalId}</p>{passage.evidence.original.length>0?<><p dir="auto" lang={LANGUAGE_TAGS[language]} className="text-[1.2em]">{passage.evidence.original.map((item,i)=><Fragment key={i}>{i>0&&" · "}<mark className="rounded bg-amber-200 px-1 font-bold text-slate-900">{item.form}</mark></Fragment>)}</p>{passage.evidence.original.some(item=>item.gloss)&&<p className={metadata}>Glosa: {[...new Set(passage.evidence.original.map(item=>item.gloss).filter(Boolean))].join("; ")}</p>}</>:<p className={explanatoryNote}>No se pudo verificar la forma original en esta referencia.</p>}{!passage.evidence.positions.length&&<p className={explanatoryNote}>No hay correspondencia española verificada para resaltarla.</p>}</div>:<p className={metadata}>Verificando la coincidencia original…</p>}</>:<p>Este versículo no está disponible en la versión actual.</p>}
        </section>:<div className="flex flex-wrap gap-2">{result.references.map((ref,number)=><button type="button" key={`${ref.bookCode}:${ref.chapter}:${ref.verse}`} onClick={()=>setIndex(number)} className="min-h-11 rounded-xl border border-current/20 px-3 font-semibold">{ref.bookName} {ref.chapter}:{ref.verse}</button>)}</div>}
      </>}
    </div>}
  </details>
}

function highlightConcordance(text:string,positions:number[]){
  const selected=new Set(positions);let offset=0;const pieces:React.ReactNode[]=[]
  for(const [index,token] of [...text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)].entries()){const at=token.index??0;pieces.push(text.slice(offset,at));pieces.push(selected.has(index)?<mark key={index} className="rounded bg-amber-200 px-0.5 font-semibold text-slate-900">{token[0]}</mark>:token[0]);offset=at+token[0].length}
  pieces.push(text.slice(offset));return pieces
}

function distinctSenses(values:(string|null|undefined)[]){
  const seen=new Set<string>()
  return values.flatMap(value=>value?.split(';')??[]).map(value=>value.trim()).filter(value=>{
    const key=value.toLocaleLowerCase('es').normalize('NFC')
    if(!key||seen.has(key))return false
    seen.add(key);return true
  })
}

function WordDetail({ word, focus, contextNote, glossaryMatch, editionSource, cache, translation, onExpand, language, afterConcordances }: {
  word:Word;language:Edition['language'];afterConcordances?:React.ReactNode;focus?:Word['morphemes'][number];contextNote?:string;glossaryMatch?:boolean;editionSource?:Edition['source'];cache:UsesCache;translation:{id:string;name:string};onExpand:(value:boolean)=>void
}) {
  const parts=word.morphemes.filter((part,index,all)=>all.findIndex(item=>item.lexicalId===part.lexicalId&&item.tokenKind===part.tokenKind)===index)
  const main=focus??parts.find(part=>part.tokenKind==='word')??parts[0]
  const gloss=focus?focus.glossEs:word.glossEs??main?.glossEs
  const transliteration=focus?focus.transliteration:word.transliteration??main?.transliteration
  const studySource=focus?focus.studyGlossSource:parts.find(part=>part.studyGlossSource)?.studyGlossSource
  const sensesSource=main?.studySensesSource
  const studySenses=distinctSenses(main?.studySensesEs??[])
  const attachedBase=focus&&focus.tokenKind!=='word'?distinctSenses([parts.find(part=>part.tokenKind==='word')?.glossEs])[0]:undefined
  const primary=new Set(distinctSenses([gloss]).map(sense=>sense.toLocaleLowerCase('es').normalize('NFC')))
  const otherSenses=distinctSenses((focus?[focus]:parts).flatMap(part=>[part.glossEs,...(part.alternativeGlossesEs??[]),...(part.meaningsEs??[])]))
    .filter(value=>!primary.has(value.toLocaleLowerCase('es').normalize('NFC')))
  const hasDetails=glossaryMatch||editionSource||studySource||sensesSource||Boolean(gloss&&otherSenses.length)||parts.some(part=>part.definition||part.morphologySummary)||parts.length>1
  const concordances=(focus?[focus]:parts).filter(part=>part.tokenKind==='word'&&part.lexicalId)
  return <div className="space-y-2.5 pt-2">
    {gloss?<p><strong>{studySource?'Glosa de estudio:':'Traducción del léxico:'} </strong>{gloss}</p>:otherSenses.length>0&&<p><strong>Sentidos del léxico: </strong>{otherSenses.join('; ')}</p>}
    {studySenses.length>0&&<p><strong>Sentido de estudio: </strong>{studySenses.join('; ')}</p>}
    {!gloss&&!otherSenses.length&&!studySenses.length&&<p className={metadata}>No hay una glosa española aprobada para esta forma.{main?.sourceGloss&&<> Glosa de la fuente (sin traducir): {main.sourceGloss}</>}</p>}
    {focus&&focus.tokenKind!=='word'&&focus.surfaceForm&&<p>
      <bdi className="font-semibold">{focus.surfaceForm}</bdi>{' está al '}{focus.tokenKind==='prefix'?'principio':'final'}{' de '}
      <bdi className="font-semibold">{word.surfaceForm}</bdi>.{attachedBase&&<> La palabra base significa «{attachedBase}».</>}
    </p>}
    {(main?.lemma||main?.strongNumber||transliteration||main?.lemmaTransliteration)&&<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {main?.lemma&&<span><span className="opacity-70">Lema · </span><strong dir="auto">{main.lemma}</strong></span>}
      {transliteration&&<span><span className="opacity-70">Transliteración · </span><span dir="auto">{transliteration}</span></span>}
      {!transliteration&&main?.lemmaTransliteration&&<span><span className="opacity-70">Transliteración del lema · </span><span dir="auto">{main.lemmaTransliteration}</span></span>}
      {main?.strongNumber&&<span className={metadata}>Strong {main.strongNumber}</span>}
    </div>}
    {contextNote&&<PassageNote>{contextNote}</PassageNote>}
    {concordances.map((part,index)=><Concordancias key={`${part.lexicalId}:${index}`} cache={cache} lexicalId={part.lexicalId} lemma={part.lemma} showLemma={concordances.length>1} language={language} translation={translation} onExpand={onExpand}/>)}
    {afterConcordances}
    {hasDetails&&<WordCardDetails>
        {glossaryMatch&&<p>La coincidencia se basa en el significado del léxico. Queda por comprobar su relación con esta traducción.</p>}
        {gloss&&otherSenses.length>0&&<p><strong>Otros sentidos del léxico: </strong>{otherSenses.join('; ')}</p>}
        {parts.map((part,index)=>(part.definition||part.morphologySummary||parts.length>1)&&
          <div key={`${part.lexicalId}:${index}`}>
            {parts.length>1&&<p><strong dir="auto">{part.lemma}</strong>{part.strongNumber&&<span className="opacity-75"> · Strong {part.strongNumber}</span>}{part.glossEs&&<span> · {part.glossEs}</span>}</p>}
            {part.morphologySummary&&<p className="opacity-80">{part.morphologySummary}</p>}
            {part.definition&&<p className="whitespace-pre-wrap"><strong>Definición de la fuente: </strong>{part.definition}</p>}
          </div>
        )}
        {(editionSource||studySource||sensesSource)&&<div className={metadata}>
          <h3 className="font-semibold">Fuentes</h3>
          {editionSource&&<p>{editionSource.name} · {editionSource.attribution}</p>}
          {studySource&&<a href={studySource.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline decoration-current/40 underline-offset-2">{studySource.label}</a>}
          {sensesSource&&<a href={sensesSource.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline decoration-current/40 underline-offset-2">{sensesSource.label}</a>}
        </div>}
    </WordCardDetails>}

  </div>
}

function originalPieces(edition:Edition): Array<{text:string;word?:Word}> {
  const original=edition.originalText?.normalize('NFC')
  const words=edition.words.filter(word=>word.surfaceForm.trim())
  const known=words.flatMap((word,index)=>index?[{text:' '},{text:word.surfaceForm,word}]:[{text:word.surfaceForm,word}])
  if(!original)return known
  if(!words.length)return [{text:original}]

  // Solo se enlaza una forma si ambas búsquedas señalan la misma aparición del texto completo.
  const forms=words.map(word=>word.surfaceForm.normalize('NFC').trim())
  const letter=/[\p{L}\p{M}]/u
  const atBoundary=(index:number,form:string)=>
    !(letter.test(form[0])&&letter.test(original[index-1]??''))&&
    !(letter.test(form.at(-1)??'')&&letter.test(original[index+form.length]??''))
  let end=0,start=original.length
  const forward=forms.map(form=>{
    let index=original.indexOf(form,end)
    while(index>=0&&!atBoundary(index,form))index=original.indexOf(form,index+1)
    end=index<0?original.length+1:index+form.length
    return index
  })
  const backward=[...forms].reverse().map(form=>{
    let index=start>=form.length?original.lastIndexOf(form,start-form.length):-1
    while(index>=0&&!atBoundary(index,form))index=index>0?original.lastIndexOf(form,index-1):-1
    start=index
    return index
  }).reverse()
  if(forward.some(index=>index<0))return known
  const pieces:Array<{text:string;word?:Word}>=[]
  end=0
  forward.forEach((index,i)=>{
    if(index!==backward[i])return
    if(index>end)pieces.push({text:original.slice(end,index)})
    pieces.push({text:forms[i],word:words[i]})
    end=index+forms[i].length
  })
  if(end<original.length)pieces.push({text:original.slice(end)})
  return pieces
}

function OriginalDelVersiculo({editions, cache, translation, onExpand, showInline}: {
  editions: Edition[]
  cache: UsesCache
  translation: {id:string;name:string}
  onExpand: (value:boolean) => void
  showInline: boolean
}) {
  const hasSemiticText = editions.some(edition => edition.language !== 'greek')
  const originals = hasSemiticText ? editions.filter(edition => edition.language !== 'greek') : editions
  const [open, setOpen] = useState(false)
  const visible=showInline||open
  const [selected, setSelected] = useState<{edition:Edition;word:Word}|null>(null)
  const detail = useRef<HTMLElement>(null)
  useEffect(() => {
    if(!visible||!selected)return
    const frame=requestAnimationFrame(()=>scrollInWordCard(detail.current,'nearest'))
    return()=>cancelAnimationFrame(frame)
  }, [visible, selected])
  useEffect(()=>{onExpand(visible&&originals.length>0)},[visible,onExpand,originals.length])
  if (!originals.length) return null

  const content=visible&&<div className="space-y-3 pb-2">
    {originals.map((edition, index) => <section key={index} className="space-y-1.5" aria-label={LANGUAGES[edition.language]}>
      <p className={metadata}>{LANGUAGES[edition.language]} · Toca una palabra</p>
      <p aria-label="Texto original seleccionable" lang={LANGUAGE_TAGS[edition.language]} dir={edition.language === 'greek' ? 'ltr' : 'rtl'} className="text-[1.25em] leading-loose">
        {originalPieces(edition).map(({text,word}, index) => <Fragment key={index}>
          {word?
          <button
            type="button"
            aria-pressed={selected?.edition === edition && selected.word === word}
            aria-label={`Consultar ${word.surfaceForm}`}
            className="inline-block min-h-11 max-w-full break-words rounded-md px-1 underline decoration-dotted decoration-current/45 underline-offset-4 aria-pressed:font-bold aria-pressed:decoration-solid"
            onClick={()=>setSelected({edition,word})}
          >{text}</button>:text}
        </Fragment>)}
      </p>
      {selected?.edition === edition && <section ref={detail} aria-label="Ficha del término original" className="border-t border-current/15 pt-2">
        <p className={originalTitle} lang={LANGUAGE_TAGS[edition.language]} dir="auto">{selected.word.surfaceForm}</p>
        <WordDetail
          key={edition.words.indexOf(selected.word)}
          word={selected.word}
          language={edition.language}
          cache={cache}
          translation={translation}
          onExpand={()=>{}}
        />
      </section>}
      <details>
        <summary className={`min-h-11 cursor-pointer py-2.5 ${subtitle}`}>Fuente del texto original</summary>
        <p className={metadata}>{edition.source.name} · {edition.source.attribution}</p>
      </details>
    </section>)}
  </div>
  if(showInline)return <section className="mt-2 border-t border-current/15">
    <h3 className="py-2.5 font-semibold">Original del versículo</h3>
    {content}
  </section>
  return <details className="mt-2 border-t border-current/15" onToggle={event=>{
    if(event.target===event.currentTarget)setOpen(event.currentTarget.open)
  }}>
    <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">Consultar el original de este versículo</summary>
    {content}
  </details>
}

export default function BibleVerseWords({ active=true,reference, mode, size, request, onClose, translation={id:'spa_r09',name:'Reina-Valera 1909'} }: {
  active?:boolean;request?:{term:string;sequence:number;anchor:HTMLElement;data?:WordStudyResult;translationId?:string;lookupLemma?:string;lookupLanguage?:Edition['language']}|null
  translation?:{id:string;name:string};reference:string;size:WordCardSize;mode:'claro'|'oscuro'|'sepia';onClose:()=>void;onNavigate:(ref:UsoDePalabra)=>void
}) {
  const panel=useRef<HTMLDivElement>(null)
  const [concordanceExpanded,setExpanded]=useState(false)
  const [originalExpanded,setOriginalExpanded]=useState(false)
  const expanded=concordanceExpanded||originalExpanded
  const layout=useRef<{left:number;top:number;width:number;height:number}|null>(null)
  const motion=useRef<Animation|null>(null)
  const [fetched,setResult]=useState<Result|null>(null)
  const result=request?.data?.status==='ready'?request.data:fetched
  const [retryStudy,setRetryStudy]=useState(0)
  const [textHash,setTextHash]=useState<{text:string;hash:string|null}|null>(null)
  const [selected,setSelected]=useState<{term:string;id:string}|null>(null)
  const usesCache=useRef<Map<string,Promise<Uses>>>(new Map())
  useLayoutEffect(()=>{
    const anchor=request?.anchor
    if(!anchor)return
    anchor.dataset.vidaStudyActive='true'
    return()=>{delete anchor.dataset.vidaStudyActive}
  },[request?.anchor])
  useLayoutEffect(()=>{
    const element=panel.current
    if(!active||!request||!element)return
    const viewport=window.visualViewport
    const place=(animate:boolean)=>{
      const rect=request.anchor.getBoundingClientRect(),gap=8
      const viewportWidth=viewport?.width||window.innerWidth,viewportHeight=viewport?.height||window.innerHeight
      const margin=Math.min(12,viewportWidth/4,viewportHeight/4)
      const minLeft=(viewport?.offsetLeft??0)+margin,minTop=(viewport?.offsetTop??0)+margin
      const maxRight=minLeft+viewportWidth-2*margin,maxBottom=minTop+viewportHeight-2*margin
      const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(value,max))
      const previous=layout.current,active=motion.current
      const visible=active?.playState==='running'?element.getBoundingClientRect():previous
      const width=Math.max(1,Math.min(expanded?400:320,maxRight-minLeft))
      const limit=Math.max(1,Math.min(expanded?500:300,maxBottom-minTop))
      element.style.width=`${width}px`
      // Mide con la altura disponible nueva, no con el límite anterior del panel.
      element.style.maxHeight=`${limit}px`
      const preferredHeight=Math.min(element.scrollHeight+element.clientTop*2,limit)
      const below=maxBottom-clamp(rect.bottom+gap,minTop,maxBottom)
      const above=clamp(rect.top-gap,minTop,maxBottom)-minTop
      const right=maxRight-rect.right-gap,leftSide=rect.left-minLeft-gap
      let left=clamp(rect.left,minLeft,maxRight-width)
      let top:number,maxHeight=limit
      if(below>=preferredHeight||above>=preferredHeight){
        top=below>=preferredHeight?rect.bottom+gap:rect.top-preferredHeight-gap
        maxHeight=Math.min(limit,below>=preferredHeight?below:above)
      }else if((right>=width||leftSide>=width)&&rect.bottom>minTop&&rect.top<maxBottom){
        left=right>=width?rect.right+gap:rect.left-width-gap
        top=rect.top
      }else{
        const openBelow=below>=above
        const space=openBelow?below:above
        // Si el anclaje deja poco espacio, se superpone parte de la ficha para conservar el título y la lectura.
        if(space>=Math.min(200,limit))maxHeight=Math.min(limit,space)
        top=openBelow?rect.bottom+gap:rect.top-Math.min(preferredHeight,maxHeight)-gap
      }
      left=clamp(left,minLeft,maxRight-width)
      top=clamp(top,minTop,maxBottom-Math.min(preferredHeight,maxHeight))
      Object.assign(element.style,{left:`${left}px`,top:`${top}px`,maxHeight:`${maxHeight}px`})
      // El rectángulo real puede variar al aparecer la barra de scroll o al cambiar el contenido.
      top=clamp(top,minTop,maxBottom-element.offsetHeight)
      element.style.top=`${top}px`
      const next={left,top,width:element.offsetWidth,height:element.offsetHeight}
      layout.current=next
      const changed=!previous||(['left','top','width','height'] as const).some(key=>Math.abs(previous[key]-next[key])>=1)
      if(!animate){active?.cancel();motion.current=null;return}
      if(!changed)return
      active?.cancel()
      motion.current=null
      if(!visible||!next.width||!next.height||!element.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
      // Empieza en la caja visible anterior y se adapta en un solo movimiento, sin acercarse al borde.
      const oldWidth=Math.min(maxRight-minLeft,visible.width),oldHeight=Math.min(maxBottom-minTop,visible.height)
      const x=clamp(visible.left,minLeft,maxRight-oldWidth)-next.left
      const y=clamp(visible.top,minTop,maxBottom-oldHeight)-next.top
      const startWidth=oldWidth/next.width,startHeight=oldHeight/next.height
      motion.current=element.animate([
        {transformOrigin:'top left',transform:`translate3d(${x}px,${y}px,0) scale(${startWidth},${startHeight})`},
        {transformOrigin:'top left',transform:'translate3d(0,0,0) scale(1,1)'},
      ],{duration:280,easing:'cubic-bezier(.22,.82,.2,1)'})
    }
    const reposition=()=>place(true)
    const viewportChanged=()=>place(false)
    const trackScroll=(event:Event)=>{if(!(event.target instanceof Node)||!element.contains(event.target))place(false)}
    reposition()
    const resize=new ResizeObserver(reposition)
    resize.observe(element)
    window.addEventListener('resize',reposition)
    window.addEventListener('scroll',trackScroll,true)
    viewport?.addEventListener('resize',viewportChanged)
    viewport?.addEventListener('scroll',viewportChanged)
    const outside=(event:PointerEvent)=>{const target=event.target as Node;if(target instanceof Element&&target.closest('[data-vida-bible-tab]'))return;if(!panel.current?.contains(target)&&!request.anchor.contains(target))onClose()}
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.stopPropagation();onClose();request.anchor.focus()}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
    return()=>{resize.disconnect();window.removeEventListener('resize',reposition);window.removeEventListener('scroll',trackScroll,true);viewport?.removeEventListener('resize',viewportChanged);viewport?.removeEventListener('scroll',viewportChanged);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[active,request,onClose,result,expanded,size])
  useEffect(()=>()=>{motion.current?.cancel()},[])
  const wordsTarget=request?.anchor.closest<HTMLElement>('[data-vida-bible-text]')
  const lookupReference=wordsTarget?.dataset.studyReference??reference
  const lookupTranslation=request?.translationId??translation.id
  const text=wordsTarget?.textContent??undefined
  const dictamen=result?.status==='ready'?result.dictamen:undefined
  useEffect(()=>{
    if(!dictamen||text===undefined)return
    let active=true
    const fingerprint=async()=> {
      if(!globalThis.crypto?.subtle)return null
      const sequence=(text.match(/\p{L}[\p{L}\p{M}]*/gu)??[])
        .map(word=>word.normalize('NFC').toLocaleLowerCase('es')).join(' ')
      const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sequence)))
      return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('')
    }
    void fingerprint().catch(()=>null).then(hash=>{if(active)setTextHash({text,hash})})
    return()=>{active=false}
  },[dictamen,text])
  useEffect(()=>{
    if(!request||result)return
    let active=true
    loadStudyWords(lookupReference,undefined,lookupTranslation).then(value=>{if(active)setResult(value)}).catch(()=>{if(active)setResult({status:'error',editions:[]})})
    return()=>{active=false}
  },[request,result,lookupReference,lookupTranslation,retryStudy])
  if(!request)return null
  const wordOffset=request.anchor.dataset.wordOffset
  const offset=wordOffset===undefined?undefined:Number(wordOffset)
  const end=offset===undefined?undefined:offset+request.term.length
  const hasContext=typeof text==='string'&&offset!==undefined&&end!==undefined&&text.slice(offset,end)===request.term
  const pendingReview=Boolean(dictamen&&text!==undefined&&textHash?.text!==text)
  const position=hasContext&&textHash?.text===text&&textHash?.hash===dictamen?.texto
    ? [...text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)].findIndex(token=>token.index===offset)
    : -1
  const reviewedGroup=position>=0?dictamen?.grupos.find(group=>group[0].includes(position)):undefined
  const reviewedEdition=reviewedGroup
    ? result?.editions.find(edition=>edition.language===(dictamen?.language??'greek'))
    : undefined
  const hebrewPositions=reviewedEdition?.language==='hebrew'
    ? reviewedEdition.words.flatMap(word=>word.morphemes.map(focus=>({word, focus})))
    : undefined
  const reviewedMatches=reviewedGroup&&reviewedEdition
    ? reviewedGroup[2].flatMap<{word:Word;focus?:Word['morphemes'][number]}>(index=>hebrewPositions
        ? hebrewPositions.slice(index-1,index)
        : reviewedEdition.words.filter(word=>word.displayWordIndex===index).map(word=>({word, focus:undefined})))
    : []
  const precise=[...new Set(reviewedMatches.map(entry=>entry.word))]
  // A teaching term explicitly names a lemma in a known original-language verse.
  // Never infer a Spanish alignment or a lexical ID from its transliteration.
  const namedLemma=request.lookupLemma
  const namedMatches=namedLemma&&result?.status==='ready'?result.editions.flatMap((edition,ei)=>
    edition.language!==request.lookupLanguage?[]:edition.words.flatMap(word=>word.morphemes.filter(part=>part.tokenKind==='word'&&normalizeStudyTerm(part.lemma??'')===normalizeStudyTerm(namedLemma)).map(focus=>({id:`lemma:${ei}:${focus.lexicalId}`,edition,word,focus,contextual:undefined,reviewed:false,isOriginalForm:true,contextNote:undefined,score:100})))
  ): []
  const matches=namedLemma?namedMatches.filter((item,index,all)=>all.findIndex(other=>other.id===item.id)===index):reviewedGroup||pendingReview?[]:studyCandidates(result,request.term,{reference:lookupReference,translation:lookupTranslation,text,offset})
  const direct=reviewedGroup?.[1]==='directa'&&reviewedEdition&&reviewedMatches.length===1
    ? {id:`rv1909:${reviewedGroup[2][0]}`,edition:reviewedEdition,...reviewedMatches[0],
       contextual:undefined,reviewed:true,isOriginalForm:false,contextNote:reviewedGroup[3]}
    : null
  const chosen=direct??matches.find(item=>selected?.term===request.term&&item.id===selected.id)??(matches.length===1?matches[0]:null)
  const glossaryMatch=Boolean(chosen&&!chosen.reviewed&&!chosen.isOriginalForm&&!chosen.contextual)
  const expressionWords=chosen?.contextual?.words??(reviewedGroup?.[1]==='expresion'?precise:[])
  const expressionTransliterations=expressionWords.map(word=>word.transliteration)
  const expressionTransliteration=expressionTransliterations.every(Boolean)?expressionTransliterations.join(' '):''
  const decisionLabel=reviewedGroup?.[1]==='expresion'?'Expresión revisada':
    reviewedGroup?.[1]==='gramatica'?'Sin equivalente individual':
    reviewedGroup?.[1]==='variante'?'Variante textual':
    reviewedGroup?.[1]==='desfase'?'Diferencia en el corpus de VIDA':'Correspondencia ambigua'
  return createPortal(<div ref={panel} hidden={!active} inert={!active} role="dialog" aria-label={`Estudio de palabra: ${request.term}`} className={`fixed z-[120] box-border overflow-y-auto overscroll-contain rounded-2xl border p-3 shadow-2xl shadow-black/30 ${cardPalette(mode)} ${cardTextSize[size]} ${cardText}`}>
    <div className={`sticky -top-3 z-10 -mx-3 -mt-3 mb-1 flex items-center justify-between gap-3 rounded-t-2xl border-b border-current/15 px-3 py-2 ${cardPalette(mode)}`}><h2 className={`min-w-0 ${title}`} dir="auto">{request.term}</h2><button type="button" aria-label="Cerrar estudio de palabra" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-current/20 text-[1.25em]" onClick={()=>{onClose();request.anchor.focus()}}>×</button></div>
    <p className={`mb-2 ${metadata}`}>{reference}</p>{expanded&&<button type="button" className="min-h-11 font-semibold underline" onClick={()=>{onClose();request.anchor.scrollIntoView({block:'center',behavior:'smooth'});request.anchor.focus({preventScroll:true})}}>Volver a mi lectura · {reference}</button>}
    {!result||pendingReview?<p>Cargando significado…</p>:result.status==='error'?<><p>No se pudo consultar el léxico.</p><button type="button" className="min-h-11 underline" onClick={()=>{setResult(null);setRetryStudy(value=>value+1)}}>Reintentar</button></>:<>
      {reviewedGroup&&!direct&&<div className="space-y-1 py-2" aria-label="Cotejo del pasaje">
        <h3 className={subtitle}>{decisionLabel}</h3>
        {reviewedGroup[1]==='expresion'&&reviewedEdition&&precise.length>0&&<p dir="auto" lang={LANGUAGE_TAGS[reviewedEdition.language]} className={reviewedEdition.language==='hebrew'?originalTitle:undefined}>{precise.map(word=>word.surfaceForm).join(' ')}</p>}
        {expressionTransliteration&&<p>Transliteración · {expressionTransliteration}</p>}
        <p className={explanatoryNote}>{reviewedGroup[3]}</p>
      </div>}
      {!chosen&&matches.length>0&&<p className={explanatoryNote}>{matches.some(item=>item.focus&&item.focus.tokenKind!=='word')?'Una parte de la palabra original puede expresar «'+request.term+'». Toca una de las palabras completas para ver a qué acompaña.':'Estas palabras del pasaje tienen sentidos parecidos. Toca una para ver su significado.'}</p>}
      {!chosen&&matches.length>0&&<div className="mt-2 flex flex-wrap gap-1">{matches.slice(0,8).map(item=><button type="button" key={item.id} onClick={()=>setSelected({term:request.term,id:item.id})} className="min-h-11 min-w-0 max-w-full break-words rounded-lg border border-current/20 px-2" dir="auto"><span className="text-[1.2em]" lang={LANGUAGE_TAGS[item.edition.language]}>{item.word.surfaceForm}</span>{item.word.glossEs?` · ${item.word.glossEs}`:''}</button>)}</div>}
      {chosen&&<>
        <p className={`mt-2 ${subtitle}`}>{chosen.contextual?'Expresión del pasaje':glossaryMatch?'Término del léxico':'Palabra original'} · {LANGUAGES[chosen.edition.language]}</p>
        <p className={originalTitle} lang={LANGUAGE_TAGS[chosen.edition.language]} dir="auto">{chosen.contextual?expressionWords.map(word=>word.surfaceForm).join(' '):chosen.word.surfaceForm}</p>
        {chosen.contextual&&<div className="space-y-1">
        <p><strong>En este versículo </strong>{chosen.contextual.gloss}</p>
          {expressionTransliteration&&<p>Transliteración · {expressionTransliteration}</p>}
        </div>}
        {chosen.reviewed&&<p className={metadata}>Correspondencia revisada en este pasaje · RV1909</p>}
        <WordDetail key={chosen.id} cache={usesCache} word={chosen.word} language={chosen.edition.language} afterConcordances={<OriginalDelVersiculo editions={result.editions} cache={usesCache} translation={translation} onExpand={setOriginalExpanded} showInline={false}/>} focus={chosen.focus} contextNote={chosen.contextNote} glossaryMatch={glossaryMatch} editionSource={chosen.edition.source} translation={translation} onExpand={setExpanded}/>
      </>}

      {namedLemma&&!matches.length&&<p className={metadata}>No se encontró una coincidencia exacta del lema en el texto aprobado de este pasaje.</p>}
      {!result.editions.length&&<p className={metadata}>No se encontró texto original disponible para esta referencia.</p>}
      {!chosen&&<OriginalDelVersiculo editions={result.editions} cache={usesCache} translation={translation} onExpand={setOriginalExpanded} showInline={!reviewedGroup&&!matches.length}/>}
    </>}
  </div>,document.body)
}
