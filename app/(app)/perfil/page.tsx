import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from '@/components/auth/LogoutButton'
import Link from 'next/link'
import { User, Mail, Shield, Bell, Settings2, Users, BookHeart, HeartHandshake, MessageCircleQuestion, Star, GraduationCap } from 'lucide-react'
import PushToggle from '@/components/pwa/PushToggle'
import EditarPerfilForm from '@/components/perfil/EditarPerfilForm'
import MiCongregacionReview from '@/components/perfil/MiCongregacionReview'
import PerfilAmpliadoForm from '@/components/perfil/PerfilAmpliadoForm'
import AvatarUploader from '@/components/perfil/AvatarUploader'
import UbicacionVidaCard from '@/components/perfil/UbicacionVidaCard'
import PushTestButton from '@/components/pwa/PushTestButton'
import { EmptyState } from '@/components/ui/EmptyState'
import {obtenerMisSedes} from '@/app/actions/sedes'
import {nombreMinisterioConSede,ministerioEnCongregacion} from '@/lib/sedes/nombre-ministerio'
import { tieneAccesoPastoral } from '@/lib/pastoral/access'

export const metadata: Metadata = { title: 'Mi Perfil' }

export default async function PerfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: membresias },
    { data: details },
    { data: discipuladoAprobado },
    { data: puedeGestionarDiscipulado },
  ] = await Promise.all([
    (supabase as any).from('profiles').select('nombre_completo, avatar_url, rol, telefono, fecha_nacimiento, estado_cuenta, acceso_centro_pastoral, es_pastor_general').eq('id', user.id).single(),
    supabase.from('ministerio_miembros').select(`id,es_lider,ministerios (id,nombre,color_primario,vida_ministerio_sedes(sede_id,vida_sedes(nombre)))`).eq('profile_id', user.id),
    (supabase as any).from('member_profile_details').select('*').eq('profile_id', user.id).maybeSingle(),
    (supabase as any).rpc('discipulado_aprobado', { p_profile_id: user.id }),
    (supabase as any).rpc('puede_gestionar_discipulado'),
  ])

  const {seleccion}=await obtenerMisSedes(user.id)
  const equiposDeCongregacion=(membresias??[]).filter((m:any)=>ministerioEnCongregacion(m.ministerios,seleccion?.congregacion??[]))
  const roles = {
    servidor: { bg: 'bg-slate-500/10', text: 'text-gray-500', border: 'border-slate-500/20', label: 'Servidor' },
    lider: { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', label: 'Líder' },
    pastor: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', label: 'Pastor' },
    administrador: { bg: 'bg-rose-500/10', text: 'text-rose-500', border: 'border-rose-500/20', label: 'Admin' },
  }

  const rolActual = (profile as any)?.rol as keyof typeof roles
  const rolGlobal = roles[rolActual] || roles.servidor
  const tieneCentroPastoral = tieneAccesoPastoral(profile as any)
  const tienePanelAdministrativo = rolActual === 'administrador'
  const puedeGestionarAtencion = rolActual === 'pastor'
    || rolActual === 'administrador'
    || (profile as any)?.es_pastor_general === true
  const mostrarGestionDiscipulado = puedeGestionarDiscipulado === true
  const nombre = (profile as any)?.nombre_completo || 'Usuario'

  return (
    <main className="min-h-screen bg-[#f4f5f9] px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 max-w-xl mx-auto">
      <header className="mb-6 flex items-start justify-between gap-4 sm:mb-8">
        <div className="min-w-0"><h1 className="text-2xl font-bold text-[#171923]">Mi Perfil</h1><p className="mt-1 text-sm text-gray-500">Tu identidad dentro de la comunidad VIDA</p></div>
        <div className="shrink-0"><LogoutButton /></div>
      </header>

      <div className="space-y-5 sm:space-y-6">
        <section className="overflow-hidden rounded-[22px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex min-w-0 items-start gap-4">
            <AvatarUploader userId={user.id} nombre={nombre} avatarUrl={(profile as any)?.avatar_url ?? null} />
            <div className="min-w-0 flex-1 pt-1">
              <h2 className="break-words text-lg font-bold leading-tight text-[#171923] sm:text-xl">{nombre}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${rolGlobal.bg} ${rolGlobal.text} ${rolGlobal.border}`}><Shield className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{rolActual==='lider'&&seleccion?.congregacion.length&&!equiposDeCongregacion.some((m:any)=>m.es_lider)?'Liderazgo en otra sede':`Rol global: ${rolGlobal.label}`}</span></span>
                {discipuladoAprobado === true && <Link href="/discipulado/completado" aria-label="Abrir discipulado completado" className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 transition active:scale-[.98]"><Star className="h-3.5 w-3.5 fill-current" /> Discipulado completado</Link>}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-slate-400">Tu foto ayuda a que líderes y compañeros puedan reconocerte dentro de VIDA.</p>
            </div>
          </div>
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex min-w-0 items-start gap-3 text-[#171923]"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" /><span className="min-w-0 break-all text-sm">{user.email}</span></div>
            <div className="flex min-w-0 items-start gap-3 text-[#171923]"><User className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" /><span className="min-w-0 break-words text-sm">{(profile as any)?.telefono || 'Sin teléfono registrado'}</span></div>
          </div>
          <EditarPerfilForm congregacion={<MiCongregacionReview userId={user.id} compact />} nombre={nombre} telefono={(profile as any)?.telefono ?? null} fechaNacimiento={(profile as any)?.fecha_nacimiento ?? null} />
        </section>

        <PerfilAmpliadoForm userId={user.id} details={(details as any) ?? null} />

        <section className="rounded-[22px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 text-lg font-semibold text-[#171923]">Tus Ministerios</h3>
          {equiposDeCongregacion.length === 0 ? (
            <EmptyState icon={Users} title="No tienes ministerios en esta congregación" description="Tus asignaciones en otras sedes se conservan. Explora los equipos de esta congregación y solicita ingreso donde deseas servir." action={{ label: 'Explorar ministerios', href: '/ministerios?sede=todas' }} compact className="min-h-0 bg-slate-50 shadow-none" />
          ) : (
            <div className="space-y-1">{equiposDeCongregacion.map((m: any) => <div key={m.id} className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0"><div className="flex min-w-0 items-center gap-3"><div className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: m.ministerios.color_primario }} /><span className="min-w-0 break-words font-medium text-[#171923]">{nombreMinisterioConSede(m.ministerios)}</span></div><span className={`shrink-0 rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wider sm:text-xs ${m.es_lider ? 'border-amber-500/20 bg-amber-500/10 text-amber-500' : 'border-slate-200 bg-slate-100 text-gray-500'}`}>{m.es_lider ? 'Líder' : 'Servidor'}</span></div>)}</div>
          )}
        </section>

        <UbicacionVidaCard />

        <section id="notificaciones" className="scroll-mt-6 rounded-[22px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center gap-2"><Bell className="h-5 w-5 shrink-0 text-indigo-400" /><h3 className="text-lg font-semibold text-[#171923]">Notificaciones</h3></div><p className="mb-5 text-sm leading-relaxed text-gray-500">Activa las alertas push para recibir avisos, solicitudes e intercambios en tiempo real.</p><PushToggle /></section>

        {(tieneCentroPastoral || puedeGestionarAtencion || tienePanelAdministrativo || mostrarGestionDiscipulado) && <section className="space-y-3">
          {tieneCentroPastoral && <Link href="/pastoral" className="flex min-w-0 items-center justify-between gap-4 rounded-[20px] border border-indigo-200 bg-white px-4 py-4 text-[#171923] shadow-sm transition-all hover:border-indigo-300 active:scale-[.98] sm:px-5"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50"><BookHeart className="h-5 w-5 text-indigo-600" /></div><div className="min-w-0"><p className="break-words text-sm font-bold">Centro Pastoral</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">Versículos, bosquejos, biblioteca y materiales</p></div></div><span className="shrink-0 text-indigo-300">›</span></Link>}
          {mostrarGestionDiscipulado && <Link href="/discipulado/gestion" className="flex min-w-0 items-center justify-between gap-4 rounded-[20px] border border-violet-200 bg-white px-4 py-4 text-[#171923] shadow-sm transition-all hover:border-violet-300 active:scale-[.98] sm:px-5"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50"><GraduationCap className="h-5 w-5 text-violet-600" /></div><div className="min-w-0"><p className="break-words text-sm font-bold">Gestión de Discipulado</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">Cursos, progreso, evaluaciones y reconocimientos previos</p></div></div><span className="shrink-0 text-violet-300">›</span></Link>}
          {puedeGestionarAtencion && <Link href="/pastoral/preguntas" className="flex min-w-0 items-center justify-between gap-4 rounded-[20px] border border-slate-200 bg-white px-4 py-4 text-[#171923] shadow-sm transition-all hover:border-indigo-200 active:scale-[.98] sm:px-5"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50"><MessageCircleQuestion className="h-5 w-5 text-indigo-600" /></div><div className="min-w-0"><p className="break-words text-sm font-bold">Buzón de preguntas</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">Preguntas y motivos de oración pendientes</p></div></div><span className="shrink-0 text-slate-300">›</span></Link>}
          {puedeGestionarAtencion && <Link href="/pastoral/ayuda-solidaria" className="flex min-w-0 items-center justify-between gap-4 rounded-[20px] border border-slate-200 bg-white px-4 py-4 text-[#171923] shadow-sm transition-all hover:border-rose-200 active:scale-[.98] sm:px-5"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50"><HeartHandshake className="h-5 w-5 text-rose-600" /></div><div className="min-w-0"><p className="break-words text-sm font-bold">Ayuda Solidaria</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">Solicitudes y aportes que requieren seguimiento</p></div></div><span className="shrink-0 text-slate-300">›</span></Link>}
          {(tienePanelAdministrativo || (profile as { es_pastor_general?: boolean } | null)?.es_pastor_general === true) && <Link href="/sedes/administrar" className="inline-flex min-h-11 items-center text-sm font-semibold text-rose-800">Administrar sedes y responsables</Link>}
          {tienePanelAdministrativo && <PushTestButton />}
          {tienePanelAdministrativo && <Link href="/admin" className="flex min-w-0 items-center justify-between gap-4 rounded-[20px] bg-indigo-600 px-4 py-4 text-indigo-50 shadow-[0_6px_24px_rgba(79,70,229,0.30)] transition-all hover:bg-indigo-500 active:scale-[.98] sm:px-5"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500"><Settings2 className="h-5 w-5 text-indigo-50" /></div><div className="min-w-0"><p className="break-words text-sm font-bold">Panel de Administración</p><p className="mt-0.5 text-[11px] leading-relaxed text-indigo-200">Ministerios, usuarios y membresías</p></div></div><span className="shrink-0 text-indigo-200">›</span></Link>}
        </section>}
      </div>
    </main>
  )
}
