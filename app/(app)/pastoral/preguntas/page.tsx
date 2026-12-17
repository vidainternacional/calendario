import Buzon from '@/components/Buzon'
import {bandeja} from '@/app/actions/vida-interacciones'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BackButton from '@/components/navigation/BackButton'

export const dynamic = 'force-dynamic'

export default async function PastoralPreguntasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('rol, activo, estado_cuenta, es_pastor_general')
    .eq('id', user.id)
    .single()

  const puedeAtender = profile?.activo === true
    && profile?.estado_cuenta === 'activo'
    && (profile?.rol === 'pastor' || profile?.rol === 'administrador' || profile?.es_pastor_general === true)
  if (!puedeAtender) redirect('/pastoral')

  const items=await bandeja(true)

  return (
    <main className="min-h-screen bg-[#f4f5f9] px-4 pb-32 pt-[calc(1rem+env(safe-area-inset-top))] sm:px-6 sm:pt-8">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6"><BackButton /></div>
        <header className="mb-6 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-indigo-500">Atención pastoral</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight text-[#171923] sm:text-3xl">Buzón de Congregación</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">Responde preguntas, dudas y motivos de oración desde el acceso de tu Perfil, sin abrir el Administrador general.</p>
        </header>

      <Buzon items={items} pastoral/>
      </div>
    </main>
  )
}
