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
const scripts=['layout','page','solicitudes/page','programacion/equipo/page','avisos/nuevo/page','solicitudes-ingreso/page','programacion/page','avisos/page'].map(x=>compile(pages+x+'.tsx')).concat(compile('app/actions/solicitudes.ts'),compile('app/actions/avisos.ts'),compile('app/actions/ministerio-notificar.ts'))
for(const nombre of ['Alabanza','Zoe','Fotografía','Multimedia','Servidores','Kids','L1fe','Life pro','Life Street','Danza','Corros','Equipo nuevo'])for(const home of teams)for(const role of ['servidor','lider','doble','pastor','general','administrador'])for(const id of teams){
 test([nombre,role,home,id].join(' / '),async()=>{
 const admin=role==='administrador', pastoral=['pastor','general'].includes(role)
 const member=role==='doble'||(home===id&&!admin&&!pastoral), leader=home===id&&(role==='lider'||role==='doble')
 const profile={rol:pastoral?'pastor':admin?role:'miembro',activo:true,estado_cuenta:'activo',es_pastor_general:role==='general'}
 let simularFallo=false
 const notices=[]
 const db={auth:{getUser:async()=>({data:{user:{id:'test'}}})},rpc:async(name,params)=>({data:name==='vida_equipo_actual'?(params.equipo===home&&params.liderazgo===true&&leader):pastoral?[{id:home}]:[]}),from(table){
 const filter={}
 let columnas=''
 const rows=()=>({ministerios:[{id,nombre}],profiles:[profile],ministerio_miembros:role==='doble'?teams.map(t=>({profile_id:'test',ministerio_id:t,es_lider:t===home})):!admin&&!pastoral?[{profile_id:'test',ministerio_id:home,es_lider:role==='lider'}]:[],solicitudes:[{id:'s',ministerio_id:id,solicitado_por:'autor-'+id,estado:'pendiente',tipo:'otro'}]}[table]||[]).filter(row=>Object.entries(filter).every(([k,v])=>!(k in row)||row[k]===v))
 const q=new Proxy({},{get(_,key){
 if(key==='then')return resolve=>resolve(columnas.includes('vida_ministerio_sedes')?{data:null,error:{code:'PGRST200'}}:{data:rows()})
 if(['single','maybeSingle'].includes(key))return async()=>table==='ministerios'&&(simularFallo||columnas.includes('vida_ministerio_sedes')||columnas.includes('fuente_titulo'))?{data:null,error:{code:'PGRST204'}}:{data:rows()[0]||null}
 return (...args)=>{if(key==='select')columnas=args[0]||'';if(key==='eq')filter[args[0]]=args[1];return q}
 }})
 return q
 }}
 const jsx=(type,props)=>({type,props})
 const deps={tieneListadosCompartidosMinisterio:async()=>false,jsx,jsxs:jsx,createClient:()=>db,createAdminClient:()=>db,redirect:path=>{throw Error(path)},nombreMinisterioConSede:()=>home,formatDistanceToNow:()=>'',notifyUser:async(_,to)=>notices.push(to),revalidatePath(){}}
 const [layout,hub,requests,settings,newNotice,entries,program,noticesPage,actions,publish,push]=scripts.map(script=>{
 const exports={}
 script.runInNewContext({exports,require:()=>new Proxy(deps,{get:(o,k)=>o[k]??(/^(guardar|crear|actualizar|eliminar|cambiar)/.test(String(k))?()=>{}:String(k))}),console})
 return exports.default||exports
 })
 const args={params:Promise.resolve({id})}
 if(!leader){
 await assert.rejects(program({...args,searchParams:Promise.resolve({})}),/ministerios/)
 const fd=new FormData();fd.set('titulo','Prueba');fd.set('cuerpo','Texto')
 assert.match((await publish.crearAviso(id,null,fd)).error,/líder/)
 assert.match((await push.notificarMinisterio(id,'Prueba','Texto')).error,/líder/)
 }
 const allowed=admin||member||home===id
 if(allowed){
 assert.doesNotMatch(JSON.stringify(await layout(args)),/Reintentar/)
 simularFallo=true
 for(const vista of [layout,hub])assert.match(JSON.stringify(await vista(args)),/Reintentar/)
 simularFallo=false
 assert.equal(JSON.stringify(await noticesPage(args)).includes('/avisos/nuevo'),leader)
 const ui=JSON.stringify(await hub(args))
 assert.equal(ui.includes('/'+id+'/solicitudes"'),leader)
 assert.equal(ui.includes('/biblioteca-alabanza'),leader)
 assert.equal(ui.includes('Acceso de consulta'),!member)
 assert.equal(ui.includes('Panel del líder'),leader)
 assert.equal(ui.includes('blur-2xl'),false)
 assert.equal(ui.includes('radial-gradient'),false)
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
