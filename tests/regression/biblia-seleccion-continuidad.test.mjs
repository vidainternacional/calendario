import test from 'node:test'
import assert from 'node:assert/strict'
import {cargarModulo} from './seguridad-real-loader.mjs'
const api=cargarModulo('lib/biblia/reading-selection.ts')
test('Permite marcar, acumular y desmarcar sin perder los demás versículos',()=>{let s=api.toggleVerseSelection(new Set(),2,true);s=api.toggleVerseSelection(s,4,true);assert.deepEqual([...s],[2,4]);s=api.toggleVerseSelection(s,2,true);assert.deepEqual([...s],[4])})
test('El modo individual sustituye la selección y permite desmarcar el mismo verso',()=>{let s=api.toggleVerseSelection(new Set([2,4]),6,false);assert.deepEqual([...s],[6]);assert.equal(api.toggleVerseSelection(s,6,false).size,0)})
test('Las referencias de grupo conservan huecos y compactan solo rangos consecutivos',()=>assert.equal(api.verseNumbersLabel([7,3,1,2,7,9,10]),'1-3,7,9-10'))
test('Preferencias desconocidas vuelven a opciones legibles sin desactivar multiselección',()=>{assert.equal(api.selectionPreferences(null).multiple,true);assert.equal(api.selectionPreferences({color:'otro',style:'otro'}).color,'violeta');assert.equal(api.selectionPreferences({multiple:false,color:'azul',style:'borde'}).style,'borde')})

test('El resaltado usa la misma clase para lector y comparador y admite ocho colores',()=>{for(const color of ['violeta','azul','dorado','verde','rosa','turquesa','naranja','rojo']){const pref=api.selectionPreferences({color,style:'borde'});assert.equal(pref.color,color);assert.match(api.selectionClasses(pref),/ring-2/);assert.doesNotMatch(api.selectionClasses(pref),/bg-/)}})

const match=cargarModulo('lib/biblia/word-study-match.ts')
test('Relaciona glosas exactas, tildes y plural conservador sin mezclar temas contrarios',()=>{assert.equal(match.studyGlossScore('varas',['vara']),2);assert.equal(match.studyGlossScore('expansión',['expansion']),3);assert.equal(match.studyGlossScore('vara',['bastón','vara de pastor']),1);assert.equal(match.studyGlossScore('odio',['amor','perdón']),0);assert.equal(match.studyGlossScore('amar',['amargura']),0);assert.equal(match.studyGlossScore('fe',['fe']),3);assert.equal(match.studyGlossScore('a',['casa de aaron']),0)})
test('La intensidad se conserva y el modo inverso garantiza fondo oscuro y texto blanco',()=>{const pref=api.selectionPreferences({color:'verde',style:'inverso',intensity:10});assert.equal(pref.intensity,85);assert.equal(api.selectionAppearance(pref,'oscuro').color,'#ffffff');assert.equal(api.selectionAppearance({color:'verde',style:'subrayado',intensity:50}).textDecorationLine,'underline');assert.equal(api.selectionPreferences({intensity:NaN}).intensity,15)})
