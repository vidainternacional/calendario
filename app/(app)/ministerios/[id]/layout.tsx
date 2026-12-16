import Link from 'next/link'
import { ListMusic, Music2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect, notFound } from 'next/navigation'
import { tieneListadosCompartidosMinisterio } from '@/app/actions/repertorio-compartido'
import BackButton from '@/components/navigation/BackButton'
import MinisterioDashboardSwitcher from '@/components/ministerios/MinisterioDashboardSwitcher'
import PersonalizarMinisterioButton from '@/components/ministerios/PersonalizarMinisterioButton'
import MinisterioSolicitudesEnhancer from '@/components/ministerios/MinisterioSolicitudesEnhancer'
import RegistrarMinisterioReciente from '@/components/ministerios/RegistrarMinisterioReciente'
import MinisterioBienvenida from '@/components/ministerios/MinisterioBienvenida'
import styles from './MinisterioLayout.module.css'

import {obtenerMisSedes} from '@/app/actions/sedes'
import { nombreMinisterioConSede,ministerioEnCongregacion } from '@/lib/sedes/nombre-ministerio'

export const dynamic = 'force-dynamic'

export default async function MinisterioLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [minReq, membresiaReq, profileReq] = await Promise.all([
    supabase
      .from('ministerios')
      .select('id, nombre, descripcion, emoji, color_primario, color_secundario, portada_url, avatar_url, fuente_titulo, fuente_cuerpo, vida_ministerio_sedes(sede_id,vida_sedes(nombre))')
      .eq('id', id)
      .single(),
    supabase
      .from('ministerio_miembros')
      .select('es_lider')
      .eq('ministerio_id', id)
      .eq('profile_id', user.id)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('rol')
      .eq('id', user.id)
      .single(),
  ])

  const ministerio = minReq.data as {
    id: string
    nombre: string
    descripcion: string | null
    emoji: string | null
    color_primario: string | null
    color_secundario: string | null
    portada_url: string | null
    avatar_url: string | null
    fuente_titulo: string | null
    fuente_cuerpo: string | null
  } | null
  if (!ministerio) notFound()

  const profile = profileReq.data as any
  const esAdministrador = profile?.rol === 'administrador'
  const esLider = Boolean((membresiaReq.data as any)?.es_lider)
  const esAlabanza = String(ministerio.nombre || '').trim().toLowerCase() === 'alabanza'

  const { data: accesibles } = await (supabase as unknown as SupabaseClient).rpc('vida_ministerios_accesibles')
  const idsAccesibles = new Set<string>((accesibles || []).map((m: { id: string }) => m.id))
  // La responsabilidad pastoral es por sede; visitar una sede no concede este acceso.
  if (!membresiaReq.data && !esAdministrador && !idsAccesibles.has(id)) redirect('/ministerios')

  const [membresiasReq, tieneListadoCompartido] = await Promise.all([
    supabase
      .from('ministerio_miembros')
      .select('ministerio_id')
      .eq('profile_id', user.id),
    esAlabanza ? Promise.resolve(false) : tieneListadosCompartidosMinisterio(id),
  ])

  const ids = Array.from(new Set([...idsAccesibles, ...(membresiasReq.data || []).map((item: { ministerio_id: string }) => item.ministerio_id)]))
  let ministeriosAccesibles: Array<{
    id: string
    nombre: string
    emoji: string | null
    color: string | null
    avatarUrl?: string | null
  }> = []

  if (ids.length > 0) {
    const { data } = await supabase
      .from('ministerios')
      .select('id, nombre, emoji, color_primario, avatar_url, vida_ministerio_sedes(sede_id,vida_sedes(nombre))')
      .in('id', ids)
      .eq('activo', true)
      .order('orden', { ascending: true })

    const {seleccion}=await obtenerMisSedes(user.id)
    ministeriosAccesibles = (data || []).filter((item:any)=>item.id===id||ministerioEnCongregacion(item,seleccion?.congregacion??[])).map((item: any) => ({
      id: item.id,
      nombre: nombreMinisterioConSede(item),
      emoji: item.emoji,
      color: item.color_primario,
      avatarUrl: item.avatar_url,
    }))
  }

  return (
    <div className={`${styles.shell} relative min-h-screen bg-[#f4f5f9]`}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 mx-auto max-w-2xl px-4"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      >
        <div className="pointer-events-auto flex min-w-0 items-center gap-2">
          <div className="rounded-full bg-white/95 shadow-lg ring-1 ring-black/5 backdrop-blur-md">
            <BackButton />
          </div>
          <MinisterioDashboardSwitcher
            actualId={id}
            actual={{
              id: ministerio.id,
              nombre: nombreMinisterioConSede(ministerio),
              emoji: ministerio.emoji,
              color: ministerio.color_primario,
              avatarUrl: ministerio.avatar_url,
            }}
            ministerios={ministeriosAccesibles}
          />
          {tieneListadoCompartido && (
            <Link href={`/ministerios/${id}/listado-compartido`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/95 text-violet-600 shadow-lg ring-1 ring-black/5 backdrop-blur-md" aria-label="Abrir listado compartido" title="Listado compartido">
              <ListMusic className="h-[18px] w-[18px]" />
            </Link>
          )}
          {esAlabanza && (
            <Link href={`/ministerios/${id}/setlist`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/95 text-violet-600 shadow-lg ring-1 ring-black/5 backdrop-blur-md" aria-label="Abrir setlist" title="Setlist">
              <Music2 className="h-[18px] w-[18px]" />
            </Link>
          )}
          {esLider && <PersonalizarMinisterioButton ministerio={ministerio} />}
        </div>
      </div>

      {membresiaReq.data && <RegistrarMinisterioReciente usuarioId={user.id} ministerioId={id} />}
      <MinisterioBienvenida ministerioId={id} ministerioNombre={ministerio.nombre} />
      <MinisterioSolicitudesEnhancer ministerioId={id} puedeGestionar={esLider} />
      <div className={styles.content}>{children}</div>
    </div>
  )
}
