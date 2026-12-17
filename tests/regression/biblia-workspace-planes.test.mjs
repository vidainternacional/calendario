import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const store=()=>{const values=new Map();return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}}
function load(path,window,deps={}){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,window,require:id=>{if(Object.hasOwn(deps,id))return deps[id];throw Error('Dependencia no prevista: '+id)}});return exports}
function loadProjectPaper(){
 const art=load('lib/biblia/plan-art.ts',{}),episodes=load('lib/biblia/mystery-book-episodes.ts',{})
 const figs=load('lib/biblia/plan-figures.ts',{}, {'./mystery-book-episodes':episodes})
 const templates=load('components/pastoral/pastoral-professional-templates.ts',{})
 const palettes=load('components/pastoral/pastoral-editor-presets.ts',{}, {'@/components/pastoral/pastoral-professional-templates':templates})
 return load('lib/biblia/plan-project-paper.ts',{}, {'./plan-art':art,'./plan-figures':figs,'@/components/pastoral/pastoral-editor-presets':palettes})
}
test('retoma el último versículo visible sin sustituir la selección y aísla cuentas',()=>{
 const w={localStorage:store(),sessionStorage:store(),innerHeight:800}
 const m=load('lib/biblia/workspace-session.ts',w)
 const el=(n,top,bottom)=>({id:'versiculo-'+n,getBoundingClientRect:()=>({top,bottom,height:bottom-top})})
 const readingVerse=m.visibleReadingVerse([el(4,-80,-10),el(5,120,160),el(6,170,270)],200)
 assert.equal(readingVerse,6)
 m.writeWorkspace('a','position',{trad:'rv',libro:'PSA',capitulo:27,verso:1,readingVerse},true)
 assert.equal(m.readReaderPosition('a').readingVerse,6)
 assert.equal(m.readReaderPosition('a').verso,1)
 assert.equal(m.readReaderPosition('b'),null)
 m.writeWorkspace('a','ui',{vista:'notas',positions:{leer:900,notas:125}},false)
 assert.equal(m.readWorkspace('a','ui').positions.leer,900)
})
test('conserva historial completo, orden reciente, recarga y separación por usuario',()=>{
 const w={sessionStorage:store()};let m=load('lib/biblia/shared-study-history.ts',w)
 const entry=q=>({target:{label:q,items:[{query:q,label:q}]},translationId:'rv',translationName:'RV'})
 for(const q of ['Juan 1','Salmos 27','Romanos 8','Juan 1'])m.rememberSharedStudy('a',entry(q))
 m=load('lib/biblia/shared-study-history.ts',w)
 assert.deepEqual(Array.from(m.readSharedStudyHistory('a'),x=>x.target.label),['Juan 1','Romanos 8','Salmos 27'])
 assert.equal(m.readSharedStudyHistory('b').length,0)
 for(let n=0;n<40;n++)m.rememberSharedStudy('a',entry('consulta '+n))
 assert.equal(m.readSharedStudyHistory('a').length,30)
})
test('serie editorial publicada por autorización y lectura completa',()=>{
 const d=JSON.parse(readFileSync('docs/planes/serie-misterioso-plan-de-dios.json','utf8'))
 assert.equal(d.plans.length,3)
 assert.equal(d.plans.reduce((n,p)=>n+p.dias.length,0),36)
 for(const p of d.plans){assert.equal(p.publicado,true);assert.equal(p.duracion_dias,p.dias.length);assert.ok(p.cover_prompt&&p.objetivos.length);for(const [i,x] of p.dias.entries()){assert.equal(x.numero_dia,i+1);assert.equal(x.plan_id,p.id);assert.ok(x.referencia&&x.devocional&&x.source_pages)}}
})


test('lectura completa abarca las 154 páginas sin huecos ni solapamientos',()=>{
 const data=JSON.parse(readFileSync('docs/planes/serie-misterioso-plan-de-dios.json','utf8'))
 let next=1
 for(const plan of data.plans)for(const day of plan.dias){assert.equal(day.lectura_completa.desde,next);assert.ok(day.lectura_completa.hasta>=next);next=day.lectura_completa.hasta+1}
 assert.equal(next,155)
 const ui=readFileSync('components/biblia/PlanesLecturaSelector.tsx','utf8')
 assert.ok(!ui.includes('<PlanCover plan={selected}'))
 assert.ok(ui.includes('aria-label="Días del plan"'))
 assert.ok(ui.includes('Avance de tus planes iniciados'))
})


