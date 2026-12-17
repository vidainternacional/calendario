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
const tools={}
compile('lib/ministerios/herramientas.ts').runInNewContext({exports:tools})
const scripts=['layout','page','solicitudes/page','programacion/equipo/page','avisos/nuevo/page','solicitudes-ingreso/page','programacion/page','avisos/page'].map(x=>compile(pages+x+'.tsx')).concat(compile('app/actions/solicitudes.ts'),compile('app/actions/avisos.ts'),compile('app/actions/ministerio-notificar.ts'))
for(const nombre of ['Alabanza','Zoe','Fotografía','Multimedia','Servidores','Kids','L1fe','Life pro','Life Street','Danza','Corros','Equipo nuevo'])for(const home of teams)for(const role of ['servidor','lider','doble','pastor','general','administrador'])for(const id of teams){
 test([nombre,role,home,id].join(' / '),async()=>{
 const admin=role==='administrador', pastoral=['pastor','general'].includes(role)
 const member=role==='doble'||(home===id&&!admin&&!pastoral), leader=home===id&&(role==='lider'||role==='doble')
 const profile={rol:pastoral?'pastor':admin?role:'miembro',activo:true,estado_cuenta:'activo',es_pastor_general:role==='general'}
 let simularFallo=false
 const notices=[]
 const db={auth:{getUser:async()=>({data:{user:{id:'test'}}})},rpc:async(name,params)=>({data:name==='vida_equipo_actual'?(params.equipo===id&&(params.liderazgo?leader:member)):pastoral?[{id:home}]:[]}),from(table){
 const filter={}
 let columnas=''
 const rows=()=>({ministerios:[{id,nombre}],profiles:[profile],ministerio_miembros:role==='doble'?teams.map(t=>({profile_id:'test',ministerio_id:t,es_lider:t===home})):!admin&&!pastoral?[{profile_id:'test',ministerio_id:home,es_lider:role==='lider'}]:[],solicitudes:[{titulo:'autor-'+id,id:'s',ministerio_id:id,solicitado_por:'autor-'+id,estado:'pendiente',tipo:'otro'},{titulo:'Petición propia',id:'mia',ministerio_id:id,solicitado_por:'test',estado:'pendiente',tipo:'otro'}]}[table]||[]).filter(row=>Object.entries(filter).every(([k,v])=>!(k in row)||row[k]===v))
 const q=new Proxy({},{get(_,key){
 if(key==='then')return resolve=>resolve(columnas.includes('vida_ministerio_sedes')?{data:null,error:{code:'PGRST200'}}:{data:rows()})
 if(['single','maybeSingle'].includes(key))return async()=>table==='ministerios'&&(simularFallo||columnas.includes('vida_ministerio_sedes')||columnas.includes('fuente_titulo'))?{data:null,error:{code:'PGRST204'}}:{data:rows()[0]||null}
 return (...args)=>{if(key==='select')columnas=args[0]||'';if(key==='eq')filter[args[0]]=args[1];return q}
 }})
 return q
 }}
 const jsx=(type,props)=>({type,props})
 const deps={...tools,tieneListadosCompartidosMinisterio:async()=>false,jsx,jsxs:jsx,createClient:()=>db,createAdminClient:()=>db,redirect:path=>{throw Error(path)},nombreMinisterioConSede:()=>home,formatDistanceToNow:()=>'',notifyUser:async(_,to)=>notices.push(to),revalidatePath(){}}
 const [layout,hub,requests,settings,newNotice,entries,program,noticesPage,actions,publish,push]=scripts.map(script=>{
 const exports={}
 script.runInNewContext({exports,require:path=>path.endsWith("HistorialReemplazosButton")||path.endsWith("MuroMinisterio")?{default:path}:new Proxy(deps,{get:(o,k)=>o[k]??(/^(guardar|crear|actualizar|eliminar|cambiar)/.test(String(k))?()=>{}:String(k))}),console})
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
 assert.equal(ui.includes('/'+id+'/solicitudes"'),member)
 assert.equal(ui.includes('/biblioteca-alabanza'),leader&&['Alabanza','Danza','Corros'].includes(nombre))
 assert.equal(ui.includes('Acceso de consulta'),!member)
 assert.equal(ui.includes('Panel del líder'),leader)
 assert.equal(ui.includes('blur-2xl'),false)
 assert.equal(ui.includes('radial-gradient'),false)
 assert.ok(ui.includes('Próximos eventos')&&!ui.includes('Avisos recientes'))
 if(member){
  const inbox=JSON.stringify(await requests(args))
  assert.equal(inbox.includes('AprobacionBotones'),leader)
  assert.ok(inbox.includes('/solicitudes/nueva')&&inbox.includes('Petición propia'))
  assert.equal(inbox.includes('HistorialReemplazosButton'),leader)
  if(!leader)assert.ok(inbox.includes('Mis solicitudes al líder')&&!inbox.includes('autor-'+id))
 }
 else await assert.rejects(requests(args),/solicitudes/)
 assert.equal(ui.includes('/avisos/nuevo'),false)
 assert.equal(ui.includes('NotificarMinisterioForm'),false)
 assert.equal(ui.includes('MuroMinisterio'),member)
 assert.equal(ui.includes('/programacion/equipo'),leader)
 if(!leader){
  await assert.rejects(newNotice(args),/avisos/)
  await assert.rejects(entries(args),/ministerios/)
 }
 if(leader)await settings(args)
 else await assert.rejects(settings(args),/ministerios/)
 }else { await assert.rejects(layout(args),/ministerios/); await assert.rejects(settings(args),/ministerios/) }
 const solicitud=new FormData()
 solicitud.set('titulo','Recurso');solicitud.set('detalle','Solicitud local');solicitud.set('tipo','otro')
 if(member)await assert.rejects(actions.crearSolicitud(id,undefined,solicitud),e=>e.message==='/ministerios/'+id+'/solicitudes')
 else assert.ok((await actions.crearSolicitud(id,undefined,solicitud)).error)
 const result=await actions.aprobarSolicitud(null,{get:()=> 's'})
 assert.equal(Boolean(result.success),leader)
 assert.deepEqual(notices,leader?['autor-'+id]:[])
 })
}

test('la selección por equipo prevalece sobre el nombre y admite desactivar todas las herramientas',()=>{
 assert.ok(tools.herramientasDe({nombre:'Coros'}).has('biblioteca'))
 assert.ok(!tools.herramientasDe({nombre:'Life Street'}).has('biblioteca'))
 const form=new FormData()
 form.set('configurarHerramientas','1')
 form.append('herramientas','biblioteca')
 form.append('herramientas','desconocida')
 const seleccion=tools.herramientasDe({nombre:'Nuevo',herramientas:tools.leerHerramientas(form)})
 assert.deepEqual([...seleccion],['biblioteca'])
 assert.equal(tools.herramientasDe({nombre:'Danza',herramientas:[]}).size,0)
})
