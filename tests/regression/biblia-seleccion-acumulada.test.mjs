import test from 'node:test'
import assert from 'node:assert/strict'
import { cargarModulo } from './seguridad-real-loader.mjs'
const api=cargarModulo('lib/biblia/working-selection.ts')
const verse=(book,chapter,verse)=>({id:`${book}:${chapter}:${verse}`,book,chapter,verse,reference:`${book} ${chapter}:${verse}`,text:'Texto',translation:'r09'})
test('Acumula capítulos/libros sin duplicar; quitar un capítulo conserva el resto',()=>{const a=verse('JHN',1,1),b=verse('MAT',3,13),c=verse('JHN',2,1);let list=api.replaceChapterSelection([a],'MAT',3,[b]);list=api.replaceChapterSelection(list,'JHN',2,[c]);assert.equal(list.length,3);assert.equal(api.replaceChapterSelection(list,'JHN',1,[a]).length,3);assert.equal(JSON.stringify(api.replaceChapterSelection(list,'MAT',3,[])),JSON.stringify([a,c]))})
test('Las claves de selección aíslan cada cuenta',()=>{assert.notEqual(api.selectionKey('a'),api.selectionKey('b'));assert.match(api.selectionKey('a/b'),/a%2Fb$/)})
