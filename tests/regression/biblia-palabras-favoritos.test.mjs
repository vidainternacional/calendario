import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cargarModulo } from './seguridad-real-loader.mjs'
function fixture({user=true,failTable=null,throws=false,missing=false,editorial=false,aramaic=false,approvedAramaic=false,homonyms=false}={}){
 const calls=[],inputs=[]
 const language=aramaic?'aramaic':editorial||homonyms?'hebrew':'greek'
 const lemma=aramaic?'מֶ֫לֶךְ':editorial?'מַטֶּה':homonyms?'־וֹ':'λόγος'
 const db={auth:{getUser:async()=>({data:{user:user?{id:'fixture'}:null}})},from(table){
  const q={table,ops:[],then(resolve,reject){let data=table==='biblical_lexical_entries'?[{id:'entry-a',language,lexical_id:aramaic?'H4430':editorial?'H4294G':homonyms?'H9023':'G3056',lemma,display_gloss_es:approvedAramaic?'monarca':null,definition:null,source_gloss:'rod'}]:table==='biblical_hebrew_spanish_glosses'?(aramaic?[]:[{lexical_entry_id:'entry-a',display_gloss_es:homonyms?'su (de él)':'vara',alternative_glosses_es:homonyms?[]:['bastón']}]):table==='biblical_books'?[{code:'JHN',name_es:'Juan'},{code:'MAT',name_es:'Mateo'}]:[{book_code:'JHN',chapter:1,verse:1},{book_code:'JHN',chapter:1,verse:1},{book_code:'MAT',chapter:3,verse:13}];if(editorial&&table==='biblical_lexical_entries'&&q.ops.some(op=>op[0]==='in'&&op[1]==='lemma'))data=[...data,{id:'entry-b',language:'hebrew',lexical_id:'H4294T',lemma:'מַטֶּה',display_gloss_es:'tribu'}];if(homonyms&&table==='biblical_lexical_entries')data=[...data,{id:'entry-arc',language:'aramaic',lexical_id:'H9023',lemma:'הּ',display_gloss_es:'su (de ella)'}];return Promise.resolve({data:table===failTable?null:data,error:table===failTable?{message:'fixture'}:null}).then(resolve,reject)}}
  calls.push(q);for(const name of ['select','eq','in','order','limit'])q[name]=(...args)=>{q.ops.push([name,...args]);return q};return q
 }}
 const editions=[{language:'greek',originalText:'Ἐν ἀρχῇ ἦν ὁ λόγος',source:{name:'Fuente aprobada',attribution:'Atribución'},words:[{displayWordIndex:1,surfaceForm:'λόγος',transliteration:'logos',glossEs:'palabra',morphemes:[{lexicalId:'G3056',lemma:'λόγος',tokenKind:'word'}]}]}]
 if(language!=='greek'){
  editions[0].language=language
  editions[0].words[0].glossEs=null
  Object.assign(editions[0].words[0].morphemes[0],{lemma,lexicalId:aramaic?'H4430':homonyms?'H9023':'H4294G',glossEs:null,tokenKind:homonyms?'suffix':'word'})
 }
 const api=cargarModulo('app/actions/biblia-palabras.ts',{'@/lib/biblia/rv1909-dictamenes':{dictamenRv1909:()=>undefined},'@/lib/neon/biblical-client':{createClient:async()=>db},'@/lib/estudios/multilingual-biblical-textual-study':{getReaderBiblicalTextualStudy:async input=>{inputs.push(input);if(throws)throw Error('fixture');return missing?null:{editions}}}})
 return{api,calls,inputs,editions}
}
test('Sin sesión no consulta el corpus ni revela usos de palabras',async()=>{const f=fixture({user:false});assert.equal((await f.api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error');assert.equal((await f.api.buscarUsosDePalabra('G3056')).status,'error');assert.equal(f.calls.length,0);assert.equal(f.inputs.length,0)})
test('La lectura conserva palabras originales, glosas y fuentes sin IA ni traducciones inventadas',async()=>{const f=fixture(),r=await f.api.cargarPalabrasDelVersiculo('Juan 1:1');assert.equal(r.status,'ready');assert.equal(r.editions[0].words[0].surfaceForm,f.editions[0].words[0].surfaceForm);assert.equal(r.editions[0].words[0].glossEs,'palabra');assert.equal(r.editions[0].words[0].morphemes[0].lemma,'λόγος');assert.equal(r.editions[0].source.attribution,'Atribución');assert.equal(r.editions[0].originalText,f.editions[0].originalText);assert.equal(f.inputs[0],'Juan 1:1')})
test('Rechaza capítulos sin versículo y entradas arbitrarias antes de leer',async()=>{const f=fixture();for(const q of ['Juan 1','a'.repeat(151),null])assert.equal((await f.api.cargarPalabrasDelVersiculo(q)).status,'error');for(const id of ['x,y','x)or(id)',null])assert.equal((await f.api.buscarUsosDePalabra(id)).status,'error');assert.equal(f.calls.length,0);assert.equal(f.inputs.length,0)})
test('Las concordancias usan el mismo identificador léxico, filtran aprobados y no duplican versículos',async()=>{const f=fixture(),r=await f.api.buscarUsosDePalabra('G3056');assert.equal(r.status,'ready');assert.equal(r.references.length,2);assert.equal(r.references[1].bookName,'Mateo');assert.ok(f.calls.every(q=>q.ops.some(op=>op[0]==='eq'&&op[1]==='review_status'&&op[2]==='approved')));assert.ok(f.calls[0].ops.some(op=>op[0]==='eq'&&op[1]==='lexical_id'&&op[2]==='G3056'));assert.ok(f.calls[1].ops.some(op=>op[0]==='in'&&op[1]==='lexical_entry_id'&&op[2][0]==='entry-a'));assert.ok(f.calls.every(q=>q.ops.every(op=>['select','eq','in','order','limit'].includes(op[0]))))})
test('Las averías no se presentan como ausencia certificada de concordancias',async()=>{for(const table of ['biblical_lexical_entries','biblical_word_occurrences','biblical_books'])assert.equal((await fixture({failTable:table}).api.buscarUsosDePalabra('G3056')).status,'error');assert.equal((await fixture({throws:true}).api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error')})

test('Un resultado léxico ausente no certifica ausencia de contenido ante una posible avería',async()=>assert.equal((await fixture({missing:true}).api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error'))

test('Recupera la glosa editorial cuando el campo del texto está vacío y conserva variantes aprobadas',async()=>{const f=fixture({editorial:true}),r=await f.api.cargarPalabrasDelVersiculo('Éxodo 4:2');assert.equal(r.editions[0].words[0].glossEs,'vara');assert.equal(r.editions[0].words[0].morphemes[0].alternativeGlossesEs[0],'bastón');assert.equal(r.editions[0].words[0].morphemes[0].definition,null);assert.ok(r.editions[0].words[0].morphemes[0].meaningsEs.includes('tribu'));const q=f.calls.find(q=>q.table==='biblical_hebrew_spanish_glosses');assert.ok(q.ops.some(op=>op[0]==='in'&&op[1]==='status'&&op[2].includes('manual_approved')));assert.ok(q.ops.some(op=>op[0]==='in'&&op[1]==='lexical_entry_id'&&op[2][0]==='entry-a'))})

test('El mismo identificador de sufijo conserva la glosa del idioma y lema de la ocurrencia',async()=>{
 const {api}=fixture({homonyms:true})
 const result=await api.cargarPalabrasDelVersiculo('1 Reyes 1:2')
 const [part]=result.editions[0].words[0].morphemes
 assert.equal(part.glossEs,'su (de él)')
 assert.deepEqual(Array.from(part.meaningsEs),['su (de él)'])
})

test('El lector distingue el artículo y el pronombre, y mantiene los posesivos unidos a su palabra',()=>{
 const matcher=cargarModulo('lib/biblia/word-study-match.ts')
 const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
 assert.equal(matcher.studyGlossScore('él',['el/la','su (de él)']),0)
 assert.equal(matcher.studyGlossScore('el',['él']),0)
 assert.ok(matcher.studyGlossScore('atienda',['atender'])>0)
 const word={tokenKind:'word',lexicalId:'H5650',surfaceForm:'עֲבָדָ֗י',glossEs:'siervos'}
 const suffix={tokenKind:'suffix',lexicalId:'H9023',surfaceForm:'ו',glossEs:'su (de él)',transliteration:'v'}
 const result={status:'ready',editions:[{language:'hebrew',words:[
  {displayWordIndex:3,surfaceForm:'עֲבָדָ֗יו',glossEs:'siervos + su (de él)',morphemes:[word,suffix]},
  {displayWordIndex:6,surfaceForm:'עֲבָדָ֗יו',glossEs:'siervos + su (de él)',morphemes:[word,suffix]},
 ]}]}
 const matches=studyCandidates(result,'sus')
 assert.deepEqual(matches.map(match=>[match.word.displayWordIndex,match.focus?.transliteration,match.reviewed]),[[3,'v',false],[6,'v',false]])
})

test('Atienda en 1 Reyes solo apunta a la expresión al comprobar el pasaje, la posición y las tres formas hebreas',()=>{
 const matcher=cargarModulo('lib/biblia/word-study-match.ts')
 const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
 const words=[
  {displayWordIndex:9,surfaceForm:'וְעָֽמְדָה֙',morphemes:[{tokenKind:'word',lexicalId:'H5975G',surfaceForm:'עָֽמְדָה֙',glossEs:'estar de pie'}]},
  {displayWordIndex:10,surfaceForm:'לִפְנֵ֣י',morphemes:[{tokenKind:'word',lexicalId:'H6440G',surfaceForm:'פְנֵ֣י',glossEs:'delante de'}]},
  {displayWordIndex:11,surfaceForm:'הַמֶּ֔לֶךְ',morphemes:[{tokenKind:'word',lexicalId:'H4428G',surfaceForm:'מֶּ֔לֶךְ',glossEs:'rey'}]},
 ]
 const result={status:'ready',editions:[{language:'hebrew',words}]}
 const verse='Una joven virgen que lo atienda y lo cuide.'
 const context={reference:'1 Reyes 1:2',translation:'prueba',text:verse,offset:verse.indexOf('atienda')}
 const [match]=studyCandidates(result,'atienda',context)
 assert.deepEqual(Array.from(match.contextual.words),words)
 assert.equal(match.contextual.gloss,'Estar al servicio del rey')
 assert.equal(match.reviewed,false)
 assert.deepEqual(studyCandidates(result,'atienda',{...context,offset:0}),[])
 assert.deepEqual(studyCandidates(result,'atienda',{...context,reference:'1 Reyes 1:3'}),[])
 assert.deepEqual(studyCandidates({status:'ready',editions:[{language:'hebrew',words:words.slice(0,2)}]},'atienda',context),[])
})

test('Las correspondencias revisadas de RV1909 requieren el pasaje, el lema y la ocurrencia exactos',()=>{
 const matcher=cargarModulo('lib/biblia/word-study-match.ts')
 const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
 const word=(displayWordIndex,lexicalId,glossEs)=>({displayWordIndex,surfaceForm:'גּוּר',glossEs,morphemes:[{lexicalId,tokenKind:'word',glossEs}]})
 const exodus={status:'ready',editions:[{language:'hebrew',words:[word(2,'H1481A','residir temporalmente'),word(4,'H1616','forastero'),word(8,'H1481B','temer')]}]}
 const verified=studyCandidates(exodus,'peregrinare',{reference:'Éxodo 12:48',translation:'spa_r09',text:'Mas si algún extranjero peregrinare contigo.'});assert.deepEqual(verified.map(x=>[x.word.displayWordIndex,x.reviewed]),[[2,true]]);assert.match(verified[0].contextNote,/forastero/)
 for(const context of [{reference:'Éxodo 12:47',translation:'spa_r09'},{reference:'Éxodo 12:48',translation:'otra-version'}])assert.equal(studyCandidates(exodus,'peregrinare',context).length,0)
 const reordered={status:'ready',editions:[{language:'hebrew',words:[word(4,'H1481A','residir temporalmente')]}]}
 assert.equal(studyCandidates(reordered,'peregrinare',{reference:'Éxodo 12:48',translation:'spa_r09',text:'Mas si algún extranjero peregrinare contigo.'}).length,0)
 const genesis={status:'ready',editions:[{language:'hebrew',words:[word(15,'H0120G','hombre'),word(22,'H0582','hombre')]}]}
 assert.deepEqual(studyCandidates(genesis,'hombres',{reference:'Génesis 6:4',translation:'spa_r09',text:'Las hijas de los hombres.'}).map(x=>[x.word.displayWordIndex,x.reviewed]),[[15,true]])
 const repeated=studyCandidates(genesis,'hombres',{reference:'Génesis 6:4',translation:'spa_r09',text:'Hombres e hijas de los hombres.'})
 assert.equal(repeated.length,2);assert.ok(repeated.every(x=>!x.reviewed&&!x.contextNote))
 const other=studyCandidates(genesis,'hombres',{reference:'Génesis 6:4',translation:'otra-version'});assert.equal(other.length,2);assert.ok(other.every(x=>!x.contextNote))
})

test('1 Reyes distingue el modismo de edad de un verbo de movimiento y conserva la evidencia por aparición',()=>{
 const matcher=cargarModulo('lib/biblia/word-study-match.ts')
 const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
 const word=(displayWordIndex,lexicalId,surfaceForm,glossEs,studySensesEs)=>({
  displayWordIndex,surfaceForm,glossEs,morphemes:[{morphemeIndex:1,tokenKind:'word',lexicalId,surfaceForm,glossEs,studySensesEs}],
 })
 const verse1='COMO el rey David era viejo, y entrado en días, cubríanle de vestidos, mas no se calentaba.'
 const aged={status:'ready',editions:[{language:'hebrew',words:[word(4,'H0935J','בָּ֖א','avanzado')]}]}
 const context={reference:'1 Reyes 1:1',translation:'spa_r09',text:verse1,offset:verse1.indexOf('entrado')}
 const [match]=studyCandidates(aged,'entrado',context)
 assert.equal(match.reviewed,true)
 assert.match(match.contextNote,/edad avanzada/)
 assert.deepEqual(studyCandidates(aged,'entrado',{...context,text:verse1.replace('COMO','Y')}),[])
 const verse42='Estando aún él hablando, he aquí Jonathán hijo de Abiathar sacerdote vino, al cual dijo Adonía: Entra, porque tú eres hombre de esfuerzo, y traerás buenas nuevas.'
 const motion={status:'ready',editions:[{language:'hebrew',words:[
  word(8,'H0935G','בָּ֑א','venir',['entrar']),word(11,'H0935G','בֹּ֔א','venir',['entrar']),
 ]}]}
 const place={reference:'1KI 1:42',translation:'spa_r09',text:verse42}
 assert.equal(studyCandidates(motion,'vino',{...place,offset:verse42.indexOf('vino')})[0].word.displayWordIndex,8)
 assert.equal(studyCandidates(motion,'Entra',{...place,offset:verse42.indexOf('Entra')})[0].word.displayWordIndex,11)
 const [sense]=studyCandidates(motion,'entraré',{...place,translation:'otra'})
 assert.equal(sense.reviewed,false)
 assert.equal(sense.word.morphemes[0].lexicalId,'H0935G')
 assert.deepEqual(studyCandidates(aged,'entraré',{...place,translation:'otra'}),[])
})

test('Glosa de estudio aramea atribuida sin duplicar ni reemplazar la glosa editorial',async()=>{
 const result=await fixture({aramaic:true}).api.cargarPalabrasDelVersiculo('Daniel 2:5')
 assert.equal(result.editions[0].words[0].glossEs,'rey')
 assert.match(result.editions[0].words[0].morphemes[0].studyGlossSource.label,/Tyndale/)
 const approved=await fixture({aramaic:true,approvedAramaic:true}).api.cargarPalabrasDelVersiculo('Daniel 2:5')
 assert.equal(approved.editions[0].words[0].glossEs,'monarca')
 assert.equal(approved.editions[0].words[0].morphemes[0].studyGlossSource,null)
 const unavailable=await fixture({aramaic:true,failTable:'biblical_hebrew_spanish_glosses'}).api.cargarPalabrasDelVersiculo('Daniel 2:5')
 assert.equal(unavailable.editions[0].words[0].glossEs,null)
})


test('Abrir una palabra prioriza su lectura aunque la precarga haya salido de vista',async()=>{
 const ready={status:'ready',editions:[]},calls=[],releases=new Map()
 const {loadStudyWords}=cargarModulo('lib/biblia/word-study-cache.ts',{'@/app/actions/biblia-palabras':{
   cargarPalabrasDelVersiculo:reference=>{calls.push(reference);return new Promise(resolve=>releases.set(reference,()=>resolve(ready)))},
 }})
 const first=loadStudyWords('a'),second=loadStudyWords('b')
 const background=loadStudyWords('c',()=>true)
 const prefetch=loadStudyWords('d',()=>false)
 assert.equal(loadStudyWords('d'),prefetch)
 releases.get('a')();await first
 assert.deepEqual(calls,['a','b','d'])
 releases.get('d')();assert.equal(await prefetch,ready)
 releases.get('c')();releases.get('b')()
 await Promise.all([second,background])
})

test('RV1909: cada Verbo y Dios de Juan 1:1 abre su ocurrencia griega',()=>{
 const matcher=cargarModulo('lib/biblia/word-study-match.ts')
 const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
 const text='En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios.'
 const indices={principio:[2],Verbo:[5,8,17],Dios:[12,14]}
 const ids={principio:'G0746',Verbo:'G3056',Dios:'G2316A'}
 const result={status:'ready',editions:[{language:'greek',words:Object.entries(indices).flatMap(([term,positions])=>positions.map(displayWordIndex=>({displayWordIndex,surfaceForm:'λόγος',glossEs:term,morphemes:[{lexicalId:ids[term],tokenKind:'word'}]})))}]}
 const context={reference:'Juan 1:1',translation:'spa_r09',text}
 for(const [term,positions] of Object.entries(indices)){
  const offsets=[...text.matchAll(new RegExp(term,'g'))].map(match=>match.index)
  for(const [i,offset] of offsets.entries()){
   const matches=studyCandidates(result,term,{...context,offset})
   assert.equal(matches.length,1)
   assert.equal(matches[0].word.displayWordIndex,positions[i])
   assert.equal(matches[0].reviewed,true)
   assert.ok(matches[0].contextNote)
  }
 }
 for(const altered of [{...context,translation:'otra'},{...context,text:text.replace('con Dios','junto a Dios')},{...context,offset:0}]){
  assert.ok(studyCandidates(result,'Verbo',{offset:text.indexOf('Verbo'),...altered}).every(match=>!match.reviewed))
 }
})

test('La ficha usa los dos segmentos del mapa aprobado de 3 Juan 1:14 en RV1909',async()=>{
 const loaded=[],filters=[]
 let mappingError=false
 const config={
   biblical_versification_profiles:{id:'fixture',profile_key:'r09-traditional-nt'},
   biblical_verse_mappings:[14,15].map(verse=>({source_book_code:'3JN',source_chapter:1,source_verse:verse,sequence:verse-13,mapping_kind:'merge'})),
   biblical_books:[{code:'3JN',name_es:'3 Juan'}],
 }
 const db={auth:{getUser:async()=>({data:{user:{id:'fixture'}}})},from(table){
  const q={then(resolve){return Promise.resolve({
   data:config[table],error:mappingError&&table==='biblical_verse_mappings'?{message:'fixture'}:null,
  }).then(resolve)}}
  for(const name of ['select','contains','eq','in','order','limit','maybeSingle']){
   q[name]=(...args)=>{filters.push([table,name,...args]);return q}
  }
  return q
 }}
 const {getResolvedBiblicalTextualStudy}=cargarModulo('lib/estudios/resolved-biblical-textual-study.ts',{
   'server-only':{},'node:crypto':{createHash},
   '@/lib/neon/biblical-client':{createClient:async()=>db},
   '@/lib/estudios/biblical-context-corpus':{parseInternalBibleReference:async()=>({book:{code:'3JN',nameEs:'3 Juan'},chapter:1,verse:14,canonicalReference:'3 Juan 1:14'})},
   '@/lib/estudios/biblical-textual-study':{getInternalBiblicalTextualStudy:async()=>{throw Error('No se debe saltar el mapa de la ficha')}},
 })
 const reader={loadCanonical:async reference=>{
   loaded.push(reference)
   return {editions:[{language:'greek',originalText:reference,words:[{displayWordIndex:1}],
    variantOccurrences:[],variants:[],tokenCount:1,analysisStatus:'verified',
    source:{provider:'fixture'},contentHash:reference}]}
 }}
 const result=await getResolvedBiblicalTextualStudy('3JN 1:14','spa_r09',reader)
 assert.deepEqual(loaded,['3 Juan 1:14','3 Juan 1:15'])
 assert.deepEqual([...result.versification.sourceReferences],loaded)
 assert.deepEqual(Array.from(result.editions[0].words,word=>word.displayWordIndex),[1,2])
 assert.ok(filters.some(([table,method,column,value])=>table==='biblical_versification_profiles'&&method==='contains'&&column==='translation_ids'&&value[0]==='spa_r09'))
 mappingError=true
 assert.equal(await getResolvedBiblicalTextualStudy('3JN 1:14','spa_r09',reader),null)
 assert.equal(loaded.length,2)
})

test('El caché de palabras mantiene por separado las versiones de la misma referencia',async()=>{
 const calls=[]
 const {loadStudyWords}=cargarModulo('lib/biblia/word-study-cache.ts',{'@/app/actions/biblia-palabras':{
   cargarPalabrasDelVersiculo:async (reference,translationId)=>{calls.push([reference,translationId]);return {status:'ready',editions:[]}},
 }})
 const first=loadStudyWords('3JN 1:14')
 assert.equal(loadStudyWords('3JN 1:14',undefined,'spa_r09'),first)
 const second=loadStudyWords('3JN 1:14',undefined,'alternate')
 assert.notEqual(second,first)
 await Promise.all([first,second])
 assert.deepEqual(calls,[['3JN 1:14','spa_r09'],['3JN 1:14','alternate']])
})

test('Jonás conserva los segmentos originales de RV1909 y respeta el mapa aprobado de otras versiones', async () => {
  const loaded = []
  let approvedMappings = []
  const db = {auth: {getUser: async () => ({data: {user: {id: 'fixture'}}})}, from(table) {
    const rows = {
      biblical_versification_profiles: {id: 'fixture', profile_key: 'approved-profile'},
      biblical_verse_mappings: approvedMappings,
      biblical_books: [{code: 'JON', name_es: 'Jonás'}],
      biblical_verse_texts: [],
    }
    const query = {then: (resolve, reject) => Promise.resolve({data: rows[table], error: null}).then(resolve, reject)}
    for (const method of ['select', 'contains', 'eq', 'in', 'order', 'limit', 'maybeSingle']) query[method] = () => query
    return query
  }}
  const shared = {
    'server-only': {}, 'node:crypto': {createHash},
    '@/lib/neon/biblical-client': {createClient: async () => db},
    '@/lib/estudios/biblical-context-corpus': {parseInternalBibleReference: async reference => {
      const [, chapter, verse] = reference.match(/^Jonás (\d+):(\d+)$/)
      return {book: {code: 'JON', nameEs: 'Jonás'}, chapter: Number(chapter), verse: Number(verse), canonicalReference: reference}
    }},
    '@/lib/estudios/biblical-textual-study': {getInternalBiblicalTextualStudy: async reference => {
      loaded.push(reference)
      return {editions: [{language: 'hebrew', originalText: reference, words: [{displayWordIndex: 1}],
        variantOccurrences: [], variants: [], tokenCount: 1, analysisStatus: 'verified',
        source: {provider: 'fixture'}, contentHash: reference}]}
    }},
  }
  const resolved = cargarModulo('lib/estudios/resolved-biblical-textual-study.ts', shared)
  const {getReaderBiblicalTextualStudy} = cargarModulo('lib/estudios/multilingual-biblical-textual-study.ts', {
    ...shared, '@/lib/estudios/resolved-biblical-textual-study': resolved,
  })
  for (const [verse, expected] of [[1, ['Jonás 1:17']], [4, ['Jonás 2:3']], [10, ['Jonás 2:9', 'Jonás 2:10']]]) {
    const reference = `Jonás 2:${verse}`
    const result = await getReaderBiblicalTextualStudy(reference, 'spa_r09')
    assert.equal(result.reference.canonicalReference, reference)
    assert.deepEqual(loaded.splice(0), expected)
    assert.deepEqual(Array.from(result.versification.sourceReferences), expected)
    assert.deepEqual(Array.from(result.editions[0].words, word => word.displayWordIndex), expected.map((_, index) => index + 1))
  }
  await getReaderBiblicalTextualStudy('Jonás 2:1', 'otra')
  await resolved.getResolvedBiblicalTextualStudy('Jonás 2:1', 'spa_r09')
  assert.deepEqual(loaded.splice(0), ['Jonás 2:1', 'Jonás 2:1'])
  approvedMappings = [{source_book_code: 'JON', source_chapter: 2, source_verse: 2, sequence: 1, mapping_kind: 'relabel'}]
  const approved = await getReaderBiblicalTextualStudy('Jonás 2:1', 'spa_r09')
  assert.equal(approved.versification.profileKey, 'approved-profile')
  assert.deepEqual(loaded, ['Jonás 2:2'])
})

test('RV1909 enfoca el morfema cotejado solo para el texto y la posición exactos',()=>{
  const matcher=cargarModulo('lib/biblia/word-study-match.ts')
  const {studyCandidates}=cargarModulo('lib/biblia/word-study-candidates.ts',{'@/lib/biblia/word-study-match':matcher})
  const text='Salmo de David. BENDITO sea Jehová, mi roca, que enseña mis manos á la batalla, y mis dedos á la guerra:'
  const suffix={morphemeIndex:1,lexicalId:'H9005',surfaceForm:'לַ',tokenKind:'prefix'}
  const word={morphemeIndex:2,lexicalId:'H7128',surfaceForm:'קְרָב',tokenKind:'word'}
  const result={status:'ready',editions:[{language:'hebrew',words:[{displayWordIndex:6,surfaceForm:'לַקְרָב',morphemes:[suffix,word]}]}]}
  const context={reference:'PSA 144:1',translation:'spa_r09',text,offset:text.indexOf('á la batalla')}
  const [match]=studyCandidates(result,'á',context)
  assert.equal(match.reviewed,true)
  assert.equal(match.focus,suffix)
  for(const edited of [{offset:text.indexOf('á la guerra')},{text:text.replace('roca','fortaleza')},{translation:'otra'}]){
    assert.ok(studyCandidates(result,'á',{...context,...edited}).every(candidate=>!candidate.reviewed))
  }
  suffix.surfaceForm='לֵ'
  assert.ok(studyCandidates(result,'á',context).every(candidate=>!candidate.reviewed))
})

test('El dictamen de griego se devuelve solo para RV1909 y la secuencia base cotejada',()=>{
  const data=JSON.parse(readFileSync('lib/biblia/rv1909-dictamenes-griego.json','utf8'))
  const {dictamenRv1909}=cargarModulo('lib/biblia/rv1909-dictamenes.ts',{
    'server-only':{},'node:crypto':{createHash},'./rv1909-dictamenes-griego.json':data, './rv1909-dictamenes-hebreo.json':{},
  })
  const words=[
    ['Ὁ','G3588A','T-NSM'],['πρεσβύτερος','G4245','N-NSM'],['Γαΐῳ','G1050','N-DSM-P'],
    ['τῷ','G3588A','T-DSM'],['ἀγαπητῷ','G0027','A-DSM'],['ὃν','G3739','R-ASM'],
    ['ἐγὼ','G1473','P-1NS'],['ἀγαπῶ','G0025A','V-PAI-1S'],['ἐν','G1722','PREP'],['ἀληθείᾳ','G0225','N-DSF'],
  ].map(([surfaceForm,lexicalId,morphologyCode],index)=>({
    displayWordIndex:index+1,morphemes:[{surfaceForm,lexicalId,morphologyCode}],
  }))
  const bundle={reference:{bookCode:'3JN',chapter:1,verse:1},editions:[{language:'greek',words}]}
  const result=dictamenRv1909(bundle,'spa_r09')
  assert.ok(result)
  assert.deepEqual(result.grupos.find(row=>row[0].includes(6)).slice(0,3),[[6,7],'expresion',[6]])
  assert.equal(dictamenRv1909(bundle,'alternate'),undefined)
  assert.equal(dictamenRv1909({...bundle,editions:[bundle.editions[0],bundle.editions[0]]},'spa_r09'),undefined)
  words[1].morphemes[0].surfaceForm='διαφορετικός'
  assert.equal(dictamenRv1909(bundle,'spa_r09'),undefined)
})

test('RV1909 distingue una variante de 1 Pedro del índice visible que comparte',()=>{
  const data=JSON.parse(readFileSync('lib/biblia/rv1909-dictamenes-griego.json','utf8'))
  const {dictamenRv1909}=cargarModulo('lib/biblia/rv1909-dictamenes.ts',{
    'server-only':{},'node:crypto':{createHash},'./rv1909-dictamenes-griego.json':data, './rv1909-dictamenes-hebreo.json':{},
  })
  const words=[
    ['ἐν','G1722','PREP'],['ᾧ','G3739','R-DSM'],['ἀγαλλιᾶσθε','G0021','V-PNI-2P'],
    ['ὀλίγον','G3641','A-ASN'],['ἄρτι','G0737','ADV'],['εἰ','G1487','COND'],
    ['δέον','G1163','V-PAP-NSN'],['ἐστίν','G1510','V-PAI-3S'],['ἐν','G1722','PREP'],
    ['ποικίλοις','G4164','A-DPM'],['πειρασμοῖς','G3986','N-DPM'],
  ].map(([surfaceForm,lexicalId,morphologyCode],index)=>({
    displayWordIndex:index+1,morphemes:[{surfaceForm,lexicalId,morphologyCode}],
  }))
  const bundle={reference:{bookCode:'1PE',chapter:1,verse:6},editions:[{language:'greek',words}]}
  const result=dictamenRv1909(bundle,'spa_r09')
  assert.ok(result)
  assert.deepEqual(result.grupos.find(row=>row[0].includes(13)).slice(0,3),[[6,13],'variante',[]])
  assert.deepEqual(result.grupos.find(row=>row[0].includes(16)).slice(0,3),[[16],'directa',[11]])

  words[8].morphemes.unshift({surfaceForm:'λυπηθέντες',lexicalId:'G3076',morphologyCode:'V-APP-NPM'})
  assert.equal(dictamenRv1909(bundle,'spa_r09'),undefined)
})

test('RV1909 coteja el posesivo, la preposición y el lema de una misma palabra hebrea',()=>{
  const data=JSON.parse(readFileSync('lib/biblia/rv1909-dictamenes-hebreo.json','utf8'))
  const {dictamenRv1909}=cargarModulo('lib/biblia/rv1909-dictamenes.ts',{
    'server-only':{}, 'node:crypto':{createHash}, './rv1909-dictamenes-griego.json':{},
    './rv1909-dictamenes-hebreo.json':data,
  })
  const words=[
    [['הִנֵּ֣ה','H2009','HTj']], [['עֻפְּלָ֔ה','H6075A','HVPp3fs']], [['לֹא','H3808','HTn']],
    [['יָשְׁרָ֥ה','H3474','HVqp3fs']], [['נַפְשׁ֖','H5315G','HNcfsc'],['וֹ','H9023','Sp3ms']],
    [['בּ֑','H9003','HR'],['וֹ','H9033','Sp3ms']], [['וְ','H9002','HC'],['צַדִּ֖יק','H6662','Aamsa']],
    [['בֶּ','H9003','HR'],['אֱמוּנָת֥','H0530','Ncfsc'],['וֹ','H9023','Sp3ms']], [['יִחְיֶֽה','H2421','HVqi3ms']],
  ].map((parts,index)=>({
    displayWordIndex:index+1,
    morphemes:parts.map(([surfaceForm,lexicalId,morphologyCode])=>({surfaceForm,lexicalId,morphologyCode})),
  }))
  const edition={language:'hebrew',words}
  const bundle={reference:{bookCode:'HAB',chapter:2,verse:4},editions:[edition]}
  const result=dictamenRv1909(bundle,'spa_r09')
  assert.equal(result?.language,'hebrew')
  const parts=words.flatMap(word=>word.morphemes)
  for(const [position,lexicalId] of [[15,'H9003'],[16,'H9023'],[17,'H0530']]){
    const group=result.grupos.find(row=>row[0].includes(position))
    assert.equal(group[1],'directa')
    assert.equal(parts[group[2][0]-1].lexicalId,lexicalId)
  }
  assert.equal(dictamenRv1909(bundle,'otra-version'),undefined)
  assert.equal(dictamenRv1909({...bundle,editions:[{...edition,language:'aramaic'}]},'spa_r09'),undefined)
  words[7].morphemes.reverse()
  assert.equal(dictamenRv1909(bundle,'spa_r09'),undefined)
})


test('Estudiar abre la pestaña de Biblia y reutiliza el motor de estudio sin navegar al centro independiente',()=>{
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8')
 const study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 assert.ok(reader.includes('className={studyLinkClass}>Estudiar</button>'))
 assert.ok(reader.includes("onClick={() => setVista(id,true)}"))
 assert.ok(reader.includes("<BibleEmbeddedStudy"))
 assert.ok(reader.includes("setVista('estudio')"))
 assert.ok(study.includes("analizarPasaje({status:'idle'},form)"))
 assert.ok(study.includes("form.set('translation_id',runTranslation)"))
 assert.ok(!study.includes('Volver a leer'))
 assert.ok(!study.includes('/estudios/profundo'))
})


test('Estudio limita el alcance al capítulo visible y conserva selecciones discontinuas',()=>{
 const {localStudyChoices,manualStudyTarget}=cargarModulo('lib/biblia/embedded-study-scope.ts')
 const choices=localStudyChoices('JHN','Juan',3,[{n:1,t:'uno'},{n:2,t:'dos'},{n:3,t:'tres'},{n:4,t:'cuatro'}],new Set([1,3,99]),3)
 const selected=choices.find(choice=>choice.scope==='selection').target
 assert.deepEqual(Array.from(selected.items,item=>item.query),['JHN 3:1','JHN 3:3'])
 assert.equal(choices.find(choice=>choice.scope==='verse').target.items[0].query,'JHN 3:3')
 assert.equal(choices.find(choice=>choice.scope==='chapter').target.items[0].query,'JHN 3')
 assert.deepEqual(Array.from(manualStudyTarget('Juan 3:1-3, 5').items,item=>item.query),['Juan 3:1','Juan 3:2','Juan 3:3','Juan 3:5'])
 assert.equal(manualStudyTarget('Juan 3:5-1'),null)
 assert.equal(manualStudyTarget('perdón').items[0].query,'perdón')
 assert.equal(localStudyChoices('JHN','Juan',3,[],new Set([1]),1).length,0)
 const study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 assert.ok(study.includes('if(!target)return'))
})


test('La página real de Biblia no monta el interceptor histórico de Estudio',()=>{
 const page=readFileSync('app/(app)/biblia/page.tsx','utf8')
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8')
 assert.ok(page.includes('<BibliaApiBibleShell'))
 assert.ok(!page.includes('BibliaDeepStudyEnhancer'),'No debe interceptarse el clic antes de React')
 assert.ok(reader.includes('data-vida-bible-tab={id}'))
 assert.ok(reader.includes('data-vida-study-action="react"'))
 assert.ok(!reader.includes('/estudios/profundo'))
 assert.ok(reader.includes('commandRevision={studyEntry?.revision??0}'))
 const principal=readFileSync('app/(app)/estudios/profundo/page.tsx','utf8')
 assert.ok(principal.includes('<EstudioProfundoClient'))
})


test('Estudio usa Leer para regresar y no fuerza desplazamiento al cambiar de pestaña',()=>{
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8')
 const study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 const openStudy=reader.slice(reader.indexOf('const openStudy ='),reader.indexOf('const selectionClass',reader.indexOf('const openStudy =')))
 assert.ok(openStudy.includes("setVista('estudio')"))
 assert.doesNotMatch(openStudy,/scrollIntoView|scrollTo|scrollY|focus\(/)
 assert.ok(!reader.includes('studyScroll'))
 assert.ok(reader.includes('tabPositions.current[vista]=window.scrollY'))
 assert.ok(!study.includes('Volver a leer'))
 assert.ok(study.includes('space-y-4 p-5 text-center sm:p-7'))
})


test('Las pestañas conservan Notas incrustadas y Estudio usa botones compactos con una sección activa',()=>{
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8')
 const study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 const tabs=reader.split('\n').find(line=>line.includes('tabs.map'))
 assert.ok(tabs.includes("setVista(id,true)"))
 assert.ok(!tabs.includes('sendNoteGroup'))
 assert.ok(reader.includes('<BibleNotesWorkspace modo={modoLectura} userId={userId} embedded />'))
 assert.ok(reader.includes("modoLectura==='oscuro'?'text-violet-200'"))
 assert.ok(reader.includes("modoLectura==='oscuro'?'text-indigo-200'"))
 assert.ok(study.includes('aria-label="Apartados del estudio"'))
 assert.ok(study.includes('flex-wrap justify-center gap-2'))
 assert.ok(study.includes('setActiveSection(current=>current===id?null:id)'))
 assert.ok(study.includes('aria-expanded={activeSection===id}'))
 assert.ok(!study.includes('<details'))
})


test('Una selección múltiple utiliza una sola cuadrícula bajo sus referencias',()=>{
 const study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 assert.ok(study.includes('<StudyResults key={retry} entries={results}'))
 assert.ok(study.includes('entries.map(({item,state})=>'))
 assert.equal((study.match(/aria-label="Apartados del estudio"/g)||[]).length,1)
})


test('Las pestañas retienen sus componentes y el buscador solo recibe órdenes explícitas',()=>{
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8'),study=readFileSync('components/biblia/BibleEmbeddedStudy.tsx','utf8')
 for(const name of ['leer','estudio','comparar','notas'])assert.ok(reader.includes("hidden={vista!=='"+name+"'}"))
 assert.ok(reader.includes('commandRevision={studyEntry?.revision??0}'))
 assert.ok(study.includes('Historial de búsquedas'))
 assert.ok(study.includes('handledCommand.current===commandRevision'))
 assert.ok(study.includes('space-y-4 px-1 py-3 text-center'))
})
