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
