import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cargarModulo} from './seguridad-real-loader.mjs'
test('Recordatorio muestra medianoche, mediodía y horas de tarde sin cambiar la hora almacenada',()=>{
 const {formatReminderHour}=cargarModulo('lib/biblia/reminder-hour.ts')
 assert.equal(formatReminderHour(0,'12'),'12:00 AM')
 assert.equal(formatReminderHour(12,'12'),'12:00 PM')
 assert.equal(formatReminderHour(19,'12'),'7:00 PM')
 assert.equal(formatReminderHour(19,'24'),'19:00')
})
test('Hoy y catálogo comparten origen de planes y estudio bíblico',()=>{
 const today=readFileSync('components/biblia/VidaHoyClient.tsx','utf8')
 const page=readFileSync('app/(app)/hoy/page.tsx','utf8')
 const catalog=readFileSync('app/(app)/hoy/planes/page.tsx','utf8')
 const reader=readFileSync('components/biblia/BibliaClient.tsx','utf8')
 assert.ok(today.includes('<PlanesLecturaSelector {...catalog}/>'))
 assert.ok(today.includes('<BibleEmbeddedStudy ownerId={userId}'))
 assert.ok(reader.includes('ownerId={userId}'))
 assert.ok(page.includes('loadReadingPlanCatalog(supabase,user.id)'))
 assert.ok(catalog.includes('loadReadingPlanCatalog(supabase,user.id)'))
 assert.ok(today.includes('fill-amber-300'))
 assert.ok(!today.includes('/estudios/profundo'))
})