test('Serie VIDA al inicio y detalle editorial sin sobrescribir edición pastoral',()=>{
 const m=load('lib/biblia/reading-plan-editorial.ts',{})
 const ids=['perdon-reconciliacion-6','vida-misterio-3','vida-misterio-1','vida-misterio-2']
 assert.deepEqual(ids.sort((a,b)=>m.featuredPlanRank(a)-m.featuredPlanRank(b)),['vida-misterio-1','vida-misterio-2','vida-misterio-3','perdon-reconciliacion-6'])
 assert.equal(m.planEditorialDescription('perdon-reconciliacion-6','Mi descripción editada'),'Mi descripción editada')
 assert.ok(m.planEditorialDescription('perdon-reconciliacion-6','Seis días para comprender el perdón, trabajar el resentimiento y buscar relaciones más sanas con sabiduría.').length>180)
 const ui=readFileSync('components/biblia/PlanesLecturaSelector.tsx','utf8')
 assert.ok(ui.includes('function FeaturedCover'))
 assert.ok(ui.includes('bg-[#30343a]'))
 assert.ok(ui.includes('fill-[#f97316]'))
 assert.ok(ui.includes('42+100*overallProgress/100'))
 assert.ok(ui.includes('backgroundColor:progressColor'))
 assert.ok(ui.includes('max-w-[420px] grid-cols-2'))
 assert.ok(ui.includes('text-balance font-serif'))
 assert.ok(ui.includes('router.refresh()'))
 assert.ok(ui.includes('grid-cols-2'))
})


test('arte limitado y adjuntos solo en namespace específico del plan',()=>{
 const m=load('lib/biblia/plan-art.ts',{})
 const uid='12345678-1234-1234-1234-123456789abc',file='12345678-1234-1234-1234-123456789abd.pdf'
 assert.equal(m.safePlanArt('data:image/svg+xml;base64,AAAA'),null)
 assert.equal(m.safePlanArt('data:image/jpeg;base64,/9j/'), 'data:image/jpeg;base64,/9j/')
 assert.equal(m.safePlanArt('data:image/jpeg;base64,'+'A'.repeat(100000)),null)
 assert.equal(m.validBookAttachmentPath(uid+'/planes-libros/test/'+file,'test',uid),true)
 assert.equal(m.validBookAttachmentPath(uid+'/planes-libros/otro/'+file,'test',uid),false)
 assert.equal(m.validBookAttachmentPath(uid+'/biblioteca/test/'+file,'test'),false)
})
test('las 36 lecturas tienen ampliación y el lector completo está antes del día',()=>{
 const m=load('lib/biblia/plan-study-depth.ts',{})
 for(const [id,total] of [['vida-misterio-1',14],['vida-misterio-2',12],['vida-misterio-3',10]])for(let day=1;day<=total;day++)assert.ok(m.guidedStudySections(id,day).every(p=>p.title&&p.text&&p.references)&&m.guidedStudySections(id,day).length>0)
 const ui=readFileSync('components/biblia/PlanesLecturaSelector.tsx','utf8'),day=readFileSync('app/(app)/hoy/planes/[planId]/[dia]/page.tsx','utf8')
 assert.ok(ui.includes('Lectura completa del libro'));assert.ok(!day.includes('<PlanBookReadingMode'));assert.ok(day.includes('Comprende la enseñanza'))
 const reader=readFileSync('app/(app)/hoy/planes/[planId]/libro/page.tsx','utf8');assert.ok(reader.includes(".eq('publicado',true)"));assert.ok(reader.includes('validBookAttachmentPath'));assert.ok(reader.includes('createSignedUrl'))
})


test('los 36 días integran exposición, aplicación y desafío de la guía de prédicas',()=>{
 const m=load('lib/biblia/plan-study-depth.ts',{})
 const groups=[['vida-misterio-1',14],['vida-misterio-2',12],['vida-misterio-3',10]]
 for(const [id,total] of groups)for(let day=1;day<=total;day++){
  const parts=m.guidedStudySections(id,day)
  assert.ok(parts.length>=4)
  for(const title of ['Exposición teológica y exegética','¿Por qué hacemos lo que hacemos en el discipulado?','Desafío discipular'])assert.equal(parts.filter(p=>p.title===title).length,1)
 }
 assert.ok(m.guidedStudySections('vida-misterio-3',7).some(p=>p.text.includes('semáforo')))
 assert.ok(m.guidedStudySections('vida-misterio-3',9).some(p=>p.text.includes('trampa de la ofensa')))
 assert.ok(m.guidedStudySections('vida-misterio-2',8).some(p=>p.references.includes('Filipenses 2:9–11')))
 assert.equal(m.guidedStudySections('perdon-reconciliacion-6',1).length,0)
})


test('guía textual de 14 días y profundización completa de 36 días',()=>{
 const m=load('lib/biblia/theological-guide.ts',{})
 const lesson=m.theologicalLesson('vida-misterio-1',1)
 assert.equal(lesson.title,'El Diagnóstico Edénico — La Creación y los Dos Árboles')
 assert.equal(lesson.module,'Módulo 1 · El Gran Diagnóstico y la Revelación del Misterio')
 assert.ok(lesson.exposition.startsWith('La humanidad fue creada a imagen y semejanza de Dios. Ser creado a imagen y semejanza (tselem y demut)'))
 assert.equal(lesson.passages.length,4)
 assert.equal(lesson.passages[0].reference,'Génesis 1:27')
 for(const [id,total] of [['vida-misterio-1',14],['vida-misterio-2',12],['vida-misterio-3',10]])for(let day=1;day<=total;day++){
  const x=m.theologicalLesson(id,day);assert.ok(x?.title&&x?.module&&x?.exposition&&x?.discipleship&&x?.challenge&&x?.passages.length)
  for(const p of x.passages)assert.ok(p.bookCode&&p.chapter>0&&p.start>0&&p.end>=p.start&&!p.reference.startsWith('undefined'))
 }
 assert.equal(m.theologicalLesson('otro-plan',1),null)
 const teaching=readFileSync('components/biblia/PlanTheologicalTeaching.tsx','utf8');assert.ok(teaching.includes('BibleVerseWords'));assert.ok(teaching.includes('lookupLemma'));assert.ok(teaching.includes('Exposición Teológica y Exegética'))
 const viewer=readFileSync('components/biblia/PlanFullBookReader.tsx','utf8');assert.ok(viewer.includes('onTouchEnd'));assert.ok(viewer.includes('Página siguiente'))
})


