import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'
import { cargarModulo } from './seguridad-real-loader.mjs'

const source = fs.readFileSync('app/api/biblia/fuente/[...slug]/route.ts','utf8')
const {outputText} = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}})
const comparison = cargarModulo('lib/biblia/verse-compare.ts')
const spacing = cargarModulo('lib/biblia/rv1909-spacing.ts')

function route(fetch) {
  const exports = {}
  vm.runInNewContext(outputText, {
    exports, fetch, Response, URLSearchParams, process:{env:{API_BIBLE_KEY:'fixture'}},
    require:id=>{
      if(id==='@/lib/biblia/verse-compare')return comparison
      if(id==='@/lib/biblia/rv1909-spacing')return spacing
      return {NextResponse:{json:(value, options)=>Response.json(value, options)}}
    },
  })
  return (...slug)=>exports.GET({}, {params:Promise.resolve({slug})})
}

test('La RV1909 canónica conserva su ID entre proveedores con nombres duplicados',async()=>{
  const get=route(async url=>Response.json(url.includes('helloao')
    ?{translations:[{id:'spa_r09',name:'Reina Valera 1909',language:'spa'}]}
    :{data:[{id:'rv-catalog',name:'Reina Valera 1909'}]}))
  const response=await get('available_translations.json')
  const {translations}=await response.json()
  assert.ok(translations.some(version=>version.id==='spa_r09'))
  assert.ok(!translations.some(version=>version.id==='api-rv-catalog'))
})

test('El proveedor de RV1909 separa únicamente las tres parejas cotejadas en su propio versículo',async()=>{
  for(const [book,chapter,verse,joined,separated] of [
    ['DEU',31,21,'hoyantes','hoy antes'],
    ['PSA',22,27,'humillarándelante','humillarán delante'],
    ['JHN',11,48,'quitaránnuestro','quitarán nuestro'],
  ]){
    let fragment=`Antes de ${joined}, después.`
    const get=route(async()=>Response.json({chapter:{content:[
      {type:'verse',number:verse-1,content:[fragment]},
      {type:'verse',number:verse,content:[fragment]},
    ]}}))
    const fetchVerses=async version=>(await (await get(version,book,`${chapter}.json`)).json()).chapter.content
    assert.deepEqual((await fetchVerses('spa_r09')).map(item=>item.content[0]),[fragment,`Antes de ${separated}, después.`])
    assert.deepEqual((await fetchVerses('otra')).map(item=>item.content[0]),[fragment,fragment])
    fragment=separated
    assert.deepEqual((await fetchVerses('spa_r09')).map(item=>item.content[0]),[fragment,fragment])
  }
})

test('Catálogo y capítulos vacíos dan errores recuperables y conservan la versión solicitada',async()=>{
  let chapterOkay=false
  let catalogReads=0
  let chapters=[]
  const get=route(async url=>{
    if (url.endsWith('/bibles?language=spa')) {catalogReads++;return Response.json({data:[{id:'biblia-a'}]})}
    if (url.includes('/books?')) return Response.json({data:[{id:'JHN',name:'Juan',chapters}]})
    assert.match(url,/\/biblia-a\/chapters\/JHN\.1\?/)
    return Response.json({data:{content:chapterOkay?[{attrs:{verseId:'JHN.1.1'},text:'El texto de esta versión.'}]:[]}})
  })
  assert.equal((await get('api-biblia-a','books.json')).status,502)
  chapters=[{number:'intro'},{number:'7'},{number:'3'},{number:'3'}]
  const catalog=await (await get('api-biblia-a','books.json')).json()
  assert.deepEqual(catalog.books[0].chapterNumbers,[3,7])
  assert.equal((await get('api-biblia-a','JHN','1.json')).status,502)
  chapterOkay=true
  const response=await get('api-biblia-a','JHN','1.json')
  assert.equal(response.status,200)
  assert.equal((await response.json()).chapter.content[0].content[0].text,'El texto de esta versión.')
  assert.equal(catalogReads,1)
})

test('El catálogo conserva las ediciones españolas y ofrece los textos originales WLC y TR',async()=>{
  const get=route(async url=>Response.json(url.includes('helloao')
    ?{translations:[{id:'spa_r09',name:'Reina Valera 1909',language:'spa'},
      {id:'hbo_wlc',name:'כתבי הקודש',language:'hbo',textDirection:'rtl',numberOfBooks:39},
      {id:'heb_mod',name:'Modern Hebrew',language:'heb'},
      {id:'grc_gtr',name:'Η Καινή Διαθήκη',language:'grc',numberOfBooks:27},
      {id:'grc_bre',name:'Septuaginta',language:'grc'}]}
    :{data:[]}))
  const {translations}=await (await get('available_translations.json')).json()
  assert.ok(translations.some(version=>version.id==='spa_r09'))
  const hebrew=translations.filter(version=>['heb','hbo'].includes(version.language))
  assert.deepEqual(hebrew.map(version=>version.id),['hbo_wlc'])
  assert.equal(hebrew[0].name,'Biblia hebrea · Tanaj')
  assert.equal(hebrew[0].textDirection,'rtl')
  assert.equal(hebrew[0].numberOfBooks,39)
  const greek=translations.filter(version=>version.language==='grc')
  assert.deepEqual(greek.map(version=>version.id),['grc_gtr'])
  assert.equal(greek[0].numberOfBooks,27)
  assert.equal(comparison.canCompareVerseNumbers('spa_r09','grc_gtr','JHN',1),true)
  assert.equal(comparison.canCompareVerseNumbers('spa_r09','grc_gtr','GEN',1),false)
  assert.equal(comparison.canCompareVerseNumbers('spa_r09','grc_gtr','ACT',19),false)
  assert.equal(comparison.canCompareVerseNumbers('grc_gtr','spa_r09','2CO',13),false)
  assert.equal(comparison.canCompareVerseNumbers('grc_gtr','alternate','JHN',1),false)
  for(const [first,second] of [['spa_r09','hbo_wlc'],['hbo_wlc','spa_r09']]){
    assert.equal(comparison.canCompareVerseNumbers(first,second),false)
  }
  assert.equal(comparison.canCompareVerseNumbers('spa_r09','alternate'),true)
})


test('Las consultas usan el servidor de VIDA y conservan la referencia real de cada edición',()=>{
  assert.equal(comparison.bibleChapterUrl('api-nvi','JHN',1),'/api/biblia/fuente/api-nvi/JHN/1.json')
  assert.equal(comparison.bibleChapterUrl('hbo_wlc','PSA',22),'/api/biblia/fuente/hbo_wlc/PSA/22.json')
  assert.equal(comparison.editionContainsBook('hbo_wlc','JHN'),false)
  assert.equal(comparison.editionContainsBook('grc_gtr','GEN'),false)
  assert.equal(comparison.editionContainsBook('hbo_wlc','PSA'),true)
  assert.equal(comparison.comparisonContextChapter('spa_r09','hbo_wlc','MAL',4),3)
  assert.equal(comparison.comparisonContextChapter('spa_r09','hbo_wlc','JOL',3),4)
  const payload={chapter:{content:[{type:'verse',number:2,content:['texto propio']},{type:'heading',number:1,content:['título']}]}}
  assert.equal(comparison.selectedVerseText(payload,1),null)
  assert.equal(comparison.chapterContextVerses(payload)[0].number,2)
  assert.equal(comparison.chapterContextVerses(payload)[0].text,'texto propio')
})
