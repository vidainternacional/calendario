import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createClient } from '@supabase/supabase-js'
import ts from 'typescript'

const hookUrl = new URL('../../components/calendario/useCalendarEvents.ts', import.meta.url)
const clientUrl = new URL('../../components/calendario/CalendarioClient.tsx', import.meta.url)

test('Calendario carga eventos principales y compartidos con su relación directa al ministerio', async () => {
  const calendar = { id: 'visible', nombre: 'Calendario visible' }
  const event = {
    fecha_inicio: '2026-12-12T12:00:00Z',
    ministerio_id: 'ministerio',
    ministerios: { nombre: 'Alabanza' },
  }
  const requestedFilters = []
  const db = createClient('https://calendario.test', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async (request) => {
      const url = new URL(request)
      const table = url.pathname.split('/').at(-1)
      if (table === 'eventos') {
        const select = url.searchParams.get('select')
        if (!select.includes('ministerios!eventos_ministerio_id_fkey(nombre)')) {
          return Response.json({ code: 'PGRST201', message: 'Relación ambigua' }, { status: 300 })
        }
        const filter = url.searchParams.has('calendar_id') ? 'calendar_id' : 'id'
        requestedFilters.push(filter)
        return Response.json(filter === 'calendar_id'
          ? [{ ...event, id: 'directo', titulo: 'Evento principal', calendar_id: calendar.id }]
          : [{ ...event, id: 'compartido', titulo: 'Evento compartido', calendar_id: 'otro' }])
      }
      if (table === 'calendar_subscriptions') {
        return Response.json([{ calendar_id: calendar.id, visible: true, calendars: calendar }])
      }
      if (table === 'evento_calendarios') {
        return Response.json([{ evento_id: 'compartido', calendar_id: calendar.id }])
      }
      if (table === 'evento_asignaciones') {
        return Response.json([{ id: 'asignacion', evento_id: 'compartido', estado: 'confirmado' }])
      }
      assert.equal(table, 'calendar_reminders')
      return Response.json([{
        id: 'recordatorio', title: 'Recordatorio', remind_at: '2026-12-13T12:00:00Z',
        calendar_id: calendar.id, calendars: calendar,
      }])
    } },
  })

  const effects = []
  const state = []
  let finish
  const finished = new Promise(resolve => { finish = resolve })
  const react = {
    useCallback: callback => callback,
    useEffect: effect => effects.push(effect),
    useMemo: compute => compute(),
    useState(initial) {
      const index = state.push(initial) - 1
      return [initial, value => {
        state[index] = value
        if (index === 2 && value === false) finish()
      }]
    },
  }
  const source = ts.transpileModule(readFileSync(hookUrl, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const exports = {}
  new Function('exports', 'require', source)(exports, name => {
    if (name === 'react') return react
    assert.equal(name, '@/lib/supabase/client')
    return { createClient: () => db }
  })

  exports.useCalendarEvents({
    userId: 'usuario-de-prueba',
    rangeStart: new Date('2026-12-01T00:00:00Z'),
    rangeEnd: new Date('2027-01-01T00:00:00Z'),
  })
  const stop = effects.at(-1)()
  await finished
  stop()

  assert.deepEqual(requestedFilters, ['calendar_id', 'id'])
  assert.equal(state[3], '')
  assert.deepEqual(state[0].map(item => [item.id, item.calendar_id, item.ministerios?.nombre]), [
    ['directo', calendar.id, 'Alabanza'],
    ['compartido', calendar.id, 'Alabanza'],
    ['recordatorio', calendar.id, undefined],
  ])
  assert.equal(state[0][1].asignacion_id, 'asignacion')
  assert.equal(state[0][1].estadoAsignacion, 'confirmado')
})

test('El enlace directo a un evento reutiliza la selección del calendario', () => {
  const source = readFileSync(clientUrl, 'utf8')
  assert.match(source, /import\s*\{[^}]*\bCALENDAR_EVENT_SELECT\b[^}]*\}\s*from\s*['"]\.\/useCalendarEvents['"]/)
  assert.match(source, /\.from\('eventos'\)\s*\.select\(CALENDAR_EVENT_SELECT\)\s*\.eq\('id', initialEventId\)/)
})
