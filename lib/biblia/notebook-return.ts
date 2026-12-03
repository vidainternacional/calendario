const RETURN_KEY = 'vida-cuaderno-regreso-v1'
const BASE = 'https://vida.invalid'
export function safeNotebookReturn(value: unknown): string {
  if (typeof value !== 'string' || value.length > 10000 || !value.startsWith('/') || value.startsWith('//')) return '/estudios'
  try {
    const url = new URL(value, BASE)
    if (url.origin !== BASE || !['/biblia', '/estudios/profundo'].includes(url.pathname)) return '/estudios'
    return url.pathname + url.search
  } catch { return '/estudios' }
}
export function notebookHref(returnTo: string, noteId?: string) {
  const url = new URL('/biblia/notas', BASE)
  url.searchParams.set('returnTo', safeNotebookReturn(returnTo))
  if (noteId) url.searchParams.set('nota', noteId)
  return url.pathname + url.search
}
export function rememberNotebookVisit(destination: string): string {
  if (typeof window === 'undefined') return destination
  try {
    const url = new URL(destination, window.location.origin)
    url.searchParams.set('via', window.crypto.randomUUID())
    const target = url.pathname + url.search
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({ destination: target, source: window.location.pathname + window.location.search }))
    return target
  } catch { return destination }
}
export function returnThroughNotebookHistory(destination: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const ticket = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null')
    if (!ticket || ticket.destination !== destination || typeof ticket.source !== 'string' || window.history.length < 2) return false
    if (!['/biblia', '/estudios/profundo'].includes(new URL(ticket.source, BASE).pathname)) return false
    sessionStorage.removeItem(RETURN_KEY)
    return true
  } catch { return false }
}
