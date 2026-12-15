import Buzon from '@/components/Buzon'
import {bandeja} from '@/app/actions/vida-interacciones'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BackButton from '@/components/navigation/BackButton'

type AdminProfile = {
  rol: string | null
  activo: boolean | null
  estado_cuenta: string | null
}

export default async function AdminPreguntasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profileRaw } = await supabase
    .from('profiles')
    .select('rol, activo, estado_cuenta')
    .eq('id', user.id)
    .single()
  const profile = profileRaw as AdminProfile | null
  const allowed = profile?.activo === true
    && profile?.estado_cuenta === 'activo'
    && profile?.rol === 'administrador'
  if (!allowed) redirect('/inicio')

  const items=await bandeja(true)

  return (
    <main className="min-h-screen bg-[#f4f5f9] px-4 pb-32 pt-[calc(4.75rem+env(safe-area-inset-top))] sm:pt-12">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-7"><BackButton /></div>
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold leading-tight text-[#171923] sm:text-3xl">Buzón de Congregación</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">Gestiona las preguntas, dudas y motivos de oración de los miembros.</p>
        </header>

      <Buzon items={items} pastoral/>
      </div>
    </main>
  )
}