test('el recorrido ilustrado cubre únicamente el primer capítulo en 14 episodios y citas válidas',()=>{
 const m=load('lib/biblia/mystery-book-episodes.ts',{})
 let cursor=15,words=0;const figures=new Set()
 for(let day=1;day<=14;day++){
  const e=m.mysteryBookEpisode('vida-misterio-1',day)
  assert.ok(e?.title&&e?.module&&e?.challenge&&e?.discipleship&&e?.next)
  assert.equal(e.pages[0],cursor);cursor=e.pages[1]+1
  assert.ok(e.sections.length>=2)
  for(const s of e.sections){if(s.figure!==undefined)figures.add(s.figure);for(const p of s.paragraphs){words+=p.split(/\s+/).length;const parts=m.mysteryTextParts(p);assert.ok(parts.every(x=>!x.text.includes('[[')));for(const x of parts.filter(x=>x.passage))assert.ok(x.passage.chapter>0&&x.passage.start>0&&x.passage.end>=x.passage.start)}}
 }
 assert.equal(cursor,79);assert.equal(figures.size,8);assert.ok(words>3500)
 const first=m.mysteryBookEpisode('vida-misterio-1',1)
 assert.equal(m.mysteryFirstReference(first),'Colosenses 2:2-3');assert.ok(first.sections[0].paragraphs.join(' ').includes('Efesios 3:9-10'))
 assert.equal(m.mysteryBookEpisode('vida-misterio-2',1),null);assert.equal(m.mysteryBookEpisode('vida-misterio-3',1),null)
 const ui=readFileSync('components/biblia/MysteryBookReading.tsx','utf8');assert.ok(ui.includes('aria-expanded={open}'));assert.ok(ui.includes('chapterContextVerses'));assert.ok(ui.includes('trackLicense(payload)'));assert.ok(ui.includes('<PlanIllustration'))
 const svg=readFileSync('components/biblia/PlanIllustration.tsx','utf8')
 assert.match(svg,/<svg/);assert.doesNotMatch(svg,/\.webp|<image/);assert.equal(svg.match(/case \d+:/g).length,59)
 const art=readFileSync('public/vida/planes/misterio-ilustraciones.webp');assert.equal(art.subarray(0,4).toString(),'RIFF');assert.equal(art.subarray(8,12).toString(),'WEBP')
})


