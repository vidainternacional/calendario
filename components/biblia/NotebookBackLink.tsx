'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { returnThroughNotebookHistory, safeNotebookReturn } from '@/lib/biblia/notebook-return'

export default function NotebookBackLink({ returnTo, className }: { returnTo?: string; className: string }) {
  const router = useRouter()
  const href = safeNotebookReturn(returnTo)
  const label = href.startsWith('/biblia') ? 'Volver a Biblia' : href.startsWith('/estudios/profundo') ? 'Volver a Estudio Profundo' : 'Volver a Estudios'
  return <Link href={href} aria-label={label} className={className} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (returnThroughNotebookHistory(window.location.pathname + window.location.search)) {
      event.preventDefault()
      router.back()
    }
  }}><ArrowLeft className="h-5 w-5" /></Link>
}
