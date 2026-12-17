import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const jsx = (type, props) => ({ type, props })
function load(path, modules) {
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  Function('require', 'exports', outputText)(id => {
    if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx }
    if (Object.hasOwn(modules, id)) return modules[id]
    throw Error('Unexpected component dependency: ' + id)
  }, exports)
  return exports.default
}
function* walk(node) {
  if (Array.isArray(node)) { for (const child of node) yield* walk(child); return }
  if (!node || typeof node !== 'object') return
  yield node
  yield* walk(node.props.children)
}

test('el lector renderiza el devocional anterior sin colapsar y pasa citas inclusivas al acordeón real', async () => {
  const calls = []
  const approved = [
    { verse: 1, original_text: 'Fuera al inicio' }, { verse: 2, original_text: 'Primero' },
    { verse: 3, original_text: 'Segundo' }, { verse: 4, original_text: 'Fuera al final' },
  ]
  const tables = {
    planes_lectura: { id: 'plan-personal', titulo: 'Plan personal', duracion_dias: 3 },
    planes_lectura_dias: { titulo: 'Día de prueba', book_code: 'GEN', chapter: 1, verse_start: 2, verse_end: 3, referencia: 'Génesis 1:2-3', devocional: 'Párrafo anterior uno\\n\\nPárrafo anterior dos' },
    planes_lectura_dias_progreso: null,
  }
  const from = table => {
    const chain = {
      select: () => chain,
      eq: (...filter) => { calls.push([table, ...filter]); return chain },
      maybeSingle: async () => ({ data: tables[table] }),
      order: async () => ({ data: approved }),
    }
    return chain
  }
  const Accordion = Symbol('acordeón')
  const page = load('app/(app)/hoy/planes/[planId]/[dia]/page.tsx', {
    'next/link': { default: 'a' },
    'next/navigation': { notFound: () => assert.fail('not found'), redirect: () => assert.fail('redirected') },
    'lucide-react': {},
    '@/lib/supabase/server': { createClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: 'member' } } }) }, from }) },
    '@/components/biblia/PlanDiaCompletarButton': {},
    '@/components/biblia/PlanDiaLecturaAcordeon': { default: Accordion },
    '@/lib/biblia/reading-plan-book-pages': { bookReadingPages: () => null, hasSeriesBook: () => false },
    '@/lib/biblia/plan-study-depth': { guidedStudySections: () => [] },
    '@/lib/biblia/classic-plan-lessons': { classicLesson: () => null },
    '@/lib/biblia/theological-guide': { theologicalLesson: () => null },
    '@/lib/biblia/mystery-book-episodes': { mysteryBookEpisode: () => null },
    '@/components/biblia/PlanReadingSettings': { default: 'main' },
    '@/components/biblia/PlanReadAloud': {},
    '@/components/biblia/PlanBlocksReader': {},
    '@/lib/biblia/plan-content-blocks': { decodePlanBlocks: () => null },
    '@/lib/biblia/lesson-to-blocks': {},
    '@/components/biblia/PlanTheologicalTeaching': {},
  })
  const accordion = load('components/biblia/PlanDiaLecturaAcordeon.tsx', {
    react: { useState: initial => [initial, () => {}], useId: () => 'fixture', useEffect: () => {} },
    'lucide-react': {}, 'next/link': {},
    '@/lib/biblia/verse-compare': {}, '@/lib/biblia/plan-bible-source': {}, '@/lib/biblia/plan-reader-workspace': {},
  })
  const tree = [...walk(await page({ params: Promise.resolve({ planId: 'plan-personal', dia: '2' }) }))]
  const body = tree.find(node => node.props['data-plan-prose'] === true)
  assert.ok(body)
  assert.deepEqual([...walk(body)].filter(node => node.type === 'p').map(node => node.props.children), ['Párrafo anterior uno','Párrafo anterior dos'])
  assert.equal(tree.filter(node => node.type === 'details').length, 1)
  const props = tree.find(node => node.type === Accordion)?.props
  assert.deepEqual(props?.versos, [{ numero: 2, texto: 'Primero' }, { numero: 3, texto: 'Segundo' }])
  assert.deepEqual(calls.filter(([table]) => table === 'biblical_verse_texts').map(([, key, value]) => [key, value]), [
    ['source_id', 'b6fef01a-f304-4fd0-98aa-5fe070279946'], ['language', 'spanish'], ['enabled', true],
    ['review_status', 'approved'], ['book_code', 'GEN'], ['chapter', 1],
  ])
  const rendered = accordion(props)
  assert.equal(rendered.props['aria-label'], 'Lectura bíblica: Génesis 1:2–3')
  const expander = [...walk(rendered)].find(node => node.type === 'button' && Object.hasOwn(node.props, 'aria-expanded'))
  assert.equal(expander?.props['aria-expanded'], false)
})