test('las 22 lecciones complementarias tienen todas sus citas dentro de los bloques',()=>{
 const episodes=load('lib/biblia/mystery-book-episodes.ts',{})
 const guide=load('lib/biblia/theological-guide.ts',{})
 const blocks=load('lib/biblia/lesson-to-blocks.ts',{}, {'./mystery-book-episodes':episodes})
 const illustrations=load('lib/biblia/illustrated-lesson-blocks.ts',{}, {'./lesson-to-blocks':blocks})
 let images=0
 for(const [id,total] of [['vida-misterio-2',12],['vida-misterio-3',10]])for(let day=1;day<=total;day++){
  const l=guide.theologicalLesson(id,day),b=illustrations.illustratedLessonBlocks(l,id)
  const refs=b.flatMap(x=>episodes.mysteryTextParts(x.value)).flatMap(x=>x.passage?[x.passage.reference]:[])
  for(const p of l.passages)assert.ok(refs.includes(p.reference),id+':'+day+' '+p.reference)
  images+=b.filter(x=>x.kind==='image').length
 }
 assert.equal(images,4)
 assert.equal(episodes.mysteryFigures.length,12)
})
test('editor de bloques conserva formato y valida imágenes y citas antes de publicar',()=>{
 const art=load('lib/biblia/plan-art.ts',{}),m=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':art,'./plan-project-paper':loadProjectPaper()})
 const blocks=[{kind:'heading',value:'Tema'},{kind:'text',value:'Lee [[Juan 3:16|JHN|3|16|16]]'},{kind:'image',value:'vida-figure:11'},{kind:'citation',value:'[[Génesis 1:1|GEN|1|1|1]]'}]
 const placed={kind:'image',value:'vida-figure:29',width:40,left:60}
 assert.equal(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks([placed]))),JSON.stringify([placed]))
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...placed,left:61}])),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...placed,width:0}])),null)
 const encoded=m.encodePlanBlocks(blocks)
 assert.equal(JSON.stringify(m.decodePlanBlocks(encoded)),JSON.stringify(blocks))
 assert.equal(m.planBlocksComplete(encoded),true);assert.equal(m.originalFigureIndex('vida-figure:29'),29);assert.equal(m.originalFigureIndex('vida-figure:59'),59);assert.equal(m.originalFigureIndex('vida-figure:60'),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{kind:'image',value:'data:image/svg+xml;base64,AAAA'}])),null)
 assert.equal(m.planBlocksComplete(m.encodePlanBlocks([{kind:'text',value:'texto'},{kind:'citation',value:'[[Juan 3:20-16|JHN|3|20|16]]'}])),false)
 assert.equal(m.decodePlanBlocks('devocional previo'),null)
 const ui=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8');assert.ok(ui.includes('<PlanNote'))
 const note=readFileSync('components/pastoral/PlanNote.tsx','utf8')
 for(const kind of ['text','image']){
   const b={kind,value:kind==='text'?'Vida':'vida-figure:59',width:60,left:40}
   assert.equal(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks([b]))),JSON.stringify([b]))
   for(const patch of [{width:19},{left:41},{width:20.3},{left:-1}])assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...b,...patch}])),null)
 }
 const rich=[{kind:'text',value:'Vida',runs:[[4,1,3]],align:'center'}]
 assert.equal(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks(rich))),JSON.stringify(rich))
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...rich[0],runs:[[5,1,3]]}])),null)
 const font={kind:'text',value:'Vida',font:'mono',runs:[[4,9,3]]}
 assert.deepEqual(JSON.parse(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks([font])))),[font])
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...font,font:'url(evil)'}])),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...placed,font:'mono'}])),null)
 const styled=[{...rich[0],paper:'lino'},{kind:'image',value:'vida-figure:11'}]
 assert.deepEqual(JSON.parse(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks(styled)))),styled)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...rich[0],paper:'url(https://invalid.example)'}])),null)
 const custom={...rich[0],paperColors:['#000000','#2291fa'],lineSpacing:'compact'}
 const [decodedCustom]=m.decodePlanBlocks(m.encodePlanBlocks([custom]))
 assert.deepEqual(JSON.parse(JSON.stringify(decodedCustom)),custom)
 assert.equal(m.planPaperStyle(undefined,custom.paperColors).background,'linear-gradient(145deg,#c7c7c7,#cee7fe)')
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...custom,paperColors:['#fff']} ])),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...custom,lineSpacing:'-4em'}])),null)
 assert.equal(m.planBlocksNarration(styled),'Vida')
 const layer={kind:'text',value:'oculto',layerLocked:true,layerHidden:true,projectPaper:{kind:'photo',image:'vida-figure:11'}}
 assert.deepEqual(JSON.parse(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks([layer]))))[0],layer)
 assert.equal(m.planBlocksComplete(m.encodePlanBlocks([layer])),false)
 assert.equal(m.planBlocksNarration([layer,...styled]),'Vida')
 for(const projectPaper of [{kind:'palette',id:'no-existe'},{kind:'photo',image:'https://otro.com/foto.jpg'},{kind:'flat',color:{h:360,s:80,l:10}}])assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...layer,projectPaper}])),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...layer,layerLocked:'sí'}])),null)
 const placedText={kind:'text',value:'Texto escrito en la hoja',paragraphGap:180,width:65,left:35}
 assert.deepEqual(JSON.parse(JSON.stringify(m.decodePlanBlocks(m.encodePlanBlocks([placedText])))),[placedText])
 for(const paragraphGap of [-1,1.5,721])assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...placedText,paragraphGap}])),null)
 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{...placed,paragraphGap:24}])),null)
 assert.ok(!note.includes('Escribe o pega aquí la enseñanza'))
 assert.ok(note.includes('Desvincular cita'));assert.ok(ui.includes('Eliminar fondo de la hoja'));assert.ok(ui.includes('deleteLayer(j)'));assert.ok(ui.includes('data-plan-object-tools'));assert.ok(ui.includes('deleteContentBackward'));assert.ok(ui.includes('textClosedOn'));assert.ok(note.includes('PlanFloatingTools'))

 assert.equal(m.decodePlanBlocks(m.encodePlanBlocks([{kind:'text',value:'Texto',textRuns:[[5,1,3,1,3]],justify:true,list:'bullet'}]))[0].justify,true)
 assert.ok(note.includes('Enlazar cita'));assert.ok(!ui.includes('setPreview'));assert.ok(ui.includes('Borrar e historial'));assert.ok(!ui.includes('Agregar contenido'));assert.ok(ui.includes('focusPaper'));assert.ok(ui.includes('PlanBackgroundTools'))
})
test('reflexión diaria, comparación individual, ajustes y selección automática de voz',()=>{
 const daily=load('lib/biblia/vida-daily.ts',{});assert.equal(new Set(daily.DAILY_VERSES.map(x=>daily.dailyVerseReflection(x))).size,12)
 const audio=load('lib/biblia/audio-preferences.ts',{})
 const voices=[{name:'Normal',lang:'es-SV',voiceURI:'basic'},{name:'Premium',lang:'es-MX',voiceURI:'natural'},{name:'Premium',lang:'en-US',voiceURI:'en'}]
 assert.equal(audio.chooseSpeechVoice(voices,'es-SV','').voiceURI,'natural');assert.equal(audio.chooseSpeechVoice(voices,'es-SV','basic').voiceURI,'basic');assert.equal(audio.chooseSpeechVoice(voices,'en-US','basic').voiceURI,'en')
 const hoy=readFileSync('components/biblia/VidaHoyClient.tsx','utf8');assert.ok(!hoy.includes('Tu día con la Biblia'));assert.ok(hoy.indexOf('Reflexión de hoy')<hoy.indexOf('>Biblia</Link>'))
 const reader=readFileSync('components/biblia/MysteryBookReading.tsx','utf8');assert.ok(reader.includes('Comparar versiones de este pasaje'));assert.ok(reader.includes('mix-blend-multiply'));assert.ok(reader.includes('PlanReadAloud'))
 const settings=readFileSync('components/biblia/PlanReadingSettings.tsx','utf8');assert.ok(settings.includes('plan-reading-settings'));assert.ok(settings.includes('sepia'));assert.ok(settings.includes('oscuro'))
})


