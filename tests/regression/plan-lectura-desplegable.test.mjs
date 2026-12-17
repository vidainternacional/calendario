import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const pagina = fs.readFileSync('app/(app)/hoy/planes/[planId]/[dia]/page.tsx', 'utf8')
const acordeon = fs.readFileSync('components/biblia/PlanDiaLecturaAcordeon.tsx', 'utf8')

test('lectura usa la biblioteca bíblica RV1909 aprobada y los rangos editoriales guardados', () => {
  assert.match(pagina, /from\('biblical_verse_texts'\)/)
  assert.match(pagina, /b6fef01a-f304-4fd0-98aa-5fe070279946/)
  assert.match(pagina, /\.eq\('book_code', bookCode\)/)
  assert.match(pagina, /\.eq\('chapter', chapter\)/)
  assert.match(pagina, /verseStart == null \|\| Number\(row\.verse\) >= verseStart/)
  assert.match(pagina, /verseEnd == null \|\| Number\(row\.verse\) <= verseEnd/)
  assert.match(pagina, /versos=\{versosDelDia\}/)
  assert.match(acordeon, /fetch\(bibleChapterUrl\(version,bookCode,chapter\)/)
  assert.match(acordeon, /const citaCompleta =/)
  assert.match(acordeon, /verseStart \?\? visibleVerses\[0\]\?\.numero/)
  assert.match(acordeon, /verseEnd \?\? visibleVerses\[visibleVerses\.length - 1\]\?\.numero/)
  assert.match(acordeon, /if\(version==='spa_r09'&&versosIniciales\.length\)\{setVersos\(versosIniciales\)/)
  assert.match(acordeon, /max-h-52 overflow-y-auto overscroll-contain/)
  assert.match(acordeon, /text-base leading-7 text-slate-800/)
  assert.match(acordeon, /className="mt-3"/)
  assert.doesNotMatch(acordeon, /rounded-2xl border border-slate-200 bg-slate-50\/80 p-4/)
  assert.doesNotMatch(acordeon, /border-t border-slate-200 pt-2/)
  assert.match(acordeon, /aria-expanded=\{lecturaCompleta\}/)
  assert.match(acordeon, /Ver lectura completa/)
  assert.match(acordeon, /Reducir lectura/)
  assert.doesNotMatch(acordeon, /bg-gradient-to-b|line-clamp-2|text-\[13px\]/)
  assert.match(acordeon, /setVersos\(selected\)/)
  assert.match(acordeon, /visibleVerses\.map/)
  assert.match(acordeon, /<section aria-label=/)
})

test('devocional muestra completo el texto guardado, sin acordeón inicial', () => {
  assert.match(pagina, /String\(reading\.devocional \?\? ''\)/)
  assert.match(pagina, /hasSeriesBook\(planId\)\?'Comprende la enseñanza':'Devocional'/)
  assert.match(pagina, /paragraphs\.map/)
  assert.doesNotMatch(pagina, /<details[^>]*\bopen\b/)
  assert.equal((pagina.match(/<details className="group"/g) ?? []).length, 1)
})

test('se conservan pregunta, Biblia, IA, marcar completado y navegación', () => {
  assert.match(pagina, /preguntas\.map/)
  assert.match(pagina, /href=\{bibleHref\}/)
  assert.match(pagina, /href=\{studyHref\}/)
  assert.match(pagina, /PlanDiaCompletarButton/)
  assert.match(pagina, /const previousDay =/)
  assert.match(pagina, /const nextDay =/)
})
