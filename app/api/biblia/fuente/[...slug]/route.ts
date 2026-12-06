import { originalBibleEdition } from '@/lib/biblia/verse-compare'
import { NextResponse } from 'next/server'
import { restoreRv1909Spacing, rv1909SpacingVerse } from '@/lib/biblia/rv1909-spacing'

const HELLO_API = 'https://bible.helloao.org/api'
const API_BIBLE = 'https://rest.api.bible/v1'
const RVR1960_BIBLE_ID = 'ff913c55498d2380-01'
const RESOLVER_CACHE_MS = 10 * 60 * 1000
const AUTHORIZED_CATALOG_CACHE_MS = 60_000

const bibleIdCache = new Map<string, { id: string | null; expiresAt: number }>()
const directAccessCache = new Map<string, { ok: boolean; expiresAt: number }>()
type EntradaCatalogo = { id: string }
let authorizedCatalog: { entries: EntradaCatalogo[]; expiresAt: number } | null = null
let pendingCatalog: Promise<EntradaCatalogo[]> | null = null

function textoVersion(item: any) {
  return [
    item?.id,
    item?.name,
    item?.nameLocal,
    item?.abbreviation,
    item?.abbreviationLocal,
    item?.shortName,
  ].filter(Boolean).join(' ')
}

function esNvi(item: any) {
  return /\bnvi\b|nueva\s+versi[oó]n\s+internacional/i.test(textoVersion(item))
}

function esRvr1960(item: any) {
  return String(item?.id || '') === RVR1960_BIBLE_ID
    || /\brvr?\s*(?:19)?60\b|\brv\s*(?:19)?60\b|reina[- ]?valera.*1960|reina\s+valera.*1960/i.test(textoVersion(item))
}

function esNtv(item: any) {
  return /\bntv\b|nueva\s+traducci[oó]n\s+viviente/i.test(textoVersion(item))
}

function esNbla(item: any) {
  return /\bnbla\b|nueva\s+biblia\s+de\s+las\s+am[eé]ricas/i.test(textoVersion(item))
}

function esLbla(item: any) {
  const texto = textoVersion(item)
  return !esNbla(item) && /\blbla\b|biblia\s+de\s+las\s+am[eé]ricas/i.test(texto)
}

function esRvc(item: any) {
  return /\brvc\b|reina[- ]?valera\s+contempor[aá]nea/i.test(textoVersion(item))
}

function esDhh(item: any) {
  return /\bdhh\b|dios\s+habla\s+hoy/i.test(textoVersion(item))
}

function esTla(item: any) {
  return /\btla\b|traducci[oó]n\s+en\s+lenguaje\s+actual/i.test(textoVersion(item))
}

function esPdt(item: any) {
  return /\bpdt\b|pala(?:bra|bla)\s+de\s+dios\s+para\s+(?:ti|todos)/i.test(textoVersion(item))
}

function esRv1909(item: any) {
  return /reina[- ]?valera.*1909|\brv(?:r)?\s*1909\b/i.test(textoVersion(item))
}

function esNbv(item: any) {
  return /\bnbv\b|nueva\s+biblia\s+viva/i.test(textoVersion(item))
}

function prioridadConocida(item: any) {
  if (esNvi(item)) return 0
  if (esRvr1960(item)) return 1
  if (esNtv(item)) return 2
  if (esNbla(item)) return 3
  if (esLbla(item)) return 4
  if (esRvc(item)) return 5
  if (esDhh(item)) return 6
  if (esTla(item)) return 7
  if (esPdt(item)) return 8
  if (esRv1909(item)) return 9
  if (esNbv(item)) return 10
  return 50
}

async function apiBible(path: string) {
  const key = process.env.API_BIBLE_KEY
  if (!key) throw new Error('API_BIBLE_KEY no configurada')
  return fetch(`${API_BIBLE}${path}`, {
    headers: { 'api-key': key, accept: 'application/json' },
    cache: 'no-store',
  })
}

async function biblesAutorizadas() {
  if (authorizedCatalog && authorizedCatalog.expiresAt > Date.now()) return authorizedCatalog.entries
  if (pendingCatalog) return pendingCatalog

  pendingCatalog = apiBible('/bibles?language=spa').then(async response => {
    if (!response.ok) throw new Error(`API.Bible ${response.status}`)
    const payload = await response.json()
    if (!Array.isArray(payload?.data)) throw new Error('Catálogo API.Bible inválido')
    const entries: EntradaCatalogo[] = payload.data.filter((entry: EntradaCatalogo) => typeof entry?.id === 'string' && entry.id)
    authorizedCatalog = { entries, expiresAt: Date.now() + AUTHORIZED_CATALOG_CACHE_MS }
    return entries
  }).finally(() => { pendingCatalog = null })
  return pendingCatalog
}