test('sugerencias de citas escritas conservan libro, capítulo y rango',()=>{
 const libros=load('lib/biblia/libros-planes.ts',{})
 const m=load('lib/biblia/typed-plan-reference.ts',{}, {'./libros-planes':libros})
 assert.equal(m.typedBibleReference('Lee Juan 3:16-18').bookCode,'JHN')
 assert.equal(m.typedBibleReference('Lee Juan 3:16-18').end,18)
 assert.equal(m.typedBibleReference('2 Corintios 5:21').bookCode,'2CO')
 assert.equal(m.typedBibleReference('Génesis').bookCode,'GEN')
 assert.equal(m.typedBibleReference('Juan 3:20-16'),null)
 assert.equal(m.typedBibleReference('sanjuan'),null)
 const art=load('lib/biblia/plan-art.ts',{}),b=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':art,'./plan-project-paper':loadProjectPaper()})
 const image={kind:'image',value:'vida-figure:29',align:'right',imageSize:'medium'}
 assert.equal(JSON.stringify(b.decodePlanBlocks(b.encodePlanBlocks([image]))),JSON.stringify([image]))
 assert.equal(b.planImageLayout(image).marginRight,'0')
 assert.equal(b.decodePlanBlocks(b.encodePlanBlocks([{...image,imageSize:'invalid'}])),null)
})
test('reacciones pendientes se basan en fecha real y lectura del video, no preferencia de push',()=>{
 const m=load('lib/estudios/novedades-ministeriales.ts',{})
 const items=[{id:'1',videoId:'v',creado:'2026-12-15T10:00:00Z',tipo:'like'},{id:'2',videoId:'v',creado:'2026-12-15T12:00:00Z',tipo:'comment'},{id:'3',videoId:'b',creado:'2026-12-15T09:00:00Z',tipo:'like'}]
 assert.equal(m.interaccionesPorVer(items,{}).length,3)
 assert.equal(m.interaccionesPorVer(items,{v:'2026-12-15T10:00:00Z'}).length,2)
 assert.equal(m.interaccionesPorVer(items,{v:'2026-12-15T12:00:00Z',b:'2026-12-15T09:00:00Z'}).length,0)
 const code=readFileSync('app/actions/vida-interacciones.ts','utf8');assert.ok(code.includes('vida_push_reacciones===false'));assert.ok(code.includes('db.auth.updateUser'))
 const turnos=readFileSync('components/ministerios/Turnos.tsx','utf8');assert.ok(turnos.includes('p.preferidas.includes(r.id)'));assert.ok(turnos.includes('overflow-y-auto'))
 const ui=readFileSync('components/pastoral/PastoralPlanEditor.tsx','utf8');assert.ok(ui.indexOf('Vista previa del plan')<ui.indexOf('Secciones de edición del plan'));assert.ok(ui.includes('Contenido de los días'));assert.ok(ui.indexOf('Información del plan')<ui.indexOf('Lectura principal y reflexión')&&ui.indexOf('Lectura principal y reflexión')<ui.indexOf('Contenido de los días'));assert.ok(ui.includes('data-plan-day-workspace'));assert.ok(ui.includes('visualViewport'));assert.ok(ui.includes('Título del día'));const editor=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8');assert.ok(editor.includes('data-plan-fixed-tools'));assert.ok(editor.includes('data-plan-day-scroll'));assert.ok(editor.includes('PlanFloatingTools'))
})

