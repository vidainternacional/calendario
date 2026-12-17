import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const teams=['Santa Ana','Chalchuapa']
const pages='app/(app)/ministerios/[id]/'
function compile(path){
 const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText
 return new vm.Script(code,{filename:path})
}
const scripts=['layout','page','solicitudes/page','programacion/equipo/page','avisos/nuevo/page','solicitudes-ingreso/page'].map(x=>compile(pages+x+'.tsx')).concat(compile('app/actions/solicitudes.ts'))
for(const home of teams)for(const role of ['servidor','lider','doble','pastor','general','administrador'])for(const id of teams){
 test([role,home,id].join(' / '),async()=>{
 const admin=role==='administrador', pastoral=['pastor','general'].includes(role)
 const member=role==='doble'||(home===id&&!admin&&!pastoral), leader=home===id&&(role==='lider'||role==='doble')
 const profile={rol:pastoral?'pastor':admin?role:'miembro',activo:true,estado_cuenta:'activo',es_pastor_general:role==='general'}
 const notices=[]
 const db={auth:{getUser:async()=>({data:{user:{id:'test'}}})},rpc:async()=>({data:pastoral?[{id:home}]:[]}),from(table){
 const filter={}
 const rows=()=>({ministerios:[{id,nombre:'Alabanza'}],profiles:[profile],ministerio_miembros:role==='doble'?teams.map(t=>({profile_id:'test',ministerio_id:t,es_lider:t===home})):!admin&&!pastoral?[{profile_id:'test',ministerio_id:home,es_lider:role==='lider'}]:[],solicitudes:[{id:'s',ministerio_id:id,solicitado_por:'autor-'+id,estado:'pendiente',tipo:'otro'}]}[table]||[]).filter(row=>Object.entries(filter).every(([k,v])=>!(k in row)||row[k]===v))
 const q=new Proxy({},{get(_,key){
 if(key==='then')return resolve=>resolve({data:rows()})
 if(['single','maybeSingle'].includes(key))return async()=>({data:rows()[0]||null})
 return (...args)=>{if(key==='eq')filter[args[0]]=args[1];return q}
 }})
 return q
 }}
 const jsx=(type,props)=>({type,props})
 const deps={jsx,jsxs:jsx,createClient:()=>db,createAdminClient:()=>db,redirect:path=>{throw Error(path)},nombreMinisterioConSede:()=>home,formatDistanceToNow:()=>'',notifyUser:async(_,to)=>notices.push(to),revalidatePath(){}}
 const [layout,hub,requests,settings,newNotice,entries,actions]=scripts.map(script=>{
 const exports={}
 script.runInNewContext({exports,require:()=>new Proxy(deps,{get:(o,k)=>o[k]??(/^(guardar|crear|actualizar|eliminar|cambiar)/.test(String(k))?()=>{}:String(k))}),console})
 return exports.default||exports
 })
 const args={params:Promise.resolve({id})}
 const allowed=admin||member||home===id
 if(allowed){
 await layout(args)
 const ui=JSON.stringify(await hub(args))
 assert.equal(ui.includes('/'+id+'/solicitudes"'),leader)
 assert.equal(ui.includes('Panel del líder'),leader)
 if(leader)assert.ok(JSON.stringify(await requests(args)).includes('AprobacionBotones'))
 else await assert.rejects(requests(args),/solicitudes/)
 assert.equal(ui.includes('/avisos/nuevo'),leader)
 assert.equal(ui.includes('Muro del equipo')||ui.includes('"equipo":"'+id+'"'),member)
 assert.equal(ui.includes('/programacion/equipo'),leader)
 if(!leader){
  await assert.rejects(newNotice(args),/avisos/)
  await assert.rejects(entries(args),/ministerios/)
 }
 if(leader)await settings(args)
 else await assert.rejects(settings(args),/ministerios/)
 }else { await assert.rejects(layout(args),/ministerios/); await assert.rejects(settings(args),/ministerios/) }
 const result=await actions.aprobarSolicitud(null,{get:()=> 's'})
 assert.equal(Boolean(result.success),leader)
 assert.deepEqual(notices,leader?['autor-'+id]:[])
 })
}
