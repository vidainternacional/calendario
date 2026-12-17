import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import PlanReaderFrame,{PlanReadingSettings} from '@/components/biblia/PlanReadingSettings'
import PlanesLecturaSelector from '@/components/biblia/PlanesLecturaSelector'
import {loadReadingPlanCatalog} from '@/lib/biblia/reading-plan-catalog'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Planes de lectura' }

export default async function PlanesLecturaPage({searchParams}:{searchParams:Promise<{plan?:string|string[]}>}) {
  const {plan}=await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    const candidate=typeof plan==='string'&&/^[a-z0-9-]{1,128}$/i.test(plan)?'/hoy/planes?plan='+encodeURIComponent(plan):'/hoy/planes'
    redirect('/login?next='+encodeURIComponent(candidate))
  }

  const {plans:summaries,initialPlanId,streak}=await loadReadingPlanCatalog(supabase,user.id)

  const requestedPlanId=typeof plan==='string'?summaries.find(item=>item.id===plan)?.id:undefined

  return (
    <PlanReaderFrame userId={user.id}>
      <Link href="/hoy" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-slate-600">
        <ArrowLeft className="h-4 w-4" />
        Hoy en VIDA
      </Link>

      <header className="mt-3 pb-4">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C0392B]">Crecer con propósito</p>
        <div className="flex items-center justify-between gap-3"><h1 className="mt-1 text-[28px] font-bold tracking-[-0.035em] text-[#171923]">Elige tu plan de lectura</h1><PlanReadingSettings userId={user.id}/></div>
        <p className="mt-1.5 max-w-xl text-sm leading-5 text-slate-500">
          Selecciona el tema que quieres trabajar. Cada plan tiene la duración que necesita según su objetivo.
        </p>
      </header>

      <PlanesLecturaSelector key={requestedPlanId??'catalogo'} plans={summaries} initialPlanId={initialPlanId} requestedPlanId={requestedPlanId} streak={streak} />
    </PlanReaderFrame>
  )
}
