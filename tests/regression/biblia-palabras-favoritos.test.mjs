import test from 'node:test'
import assert from 'node:assert/strict'
import { cargarModulo } from './seguridad-real-loader.mjs'
function fixture({user=true,failTable=null,throws=false,missing=false}={}){
 const calls=[],inputs=[]
 const db={auth:{getUser:async()=>({data:{user:user?{id:'fixture'}:null}})},from(table){
  const q={table,ops:[],then(resolve,reject){const data=table==='biblical_lexical_entries'?[{id:'entry-a'}]:table==='biblical_books'?[{code:'JHN',name_es:'Juan'},{code:'MAT',name_es:'Mateo'}]:[{book_code:'JHN',chapter:1,verse:1},{book_code:'JHN',chapter:1,verse:1},{book_code:'MAT',chapter:3,verse:13}];return Promise.resolve({data:table===failTable?null:data,error:table===failTable?{message:'fixture'}:null}).then(resolve,reject)}}
  calls.push(q);for(const name of ['select','eq','in','order','limit'])q[name]=(...args)=>{q.ops.push([name,...args]);return q};return q
 }}
 const editions=[{language:'greek',source:{name:'Fuente aprobada',attribution:'Atribución'},words:[{displayWordIndex:1,surfaceForm:'λόγος',transliteration:'logos',glossEs:'palabra',morphemes:[{lexicalId:'G3056',lemma:'λόγος',tokenKind:'word'}]}]}]
 const api=cargarModulo('app/actions/biblia-palabras.ts',{'@/lib/neon/biblical-client':{createClient:async()=>db},'@/lib/estudios/multilingual-biblical-textual-study':{getVidaBiblicalTextualStudy:async input=>{inputs.push(input);if(throws)throw Error('fixture');return missing?null:{editions}}}})
 return{api,calls,inputs,editions}
}
test('Sin sesión no consulta el corpus ni revela usos de palabras',async()=>{const f=fixture({user:false});assert.equal((await f.api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error');assert.equal((await f.api.buscarUsosDePalabra('G3056')).status,'error');assert.equal(f.calls.length,0);assert.equal(f.inputs.length,0)})
test('La lectura conserva palabras originales, glosas y fuentes sin IA ni traducciones inventadas',async()=>{const f=fixture(),r=await f.api.cargarPalabrasDelVersiculo('Juan 1:1');assert.equal(r.status,'ready');assert.deepEqual(JSON.parse(JSON.stringify(r.editions)),f.editions);assert.equal(f.inputs[0],'Juan 1:1')})
test('Rechaza capítulos sin versículo y entradas arbitrarias antes de leer',async()=>{const f=fixture();for(const q of ['Juan 1','a'.repeat(151),null])assert.equal((await f.api.cargarPalabrasDelVersiculo(q)).status,'error');for(const id of ['x,y','x)or(id)',null])assert.equal((await f.api.buscarUsosDePalabra(id)).status,'error');assert.equal(f.calls.length,0);assert.equal(f.inputs.length,0)})
test('Las concordancias usan el mismo identificador léxico, filtran aprobados y no duplican versículos',async()=>{const f=fixture(),r=await f.api.buscarUsosDePalabra('G3056');assert.equal(r.status,'ready');assert.equal(r.references.length,2);assert.equal(r.references[1].bookName,'Mateo');assert.ok(f.calls.every(q=>q.ops.some(op=>op[0]==='eq'&&op[1]==='review_status'&&op[2]==='approved')));assert.ok(f.calls[0].ops.some(op=>op[0]==='eq'&&op[1]==='lexical_id'&&op[2]==='G3056'));assert.ok(f.calls[1].ops.some(op=>op[0]==='in'&&op[1]==='lexical_entry_id'&&op[2][0]==='entry-a'));assert.ok(f.calls.every(q=>q.ops.every(op=>['select','eq','in','order','limit'].includes(op[0]))))})
test('Las averías no se presentan como ausencia certificada de concordancias',async()=>{for(const table of ['biblical_lexical_entries','biblical_word_occurrences','biblical_books'])assert.equal((await fixture({failTable:table}).api.buscarUsosDePalabra('G3056')).status,'error');assert.equal((await fixture({throws:true}).api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error')})

test('Un resultado léxico ausente no certifica ausencia de contenido ante una posible avería',async()=>assert.equal((await fixture({missing:true}).api.cargarPalabrasDelVersiculo('Juan 1:1')).status,'error'))
