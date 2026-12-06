'use client'
import { cargarPalabrasDelVersiculo } from '@/app/actions/biblia-palabras'
import type { WordStudyResult } from './word-study-candidates'

type StudyRead = {
  explicit: boolean
  subscribers: Set<() => boolean>
}
const cache = new Map<string, {
  at: number
  read: StudyRead
  request: Promise<WordStudyResult>
}>()
let active = 0
const waiting: Array<{ read: StudyRead; resume: () => void }> = []

async function limited(reference: string, translationId: string, read: StudyRead) {
  if (active >= 2) {
    await new Promise<void>(resume => waiting.push({ read, resume }))
  } else {
    active++
  }
  try {
    if (!read.explicit && ![...read.subscribers].some(isVisible => isVisible())) {
      throw new Error('Lectura fuera de vista')
    }
    return await cargarPalabrasDelVersiculo(reference, translationId)
  } finally {
    const explicitIndex = waiting.findIndex(job => job.read.explicit)
    const [next] = waiting.splice(Math.max(explicitIndex, 0), 1)
    if (next) next.resume()
    else active--
  }
}

/** Precarga visible y consultas explícitas comparten caché y límite de concurrencia. */
export function loadStudyWords(reference: string, shouldRead?: () => boolean, translationId = 'spa_r09') {
  const key = `${translationId}:${reference}`
  const current = cache.get(key)
  if (current && Date.now() - current.at < 300000) {
    if (!shouldRead) current.read.explicit = true
    else current.read.subscribers.add(shouldRead)
    return current.request
  }
  if (cache.size >= 64) cache.delete(cache.keys().next().value!)
  const read: StudyRead = { explicit: !shouldRead, subscribers: new Set(shouldRead ? [shouldRead] : []) }
  const forget = () => {
    read.subscribers.clear()
    if (cache.get(key)?.read === read) cache.delete(key)
  }
  const request = limited(reference, translationId, read).then(result => {
    read.subscribers.clear()
    if (result.status === 'error') forget()
    return result
  }).catch(error => {
    forget()
    throw error
  })
  cache.set(key, { at: Date.now(), read, request })
  return request
}
