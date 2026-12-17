import {test} from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=p=>readFileSync(p,'utf8')
const source=read('components/ministerios/DirectorioMinisterios.tsx')
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS}}).outputText
const fichas=[{id:'1',sede:'sa',mio:true,contenido:'Alabanza SA'},{id:'2',sede:'ch',mio:false,contenido:'Alabanza CH'},{id:'3',sede:'ch',mio:true,contenido:'Danza CH'}]
for(const [sede,expected] of [[null,[0,2]],['mis',[0,2]],['todas',[0,1,2]],['sa',[0]],['ch',[1,2]]]){
 test('Directorio '+sede,()=>{
 const exports={},jsx=(tag,props)=>({tag,...props})
 let dest
 vm.runInNewContext(js,{exports,URL,window:{location:{href:'https://example.org/ministerios'},history:{replaceState(a,b,url){dest=url}}},require:()=>({jsx,jsxs:jsx,useSearchParams:()=>({get:()=>sede})})})
 const ui=exports.default({sedes:[{id:'sa',nombre:'Vida Santa Ana'},{id:'ch',nombre:'Vida Chalchuapa'}],fichas})
 const options=ui.children[0].children
 assert.equal(options.filter(o=>o['aria-pressed']).length,1)
 options[1].onClick()
 assert.equal(dest,'/ministerios?sede=todas')
 assert.deepEqual(ui.children[2].children,expected.map(i=>fichas[i].contenido))
 })
}
test('Inicio conserva las membresías con independencia de la sede visible',()=>{
 const inicio=read('components/inicio/InicioClient.tsx')
 assert.match(inicio,/const equiposDeCongregacion = membresias\s*\n/)
 assert.ok(inicio.includes('membresiasRes.error'))
 assert.ok(!inicio.includes('ministerioEnCongregacion('))
})
test('El lienzo conserva el borrado superior y solo muestra herramientas locales para citas',()=>{
 const editor=read('components/pastoral/PlanContentEditor.tsx')
 assert.ok(editor.includes("const objectTools=chosen&&!b.layerHidden&&b.kind==='citation'?"))
 assert.ok(editor.includes('onClick={eraseSelected}'))
 assert.ok(editor.includes('removeObject(shownActive)'))
})