async function accesoDirectoBibleId(bibleId: string) {
  const cached = directAccessCache.get(bibleId)
  if (cached && cached.expiresAt > Date.now()) return cached.ok
  try {
    const response = await apiBible(`/bibles/${encodeURIComponent(bibleId)}/books?include-chapters=false`)
    const ok = response.ok
    if (ok || response.status === 403 || response.status === 404) {
      directAccessCache.set(bibleId, { ok, expiresAt: Date.now() + RESOLVER_CACHE_MS })
    }
    return ok
  } catch {
    return false
  }
}

function idVirtual(item: any) {
  if (esNvi(item)) return 'api-nvi'
  if (esRvr1960(item)) return 'api-rvr1960'
  return `api-${String(item.id)}`
}

async function medirCobertura(bibleId: string) {
  try {
    const response = await apiBible(`/bibles/${encodeURIComponent(bibleId)}/books?include-chapters=true`)
    if (!response.ok) return { books: 0, chapters: 0 }
    const payload = await response.json()
    const books = Array.isArray(payload?.data) ? payload.data : []
    const chapters = books.reduce((total: number, book: any) => {
      const lista = Array.isArray(book?.chapters) ? book.chapters : []
      return total + lista.filter((chapter: any) => /^\d+$/.test(String(chapter?.number || ''))).length
    }, 0)
    return { books: books.length, chapters }
  } catch {
    return { books: 0, chapters: 0 }
  }
}

async function mejorBibleId(items: any[], cacheKey: string) {
  const cached = bibleIdCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.id
  if (!items.length) return null
  if (items.length === 1) {
    const id = String(items[0].id)
    bibleIdCache.set(cacheKey, { id, expiresAt: Date.now() + RESOLVER_CACHE_MS })
    return id
  }

  const evaluadas = await Promise.all(items.map(async (item: any) => ({
    id: String(item.id),
    ...(await medirCobertura(String(item.id))),
  })))
  evaluadas.sort((a, b) => (b.books - a.books) || (b.chapters - a.chapters))
  const mejor = evaluadas[0]
  // Un fallo temporal del proveedor no decide el ID durante diez minutos.
  if (mejor.books > 0 && mejor.chapters > 0) {
    bibleIdCache.set(cacheKey, { id: mejor.id, expiresAt: Date.now() + RESOLVER_CACHE_MS })
  }
  return mejor.id
}

async function resolverBibleId(virtualId: string) {
  const bibles = await biblesAutorizadas()
  if (virtualId === 'api-nvi') return mejorBibleId(bibles.filter(esNvi), 'nvi')
  if (virtualId === 'api-rvr1960') {
    const encontrada = await mejorBibleId(bibles.filter(esRvr1960), 'rvr1960')
    if (encontrada) return encontrada
    return await accesoDirectoBibleId(RVR1960_BIBLE_ID) ? RVR1960_BIBLE_ID : null
  }
  if (virtualId.startsWith('api-')) {
    const candidate = virtualId.slice(4)
    return bibles.some((item: any) => String(item.id) === candidate) ? candidate : null
  }
  return null
}

function ordenarVersiones(a: any, b: any) {
  const delta = prioridadConocida(a) - prioridadConocida(b)
  if (delta) return delta
  return String(a?.nameLocal || a?.name || '').localeCompare(String(b?.nameLocal || b?.name || ''), 'es', { sensitivity: 'base' })
}

function normalizarTraduccionesApiBible(items: any[]) {
  const vistos = new Set<string>()
  return [...items].sort(ordenarVersiones).flatMap((item: any) => {
    const id = idVirtual(item)
    if (vistos.has(id)) return []
    vistos.add(id)
    return [{
      id,
      name: esPdt(item)
        ? 'Palabra de Dios para ti'
        : String(item.nameLocal || item.name || item.abbreviationLocal || item.abbreviation || 'Biblia'),
      language: String(item.language?.id || 'spa'),
      shortName: String(item.abbreviationLocal || item.abbreviation || '').replace(/^spa/i, '') || undefined,
    }]
  })
}

