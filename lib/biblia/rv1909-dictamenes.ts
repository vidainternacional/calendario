import 'server-only'

import { createHash } from 'node:crypto'
import type { BiblicalTextualStudyBundle } from '@/lib/estudios/biblical-textual-study'
import greekData from './rv1909-dictamenes-griego.json'
import hebrewData from './rv1909-dictamenes-hebreo.json'

type Estado = 'directa' | 'expresion' | 'gramatica' | 'variante' | 'ambigua' | 'desfase'
type Grupo = [posiciones: number[], estado: Estado, indicesOriginales: number[], explicacion: string]
type Dictamen = { texto: string; base: string; grupos: Grupo[] }
const greekDecisions = greekData as unknown as Record<string, Dictamen>
const hebrewDecisions = hebrewData as unknown as Record<string, Dictamen>

export function dictamenRv1909(bundle: BiblicalTextualStudyBundle, translationId: string) {
  if (translationId !== 'spa_r09' || !bundle.reference) return undefined

  const { bookCode, chapter, verse } = bundle.reference
  const key = `${bookCode}.${chapter}.${verse}`
  const language = greekDecisions[key] ? 'greek' : 'hebrew'
  const entry = greekDecisions[key] ?? hebrewDecisions[key]
  if (!entry) return undefined

  const editions = bundle.editions.filter(edition => edition.language === language)
  if (editions.length !== 1) return undefined

  const base = editions[0].words.flatMap(word => word.morphemes.map(part =>
    [word.displayWordIndex, part.surfaceForm.normalize('NFC'), part.lexicalId, part.morphologyCode]
  ))
  const fingerprint = createHash('sha256').update(JSON.stringify(base)).digest('hex')
  if (fingerprint !== entry.base) return undefined

  return { texto: entry.texto, grupos: entry.grupos, language }
}
