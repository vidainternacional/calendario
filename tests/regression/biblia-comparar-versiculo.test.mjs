import test from 'node:test'
import assert from 'node:assert/strict'
import { cargarModulo } from './seguridad-real-loader.mjs'
const {selectedVerseText}=cargarModulo('lib/biblia/verse-compare.ts')
const {safeNotebookReturn,notebookHref}=cargarModulo('lib/biblia/notebook-return.ts')
const payload={chapter:{content:[{type:'verse',number:1,content:['Primero']},{type:'heading',number:2,content:['Título ajeno']},{type:'verse',number:2,content:['Texto', {text:'seleccionado'}, {noteId:1}]},{type:'verse',number:3,content:['Otro versículo']}]}}
test('Comparar extrae solo el versículo pedido, sin título, notas ni versos vecinos',()=>assert.equal(selectedVerseText(payload,2),'Texto seleccionado'))
test('Un versículo inexistente no se sustituye por el primero ni por el capítulo',()=>{for(const value of [4,0,-1,1.5,NaN])assert.equal(selectedVerseText(payload,value),null);assert.equal(selectedVerseText(null,2),null)})
test('Contenido ausente o inesperado no se inventa ni convierte objetos a texto',()=>{assert.equal(selectedVerseText({chapter:{content:[{type:'verse',number:2,content:[{html:'no'}]}]}},2),null);assert.equal(selectedVerseText({chapter:{}},2),null)})
test('El retorno solo permite Biblia y Estudio Profundo, no redirecciones externas',()=>{for(const value of ['https://example.com','//example.com','javascript:alert(1)','/admin','/biblia/notas','/\\example.com',null])assert.equal(safeNotebookReturn(value),'/estudios');assert.equal(safeNotebookReturn('/biblia?book=JHN&chapter=3&verse=16'),'/biblia?book=JHN&chapter=3&verse=16')})
test('El cuaderno conserva el identificador de nota y la consulta de origen completa',()=>{const origin='/estudios/profundo?q='+encodeURIComponent('No quiero odiar a mi hermano')+'&auto=1';const url=new URL(notebookHref(origin,'nota-fixture'),'https://vida.invalid');assert.equal(url.pathname,'/biblia/notas');assert.equal(url.searchParams.get('returnTo'),origin);assert.equal(url.searchParams.get('nota'),'nota-fixture')})