test('los avisos del autor respetan el silencio anterior y las preferencias individuales',async()=>{
 const metadata={vida_push_reacciones:false},sent=[],tasks=[]
 const author={id:'autor',user_metadata:metadata}
 let actor=author
 const auth={getUser:async()=>({data:{user:actor}}),updateUser:async({data})=>{Object.assign(metadata,data);return {error:null}}}
 const db={auth,from:()=>({insert:async()=>({error:null}),select(){return this},eq(){return this},maybeSingle:async()=>({data:{id:'video',autor_id:author.id}})})}
 const m=load('app/actions/vida-interacciones.ts',{},{
  'next/server':{after:fn=>tasks.push(fn())},'next/cache':{revalidatePath(){}},
  '@/lib/supabase/server':{createClient:async()=>db},
  '@/lib/supabase/service':{createServiceClient:()=>({auth:{admin:{getUserById:async()=>({data:{user:author}})}}})},
  '@/lib/webpush':{notifyUser:async(_,id,payload)=>sent.push([id,payload.tag])},
 })
 assert.equal((await m.preferenciaPushReacciones()).like,false)
 assert.equal(await m.guardarPreferenciaPushReacciones('comment',true),true)
 assert.equal((await m.preferenciaPushReacciones()).comment,true)
 assert.equal(await m.guardarPreferenciaPushReacciones('rol',true),false)
 await m.interactuarVideo('video','comment','Propio')
 actor={id:'lector'}
 await m.interactuarVideo('video','like')
 await m.interactuarVideo('video','comment','Comentario')
 await Promise.all(tasks)
 assert.deepEqual(sent,[['autor','video-video-comment']])
})

test('116 días conservan el devocional y ofrecen dos pasajes y una ilustración válidos',()=>{
 const books=load('lib/biblia/libros-planes.ts',{})
 const {classicLesson}=load('lib/biblia/classic-plan-lessons.ts',{}, {'./libros-planes':books})
 const art=load('lib/biblia/plan-art.ts',{}),blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':art,'./plan-project-paper':loadProjectPaper()})
 const plans={
 "amor-biblico-6": [
  "1CO13",
  "JHN13",
  "JHN15",
  "ROM12",
  "MAT5",
  "JHN3"
 ],
 "ansiedad-paz-7": [
  "PHP4",
  "MAT6",
  "PSA23",
  "PSA46",
  "ISA41",
  "PRO3",
  "ROM8"
 ],
 "antiguo-testamento-12": [
  "GEN1",
  "GEN12",
  "EXO3",
  "EXO20",
  "JOS1",
  "1SA16",
  "2SA7",
  "1KI18",
  "PSA23",
  "PRO3",
  "ISA53",
  "JER31"
 ],
 "caminar-14": [
  "PSA1",
  "PSA23",
  "PSA27",
  "PSA46",
  "PRO3",
  "MAT5",
  "MAT6",
  "MAT7",
  "JHN14",
  "JHN15",
  "ROM8",
  "PHP4",
  "JAS1",
  "HEB11"
 ],
 "esperanza-tristeza-7": [
  "PSA42",
  "PSA34",
  "ISA43",
  "JHN11",
  "ROM8",
  "PSA30",
  "MAT11"
 ],
 "espiritu-santo-7": [
  "JHN14",
  "JHN16",
  "ACT1",
  "ACT2",
  "ROM8",
  "1CO12",
  "ACT4"
 ],
 "identidad-proposito-7": [
  "GEN1",
  "PSA139",
  "JHN1",
  "ROM8",
  "1CO12",
  "PHP1",
  "MAT5"
 ],
 "jesus-7": [
  "JHN1",
  "JHN3",
  "LUK15",
  "MAT5",
  "MAT6",
  "JHN15",
  "JHN20"
 ],
 "matrimonio-gracia-8": [
  "GEN2",
  "MAT19",
  "1CO13",
  "PRO15",
  "ROM12",
  "MAT5",
  "PSA34",
  "1CO7"
 ],
 "oracion-cercania-5": [
  "MAT6",
  "PSA5",
  "PHP4",
  "LUK11",
  "JHN15"
 ],
 "panorama-30": [
  "GEN1",
  "GEN3",
  "GEN12",
  "GEN22",
  "EXO3",
  "EXO12",
  "EXO20",
  "JOS1",
  "1SA16",
  "2SA7",
  "1KI18",
  "PSA23",
  "ISA6",
  "ISA53",
  "JER31",
  "DAN6",
  "JON1",
  "MAT1",
  "MAT5",
  "MAT26",
  "MAT28",
  "JHN1",
  "JHN3",
  "JHN20",
  "ACT1",
  "ACT2",
  "ACT9",
  "ROM8",
  "1CO13",
  "REV21"
 ],
 "perdon-reconciliacion-6": [
  "MAT18",
  "LUK15",
  "ROM12",
  "JHN8",
  "MAT5",
  "PSA51"
 ]
}
 let days=0
 for(const [id,chapters] of Object.entries(plans))chapters.forEach((key,index)=>{
  const input={book_code:key.slice(0,3),chapter:Number(key.slice(3)),devocional:'Texto aprobado'}
  const lesson=classicLesson(id,index+1,input)
  assert.ok(lesson,id+' '+(index+1))
  assert.ok(blocks.planBlocksComplete(blocks.encodePlanBlocks(lesson)))
  assert.equal(lesson.filter(b=>b.value==='Texto aprobado').length,1)
  assert.equal(lesson.filter(b=>b.kind==='text'&&b.value.includes('[[')).length,2)
  assert.equal(lesson[0].kind,'image')
  assert.equal(lesson[1].kind,'heading')
  assert.equal(classicLesson(id,index+1,{...input,devocional:blocks.encodePlanBlocks(lesson)}),null)
  assert.equal(classicLesson(id,index+1,{...input,chapter:999}),null)
  days++
 })
 assert.equal(days,116)
})

