import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import ts from 'typescript'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'

const read=path=>readFileSync(path,'utf8')
const wall=read('components/ministerios/MuroMinisterio.tsx')
test('PostgREST resuelve autor y reacciones por sus claves incluso con relaciones adicionales',()=>{
 const columns=wall.match(/const columnas\s*=\s*'([^']+)'/)[1]
 assert.equal(columns,'id,texto,creado,autor_id,padre,perfil:profiles!vida_muro_autor_id_fkey(nombre_completo,avatar_url),reacciones:vida_muro_reacciones!vida_muro_reacciones_mensaje_id_fkey(autor_id)')
 assert.match(wall,/select\(columnas\)\.eq\('ministerio_id',equipo\)/)
})
test('antes de la primera lectura el integrante tiene formulario y todavía no se declara el muro vacío',()=>{
 const require=createRequire(import.meta.url)
 const exports={}
 const js=ts.transpileModule(wall,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 new Function('require','exports',js)(id=>id==='@/lib/supabase/client'?{createClient:()=>({})}:require(id),exports)
 const html=renderToStaticMarkup(createElement(exports.default,{usuario:'u',equipo:'m',lider:false}))
 assert.match(html,/Publicar en el muro/)
 assert.match(html,/Cargando conversaciones/)
 assert.doesNotMatch(html,/Todavía no hay publicaciones|Eliminar publicación/)
})
test('perfil y personalización muestran la portada completa sin degradados ni desenfoque',()=>{
 for(const file of ['app/(app)/ministerios/[id]/page.tsx','components/ministerios/PersonalizarMinisterioButton.tsx']){
  const src=read(file)
  assert.doesNotMatch(src,/gradient|backdrop-blur|blur-2xl/)
  assert.match(src,/object-contain/)
  assert.match(src,/backgroundColor:\s*color/)
 }
})
