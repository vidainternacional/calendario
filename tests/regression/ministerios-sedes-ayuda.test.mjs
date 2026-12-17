import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const read=p=>readFileSync(p,'utf8')
test('ministerios preserva liderazgo contextual y portada sin redondeo',()=>{
 const hub=read('app/(app)/ministerios/[id]/page.tsx')
 assert.ok(hub.includes('visible:!esAlabanza&&esLiderMinisterio'))
 assert.ok(hub.includes("label:'Solicitudes',detail:'Peticiones del equipo',icon:ClipboardList,visible:esLiderMinisterio"))
 assert.ok(hub.includes('data-ministerio-portada'))
 assert.doesNotMatch(hub,/rounded-b-\[/)
 assert.ok(hub.indexOf('data-ministerio-portada')<hub.indexOf('Foto de perfil de'))
 assert.ok(hub.includes('nombreMinisterioConSede(min)'))
 assert.ok(read('app/(app)/ministerios/[id]/turnos/page.tsx').includes('if(!equipo.lider)redirect'))
 assert.ok(read('app/(app)/ministerios/[id]/solicitudes/page.tsx').includes('if (!puedeAprobar) redirect'))
})
test('el filtro visual de congregación no transfiere membresías',()=>{
 const exports={}
 vm.runInNewContext(ts.transpileModule(read('lib/sedes/nombre-ministerio.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports})
 const ministerio={nombre:'Danza',vida_ministerio_sedes:[{sede_id:'chalchuapa',vida_sedes:{nombre:'VIDA Chalchuapa'}}]}
 assert.equal(exports.nombreMinisterioConSede(ministerio),'Danza · VIDA Chalchuapa')
 assert.equal(exports.ministerioEnCongregacion(ministerio,['santa-ana']),false)
 assert.equal(exports.ministerioEnCongregacion(ministerio,['chalchuapa']),true)
 assert.equal(exports.ministerioEnCongregacion(ministerio,[]),true)
 assert.equal(exports.ministerioEnCongregacion({nombre:'Danza',vida_ministerio_sedes:[]},['santa-ana']),true)
 assert.ok(!read('app/(app)/ministerios/page.tsx').includes('Acceso pastoral autorizado'))
 const inicio=read('components/inicio/InicioClient.tsx')
 assert.ok(inicio.includes('equiposDeCongregacion.map'))
 assert.ok(inicio.includes('sedesSeleccionadas.visibles'))
})
test('Ayuda Solidaria guía a conversación o tarea real y no elimina pendientes al abrir el centro',()=>{
 const guide=read('components/solidaridad/SolidarityPendingGuide.tsx')
 assert.ok(guide.includes("rpc('ayuda_solidaria_no_leidos')"))
 assert.ok(guide.includes('onOpen(item.key)'))
 assert.ok(guide.includes('Tarea pendiente de revisión'))
 assert.ok(read('components/solidaridad/SolidarityHub.tsx').includes('openRequest='))
 assert.ok(read('components/solidaridad/SolidarityAdminBoard.tsx').includes('setSelectedKey(key)'))
 assert.ok(read('components/notificaciones/useAttentionBadgeCount.ts').includes("key==='pendingAyudaSolidaria'?rawCounts[key]"))
 assert.ok(read('components/notificaciones/usePendingIndicators.ts').includes("rpc('ayuda_solidaria_no_leidos')"))
 assert.ok(read('app/(app)/ayuda-solidaria/page.tsx').includes('mergePending'))
})

test('explorar distingue dos equipos del mismo nombre y permite solicitar aun con acceso de consulta',async()=>{
 const sedes=[{id:'sa',nombre:'Santa Ana'},{id:'ch',nombre:'Chalchuapa'}]
 const data={
  ministerios:sedes.map(s=>({id:'equipo-'+s.id,nombre:'Servidores',emoji:'👋',color_primario:'#000000'})),
  vida_sedes:sedes,
  vida_ministerio_sedes:sedes.map(s=>({ministerio_id:'equipo-'+s.id,sede_id:s.id,vida_sedes:s})),
  ministerio_miembros:[{ministerio_id:'equipo-sa',es_lider:true}],
  ministerio_solicitudes_ingreso:[]
 }
 const db={
  auth:{getUser:async()=>({data:{user:{id:'lector'}}})},
  rpc:async()=>({data:[{id:'equipo-ch'}]}),
  from:key=>({data:data[key],select(){return this},eq(){return this},order(){return this},in(){return this}})
 }
 const exports={}
 const jsx=(tag,props)=>({tag,props})
 const mocks={'react/jsx-runtime':{jsx,jsxs:jsx},'@/lib/supabase/server':{createClient:async()=>db},'@/app/actions/sedes':{obtenerMisSedes:async()=>({seleccion:{congregacion:['sa']}})},'@/components/ministerios/SolicitarIngresoBoton':{default:'solicitud'}}
 const helpers={}
 vm.runInNewContext(ts.transpileModule(read('lib/sedes/catalogo-ministerios.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:helpers})
 mocks['@/lib/sedes/catalogo-ministerios']=helpers
 const code=ts.transpileModule(read('app/(app)/ministerios/page.tsx'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 vm.runInNewContext(code,{exports,require:key=>mocks[key]??{}})
 const view=async sede=>JSON.stringify(await exports.default({searchParams:Promise.resolve({sede})}))
 const local=await view()
 assert.match(local,/ministerios\/equipo-sa/)
 assert.doesNotMatch(local,/equipo-ch/)
 const otra=await view('ch')
 assert.doesNotMatch(otra,/equipo-sa/)
 assert.match(otra,/"ministerioId":"equipo-ch"/)
 data.ministerio_solicitudes_ingreso.push({ministerio_id:'equipo-ch',estado:'pendiente'})
 const todas=await view('todas')
 assert.match(todas,/ministerios\/equipo-sa/)
 assert.match(todas,/"estadoActual":"pendiente"/)
 data.ministerios.push({id:'equipo-sin-sede',nombre:'Equipo sin asignar',emoji:'👋'})
 data.ministerio_miembros.push({ministerio_id:'equipo-sin-sede',es_lider:false})
 assert.match(await view(),/ministerios\/equipo-sin-sede/)
 assert.match(await view('todas'),/Sede por asignar/)
 assert.doesNotMatch(await view('sa'),/equipo-sin-sede/)
 data.vida_ministerio_sedes.push({ministerio_id:'equipo-sa',sede_id:'ch'})
 assert.match(await view('ch'),/ministerios\/equipo-sa/)
 assert.match(await view('ch'),/Santa Ana · Chalchuapa/)
 assert.match(await view('sa'),/ministerios\/equipo-sa/)
 data.vida_ministerio_sedes.length=0
 assert.match(await view('ch'),/Sede sin equipos vinculados/)
 assert.match(await view('todas'),/"ministerioId":"equipo-ch"/)
})