test('las citas insertadas tienen una capa propia por aparición y su borrado conserva el estilo del texto',()=>{
 const blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':load('lib/biblia/plan-art.ts',{}),'./plan-project-paper':loadProjectPaper()})
 const first='[[Juan 3:16|JHN|3|16|16]]'
 const text={kind:'text',value:'Antes '+first+' y '+first+' después',runs:[[6,1,3],[first.length+3,0,3],[first.length,0,3],[8,2,3]],textRuns:[[6,1,3,0,-1],[first.length+3,0,3,0,-1],[first.length,0,3,0,-1],[8,2,3,0,2]]}
 const layers=blocks.planInlineCitationLayers(text)
 assert.equal(layers.length,2)
 assert.equal(layers[0].label,'Juan 3:16')
 assert.equal(layers[1].from,6+first.length+3)
 const updated=blocks.removePlanInlineCitation(text,layers[1].from)
 assert.equal(updated.value,'Antes '+first+' y  después')
 assert.equal(updated.runs.at(-1)[1],2)
 assert.equal(updated.textRuns.at(-1)[4],2)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([updated]))[0].value,updated.value)
 const locked={...text,layerLocked:true}
 assert.equal(blocks.removePlanInlineCitation(locked,layers[0].from),locked)
 assert.equal(blocks.planInlineCitationLayers({kind:'text',value:'[[cita inválida|JHN|3|16|14]]'}).length,0)
})

test('el editor conserva texto normal y también distingue el toque libre',()=>{
 const editor=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8')
 const note=readFileSync('components/pastoral/PlanNote.tsx','utf8')
 assert.match(editor,/data-plan-text-box/)
 assert.doesNotMatch(editor,/setTapPlacement|getComputedStyle\(sheet\)/)
 assert.match(note,/onDragStart=\{e=>e\.preventDefault\(\)\}/)
 assert.match(editor,/Añadir texto normal con márgenes/);assert.match(editor,/startText\(\{x:clamp/)
 assert.match(editor,/direct=\{b.kind==='text'\}/)
 assert.match(note,/contentEditable=\{writing&&!readOnly\}/)
 assert.match(editor,/time-last.time<=380/);assert.doesNotMatch(editor,/ref=\{objectKeyboard\}/)
 assert.match(editor,/const next:PlanContentBlock=freePosition\?.*width:32,left:34/)
})

test('los objetos libres conservan coordenadas propias incluso cuando se superponen',()=>{
 const blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':load('lib/biblia/plan-art.ts',{}),'./plan-project-paper':loadProjectPaper()})
 const text={kind:'text',value:'Título',freeNatural:true,freePosition:{x:32,y:85},layerGroup:'ensayo'}
 const photo={kind:'image',value:'vida-figure:5',width:70,left:0,freePosition:{x:40,y:82},layerGroup:'ensayo'}
 const items=blocks.decodePlanBlocks(blocks.encodePlanBlocks([text,photo]))
 assert.equal(items[0].freePosition.y,85);assert.equal(items[1].freePosition.y,82)
 assert.equal(items[0].layerGroup,items[1].layerGroup)
 assert.equal(blocks.planFreeObjectStyle(items[0]).width,'max-content')
 assert.equal(blocks.planFreeObjectStyle(items[1]).width,'60%')
 assert.equal(blocks.planFreeObjectStyle(items[1]).position,'absolute')
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([{...text,freePosition:{x:101,y:3}}])),null)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([{...photo,freeNatural:true}])),null)
 assert.equal(blocks.planFreeObjectStyle({kind:'text',value:'Documento existente'}),undefined)
})
test('el día puede guardar contenido distinto en varias páginas, incluida una final vacía',()=>{
 const blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':load('lib/biblia/plan-art.ts',{}),'./plan-project-paper':loadProjectPaper()})
 const first={kind:'text',value:'Página uno',pageCount:3},second={kind:'text',value:'Página dos',page:2,freeNatural:true,freePosition:{x:10,y:30}}
 const data=blocks.decodePlanBlocks(blocks.encodePlanBlocks([first,second]))
 assert.equal(data[0].pageCount,3);assert.equal(data[1].page,2);assert.equal(data[1].freePosition.y,30)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([first,{...second,page:4}])),null)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks(Array.from({length:49},(_,i)=>i===0?first:{...second,page:1}))),null)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks(Array.from({length:49},(_,i)=>i===0?first:i===48?second:{...second,page:1}))).length,49)
 const ui=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8')
 const reader=readFileSync('components/biblia/PlanBlocksReader.tsx','utf8')
 assert.match(ui,/Páginas de este día/);assert.match(ui,/PlanLayerPipeline/);assert.match(ui,/data-plan-editor-page=\{number\}/);assert.match(reader,/data-plan-reader-page=\{page\}/);assert.doesNotMatch(reader,/Páginas de la lectura/)
 assert.match(ui,/Confirmar eliminar página/);assert.match(ui,/commitDay\(next,\{paper,paperColors,projectPaper\},pageCount-1\)/)
})
test('la portada permite compartir el plan publicado sin introducir la cuenta ni el progreso en la URL',()=>{
 const share=readFileSync('components/biblia/PlanShareButton.tsx','utf8')
 const list=readFileSync('components/biblia/PlanesLecturaSelector.tsx','utf8')
 const page=readFileSync('app/(app)/hoy/planes/page.tsx','utf8')
 assert.match(list,/PlanShareButton/);assert.match(share,/navigator.share/);assert.match(share,/clipboard/);assert.match(page,/loadReadingPlanCatalog/);assert.match(readFileSync('lib/biblia/reading-plan-catalog.ts','utf8'),/publicado/)
})