function claveTraduccion(item: any) {
  if (esNvi(item)) return 'familia:nvi'
  if (esRvr1960(item)) return 'familia:rvr1960'
  if (esNtv(item)) return 'familia:ntv'
  if (esNbla(item)) return 'familia:nbla'
  if (esLbla(item)) return 'familia:lbla'
  if (esRvc(item)) return 'familia:rvc'
  if (esDhh(item)) return 'familia:dhh'
  if (esTla(item)) return 'familia:tla'
  if (esPdt(item)) return 'familia:pdt'
  if (esRv1909(item)) return 'familia:rv1909'
  if (esNbv(item)) return 'familia:nbv'
  return `${String(item.shortName || '').toLowerCase()}|${String(item.name || '').toLowerCase()}`
}

function unirTexto(anterior: string, fragmento: string) {
  const limpio = fragmento.replace(/\s+/g, ' ').trim()
  if (!limpio) return anterior
  return `${anterior ? `${anterior} ` : ''}${limpio}`
    .replace(/\s+([,.;:!?…%)\]}])/g, '$1')
    .replace(/([¿¡([{])\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function extraerVersos(content: unknown, chapterId: string) {
  const porNumero = new Map<number, string>()

  const caminar = (node: any, numeroActual?: number) => {
    if (Array.isArray(node)) {
      let actual = numeroActual
      for (const item of node) {
        const verseId = item?.attrs?.verseId || item?.attrs?.verseOrgId
        if (verseId) {
          const ultimo = String(verseId).replace(`${chapterId}.`, '').match(/\d+/)?.[0]
          if (ultimo) actual = Number(ultimo)
        }
        caminar(item, actual)
      }
      return
    }
    if (!node || typeof node !== 'object') return

    let actual = numeroActual
    const verseId = node?.attrs?.verseId || node?.attrs?.verseOrgId
    if (verseId) {
      const ultimo = String(verseId).replace(`${chapterId}.`, '').match(/\d+/)?.[0]
      if (ultimo) actual = Number(ultimo)
    }

    if (actual && typeof node.text === 'string') {
      const siguiente = unirTexto(porNumero.get(actual) || '', node.text)
      if (siguiente) porNumero.set(actual, siguiente)
    }

    if (node.items) caminar(node.items, actual)
    if (node.content) caminar(node.content, actual)
  }

  caminar(content)

  return [...porNumero.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([number, text]) => ({ type: 'verse', number, content: [{ text }] }))
}

async function responderTraducciones() {
  const helloPromise = fetch(`${HELLO_API}/available_translations.json`, { cache: 'no-store' })
    .then(async (response) => response.ok ? response.json() : { translations: [] })
    .catch(() => ({ translations: [] }))

  const apiPromise = biblesAutorizadas().catch(() => [])
  const rvrDirectPromise = accesoDirectoBibleId(RVR1960_BIBLE_ID)
  const [hello, api, rvr1960Directa] = await Promise.all([helloPromise, apiPromise, rvrDirectPromise])

  const apiTranslations = normalizarTraduccionesApiBible(api)
  if (rvr1960Directa && !apiTranslations.some((item: any) => item.id === 'api-rvr1960')) {
    apiTranslations.push({
      id: 'api-rvr1960',
      name: 'Santa Biblia Reina-Valera 1960',
      language: 'spa',
      shortName: 'RVR1960',
    })
  }

  const helloTranslations = Array.isArray(hello?.translations)
    ? hello.translations.filter((item: any) => String(item?.language || '').toLowerCase() === 'spa')
    : []
  const vistos = new Set<string>()
  // Conserva la identidad de la edición RV1909 cotejada aunque el proveedor
  // licenciado publique otra edición con un nombre parecido.
  const rv1909 = helloTranslations.find((item: { id: string }) => item.id === 'spa_r09')
  const merged = [...(rv1909 ? [rv1909] : []), ...apiTranslations, ...helloTranslations]
    .filter((item: any) => {
      const key = claveTraduccion(item)
      if (vistos.has(key)) return false
      vistos.add(key)
      return true
    })
    .sort(ordenarVersiones)

  if (Array.isArray(hello?.translations)) {
    for (const item of hello.translations) {
      const edition = originalBibleEdition(item?.id)
      if (edition) merged.push({ ...item, name: edition.name, shortName: edition.shortName })
    }
  }

  if (!merged.length) return NextResponse.json({ error: 'Biblioteca no disponible' }, { status: 503 })
  return NextResponse.json({ translations: merged })
}

async function responderLibros(virtualId: string) {
  const bibleId = await resolverBibleId(virtualId)
  if (!bibleId) return NextResponse.json({ error: 'Versión no autorizada' }, { status: 404 })

  const response = await apiBible(`/bibles/${encodeURIComponent(bibleId)}/books?include-chapters=true`)
  if (!response.ok) return NextResponse.json({ error: 'No se pudieron cargar los libros' }, { status: response.status })
  const payload = await response.json()
  const books = (Array.isArray(payload?.data) ? payload.data : []).map((book: any) => {
    const source: Array<{ number?: string | number }> = Array.isArray(book.chapters) ? book.chapters : []
    const chapterNumbers = [...new Set(source
      .filter(chapter => /^\d+$/.test(String(chapter?.number ?? '')))
      .map(chapter => Number(chapter.number))
      .filter(number => number > 0 && Number.isSafeInteger(number)))].sort((a, b) => a - b)
    return {
      id: String(book.id),
      name: String(book.name || book.nameLong || book.abbreviation || book.id),
      numberOfChapters: chapterNumbers.length,
      chapterNumbers,
    }
  })
  const disponibles = books.filter((book: { numberOfChapters: number }) => book.numberOfChapters > 0)
  if (!disponibles.length) return NextResponse.json({ error: 'El proveedor no devolvió libros disponibles' }, { status: 502 })
  return NextResponse.json({ books: disponibles })
}

async function responderCapitulo(virtualId: string, bookId: string, chapter: string) {
  const bibleId = await resolverBibleId(virtualId)
  if (!bibleId) return NextResponse.json({ error: 'Versión no autorizada' }, { status: 404 })

  const chapterId = `${bookId}.${chapter}`
  const query = new URLSearchParams({
    'content-type': 'json',
    'include-notes': 'false',
    'include-titles': 'false',
    'include-chapter-numbers': 'false',
    'include-verse-numbers': 'false',
    'include-verse-spans': 'true',
    'fums-version': '3',
  })
  const response = await apiBible(`/bibles/${encodeURIComponent(bibleId)}/chapters/${encodeURIComponent(chapterId)}?${query}`)
  if (!response.ok) return NextResponse.json({ error: 'No se pudo cargar el capítulo' }, { status: response.status })
  const payload = await response.json()
  const data = payload?.data || {}

  const verses = extraerVersos(data.content, chapterId)
  if (!verses.length) return NextResponse.json({ error: 'El proveedor no devolvió versículos' }, { status: 502 })
  return NextResponse.json({
    chapter: { content: verses },
    meta: {
      source: 'api.bible',
      fumsToken: payload?.meta?.fumsToken || null,
      copyright: data.copyright || null,
    },
  })
}

async function proxyHello(slug: string[]) {
  const response = await fetch(`${HELLO_API}/${slug.map(encodeURIComponent).join('/')}`, { cache: 'no-store' })
  const body = await response.text()
  const correction = slug.length === 3 && slug[0] === 'spa_r09' && /^\d+\.json$/.test(slug[2])
    ? rv1909SpacingVerse(slug[1], Number(slug[2].slice(0, -5)))
    : undefined
  if (response.ok && correction) {
    const payload = JSON.parse(body)
    const verses = payload?.chapter?.content
    if (Array.isArray(verses)) {
      const verse = verses.find(item => item?.type === 'verse' && item.number === correction.verse)
      if (Array.isArray(verse?.content) && verse.content.length === 1 && typeof verse.content[0] === 'string') {
        const source = verse.content[0]
        const corrected = restoreRv1909Spacing(source, correction.words)
        if (source !== corrected) {
          verse.content[0] = corrected
          return NextResponse.json(payload, { status: response.status })
        }
      }
    }
  }
  return new Response(body, {
    status: response.status,
    headers: { 'content-type': response.headers.get('content-type') || 'application/json; charset=utf-8' },
  })
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  if (!slug?.length) return NextResponse.json({ error: 'Ruta inválida' }, { status: 404 })

  try {
    if (slug.length === 1 && slug[0] === 'available_translations.json') return await responderTraducciones()

    const virtualId = slug[0]
    if (virtualId.startsWith('api-')) {
      if (slug.length === 2 && slug[1] === 'books.json') return await responderLibros(virtualId)
      if (slug.length === 3 && slug[2].endsWith('.json')) {
        return await responderCapitulo(virtualId, slug[1], slug[2].replace(/\.json$/, ''))
      }
      return NextResponse.json({ error: 'Ruta API.Bible inválida' }, { status: 404 })
    }

    return await proxyHello(slug)
  } catch {
    return NextResponse.json({ error: 'El proveedor bíblico no está disponible' }, { status: 502 })
  }
}
