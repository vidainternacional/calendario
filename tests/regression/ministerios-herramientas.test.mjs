import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
function load(path, deps={}){
 const exports={}
 const {outputText}=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}})
 new Function('exports','require',outputText)(exports,()=>deps)
 return exports
}
const helper=load('lib/ministerios/herramientas.ts')
function actions(rol, writes, ok=true){
 const db={auth:{getUser:async()=>({data:{user:{id:'yo'}}})},from(table){
  return {
   select(){return this},
   eq(key,id){this.id=id;return this},
   update(value){this.value=value;return this},
   async single(){
    if(table==='profiles')return {data:{rol}}
    writes.push([table,this.id,this.value])
    return {data:ok?this.value:null}
   }
  }
 }}
 return load('app/actions/admin.ts',{...helper,createClient:()=>db,revalidatePath(){}})
}
test('el acceso directo guarda solo las herramientas del equipo seleccionado, incluso una lista vacía',async()=>{
 const writes=[],admin=actions('administrador',writes)
 const form=new FormData()
 assert.ok((await admin.guardarHerramientasMinisterio('A',form)).error)
 form.set('configurarHerramientas','1')
 form.append('herramientas','biblioteca')
 form.append('herramientas','ignorada')
 assert.ok((await admin.guardarHerramientasMinisterio('A',form)).success)
 form.delete('herramientas')
 assert.ok((await admin.guardarHerramientasMinisterio('B',form)).success)
 assert.deepEqual(writes,[['ministerios','A',{herramientas:['biblioteca']}],['ministerios','B',{herramientas:[]}]])
 assert.ok((await actions('administrador',[],false).guardarHerramientasMinisterio('A',form)).error)
})
test('el selector de administración no acepta cambios de otros roles',async()=>{
 const writes=[],form=new FormData()
 form.set('configurarHerramientas','1')
 for(const rol of ['pastor','lider','servidor']){
   assert.ok((await actions(rol,writes).guardarHerramientasMinisterio('A',form)).error)
 }
 assert.deepEqual(writes,[])
})