test('el editor comparte la medida de los libros y solo arrastra texto sin línea auxiliar',()=>{
 const ui=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8')
 const note=readFileSync('components/pastoral/PlanNote.tsx','utf8')
 const reader=readFileSync('components/biblia/PlanReadingSettings.tsx','utf8')
 const readerBlocks=readFileSync('components/biblia/PlanBlocksReader.tsx','utf8')
 const textHandle=readFileSync('components/pastoral/PlanFreeTextHandle.tsx','utf8')
 const img=readFileSync('components/pastoral/CanvasTools.tsx','utf8')
 assert.match(reader,/max-w-2xl.*px-4.*sm:px-6/)
 assert.match(ui,/data-plan-book-margins.*max-w-2xl px-4 pt-4 sm:px-6/)
 assert.match(readerBlocks,/px-3 py-4 sm:px-8/)
 assert.match(ui,/sheet\?'rounded-lg px-3 py-4 sm:px-8'/)
 assert.doesNotMatch(textHandle,/marker|border-dashed/)
 assert.match(textHandle,/Cambiar ancho y alto del cuadro de texto/)
 assert.match(img,/data-plan-image-footprint/)
 assert.match(img,/data-plan-image-resize/)
 assert.match(ui,/Borrar elemento seleccionado/)
 assert.match(ui,/objectTools=chosen&&!b.layerHidden&&\(b.kind==='image'\|\|b.kind==='citation'\)/)
 assert.match(ui,/removePlanInlineCitation\(b,citation.from\)/)
 assert.doesNotMatch(note,/data-cite\s+onPointerDown/)
})

test('las fichas del editor conservan la barra de formato y se ajustan a la ventana visible',()=>{
 const panel=readFileSync('components/pastoral/PlanFloatingTools.tsx','utf8')
 const note=readFileSync('components/pastoral/PlanNote.tsx','utf8')
 const editor=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8')
 assert.match(panel,/visualViewport/)
 assert.match(panel,/role="dialog"/)
 assert.match(panel,/Cerrar '\+title/)
 assert.match(panel,/body\.scrollHeight/)
 assert.match(note,/role="toolbar"/)
 assert.match(note,/PlanFloatingTools anchor=\{toolAnchor\}/)
 assert.match(editor,/PlanFloatingTools anchor=\{toolButtons\.current\[toolGroup\]/)
})
test('la transformación vertical de texto persiste como altura mínima sin afectar imágenes',()=>{
 const blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':load('lib/biblia/plan-art.ts',{}),'./plan-project-paper':loadProjectPaper()})
 const text={kind:'text',value:'Subtítulo',textRole:'subtitulo',minHeight:133,width:72,left:10}
 const rec=blocks.decodePlanBlocks(blocks.encodePlanBlocks([text]))[0]
 assert.equal(rec.minHeight,133);assert.equal(rec.width,72);assert.equal(rec.left,10)
 for(const minHeight of [-1,0,42.5,721])assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([{...text,minHeight}])),null)
 assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([{kind:'image',value:'vida-figure:5',minHeight:133}])),null)
 const ui=readFileSync('components/pastoral/PlanContentEditor.tsx','utf8')
 const reader=readFileSync('components/biblia/PlanBlocksReader.tsx','utf8')
 assert.match(ui,/minHeight:b.minHeight/)
 assert.match(reader,/minHeight:b.minHeight/)
})

test('los nombres y colores de capa persisten sin reemplazar el contenido ni alterar textos sin etiquetas',()=>{
 const blocks=load('lib/biblia/plan-content-blocks.ts',{}, {'./plan-art':load('lib/biblia/plan-art.ts',{}),'./plan-project-paper':loadProjectPaper()})
 const first={kind:'text',value:'Texto de estudio',layerLabel:'Comentario',layerColor:'blue'}
 const legacy={kind:'text',value:'Párrafo sin etiqueta'}
 const saved=blocks.decodePlanBlocks(blocks.encodePlanBlocks([first,legacy]))
 assert.deepEqual(JSON.parse(JSON.stringify(saved)),[first,legacy])
 assert.equal(blocks.planBlocksNarration(saved),'Texto de estudio\nPárrafo sin etiqueta')
 for(const patch of [{layerLabel:'x'.repeat(49)},{layerLabel:'a\nb'},{layerColor:'#111111'},{layerColor:'__proto__'}]){
  assert.equal(blocks.decodePlanBlocks(blocks.encodePlanBlocks([{...first,...patch}])),null)
 }
})
