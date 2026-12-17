import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { HandHeart, UsersRound } from 'lucide-react'
import SolicitarIngresoBoton from '@/components/ministerios/SolicitarIngresoBoton'
import { EmptyState } from '@/components/ui/EmptyState'
import {obtenerMisSedes} from '@/app/actions/sedes'
import { filtrarCatalogoMinisterios, sedesPorMinisterio } from '@/lib/sedes/catalogo-ministerios'
import BackButton from '@/components/navigation/BackButton'

export const metadata: Metadata = {
  title: 'Ministerios',
}

export default async function MinisteriosPage({ searchParams }: { searchParams: Promise<{ sede?: string }> }) {
  const { sede: filtroSede } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: ministeriosActivos } = await supabase
    .from('ministerios')
    .select('*')
    .eq('activo', true)
    .order('orden', { ascending: true })

  const { data: membresias } = await supabase
    .from('ministerio_miembros')
    .select('ministerio_id, es_lider')
    .eq('profile_id', user.id)

  const { data: accesibles } = await (supabase as unknown as SupabaseClient).rpc('vida_ministerios_accesibles')
  const ministeriosAccesibles = new Set<string>((accesibles || []).map((m: { id: string }) => m.id))

  const membresiaMap = new Map((membresias as any[])?.map(m => [m.ministerio_id, m]))

  const { data: solicitudes } = await (supabase as any)
    .from('ministerio_solicitudes_ingreso')
    .select('ministerio_id, estado')
    .eq('profile_id', user.id)
    .in('estado', ['pendiente', 'rechazada'])

  const solicitudMap = new Map(solicitudes?.map((s: any) => [s.ministerio_id, s.estado]))
  const { data: mapaSedes, error: errorVinculos } = await (supabase as unknown as SupabaseClient)
    .from('vida_ministerio_sedes').select('ministerio_id,sede_id')
  const { data: sedes, error: errorSedes } = await (supabase as unknown as SupabaseClient)
    .from('vida_sedes').select('id,nombre').eq('activa', true).order('central', { ascending: false })
  const sedesVisibles = (sedes || []) as { id: string; nombre: string }[]
  const sedePorMinisterio = sedesPorMinisterio(mapaSedes || [], sedesVisibles)
  const { seleccion } = await obtenerMisSedes(user.id)
  const congregacion: string[] = seleccion?.congregacion ?? []
  const vista = filtroSede === 'todas' || sedesVisibles.some(sede => sede.id === filtroSede)
    ? filtroSede!
    : 'mios'
  const esVistaPropia = vista === 'mios'
  const esVistaSede = !esVistaPropia && vista !== 'todas'
  const catalogo = (ministeriosActivos || []) as {
    id: string; nombre: string; emoji: string; descripcion: string | null;
    color_primario: string; avatar_url?: string | null
  }[]
  const allMinisterios = filtrarCatalogoMinisterios(catalogo, vista, congregacion, new Set(membresiaMap.keys()), sedePorMinisterio)
  const grupos = [
    { titulo: 'Mis ministerios', items: allMinisterios.filter(m => membresiaMap.has(m.id)) },
    { titulo: 'Ministerios disponibles', items: allMinisterios.filter(m => !membresiaMap.has(m.id)) },
  ]
  const filtros = [
    { id: 'mios', nombre: 'Mis ministerios', href: '/ministerios' },
    { id: 'todas', nombre: 'Todas', href: '/ministerios?sede=todas' },
    ...sedesVisibles.map(sede => ({ ...sede, href: `/ministerios?sede=${sede.id}` })),
  ]
  const sinAsignar = catalogo.filter(m => !sedePorMinisterio.has(m.id)).length
  const sinMembresias = !membresias || membresias.length === 0

  return (
    <main className="mx-auto min-h-screen max-w-3xl overflow-x-hidden bg-[#f4f5f9] px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)] sm:px-6">
      <div className="mb-5">
        <BackButton />
      </div>

      <header className="mb-6 min-w-0 sm:mb-8">
        <h1 className="break-words text-2xl font-bold text-[#171923] sm:text-3xl">Ministerios</h1>
        <p className="mt-1 max-w-2xl break-words text-sm text-gray-500 sm:text-base">
          Tu sede se muestra primero. Para servir en otra, elige la sede y solicita ingreso. El equipo revisará tu solicitud sin cambiar tu congregación.
        </p>
      </header>

      <nav aria-label="Filtrar ministerios por sede" className="mb-5 flex flex-wrap gap-2">
        {filtros.map(filtro => (
          <Link key={filtro.id} href={filtro.href} aria-current={vista === filtro.id ? 'page' : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-700 aria-current:border-rose-200 aria-current:bg-rose-50 aria-current:text-rose-800">
            {filtro.nombre}
          </Link>
        ))}
      </nav>
      {errorSedes || errorVinculos ? (
        <p role="status" className="mb-4 text-sm text-slate-600">No se pudo comprobar la asignación de sedes. Tus inscripciones no han cambiado.</p>
      ) : esVistaSede && sinAsignar > 0 ? (
        <Link className="mb-4 block text-sm font-semibold text-indigo-700" href="/ministerios?sede=todas">Ver también equipos pendientes de asignar a una sede →</Link>
      ) : null}
      {allMinisterios.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={esVistaPropia ? 'No hay inscripciones para esta congregación' : esVistaSede ? (errorSedes || errorVinculos ? 'No se pudieron consultar los equipos' : 'Sede sin equipos vinculados') : 'No hay ministerios disponibles'}
          description={esVistaPropia ? 'En Todas puedes explorar los equipos o solicitar ingreso sin cambiar tu congregación.' : esVistaSede ? 'Consulta Todas para ver el catálogo y los equipos que aún no tienen sede asignada.' : 'Cuando se habiliten ministerios activos aparecerán aquí.'}
          compact
          className="bg-white"
        />
      ) : (
        <>
          {sinMembresias && (
            <section className="mb-5 flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 p-4 text-indigo-950 shadow-sm sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <HandHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold">Encuentra dónde servir</h2>
                <p className="mt-1 text-sm leading-6 text-indigo-800/80">
                  Revisa los ministerios disponibles y toca <strong>Solicitar unirme</strong> en el que deseas integrarte. Recibirás una respuesta cuando revisen tu solicitud.
                </p>
              </div>
            </section>
          )}

          {grupos.map(grupo=>grupo.items.length>0&&<section className="mb-6" key={grupo.titulo}>
          <h2 className="mb-3 text-lg font-semibold tracking-tight text-slate-900">{grupo.titulo} · {grupo.items.length}</h2>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {grupo.items.map(min => {
              const mem = membresiaMap.get(min.id) as any
              const sedesEquipo = sedePorMinisterio.get(min.id) ?? []
              const esMiembro = !!mem
              const esLider = mem?.es_lider
              const puedeVer = esMiembro || ministeriosAccesibles.has(min.id)
              const estadoSolicitud = solicitudMap.get(min.id) as 'pendiente' | 'rechazada' | undefined

              const CardContent = (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1.5"
                    style={{ backgroundColor: min.color_primario || '#6366f1' }}
                  />

                  <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-100 text-2xl shadow-inner sm:h-14 sm:w-14"
                      style={{ backgroundColor: `${min.color_primario || '#6366f1'}12` }}
                    >
                      {min.avatar_url?<img src={min.avatar_url} alt="" className="h-full w-full rounded-2xl object-cover"/>:min.emoji}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 flex-col items-start gap-2 min-[380px]:flex-row min-[380px]:justify-between">
                        <h2 className="min-w-0 break-words text-lg font-bold leading-tight text-[#171923] sm:text-xl">
                          {min.nombre}
                        </h2>
                        {esLider && (
                          <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-600">
                            Líder
                          </span>
                        )}
                        {esMiembro && !esLider && (
                          <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                            Miembro
                          </span>
                        )}
                      </div>

                      {!esMiembro && puedeVer && <p className="mt-1 text-xs font-semibold text-indigo-700"><Link className="underline" href={`/ministerios/${min.id}`}>Consultar equipo</Link> · Sin inscripción</p>}
                      {sedesEquipo.length > 0 ? <p className="mt-1 text-xs font-semibold text-rose-700">{sedesEquipo.map(sede => sede.nombre).join(" · ")}</p> : !errorSedes && !errorVinculos && <p className="mt-1 text-xs text-slate-500">Sede por asignar</p>}
                      {min.descripcion ? (
                        <p className="mt-1.5 line-clamp-2 break-words text-sm leading-relaxed text-gray-500">
                          {min.descripcion}
                        </p>
                      ) : (
                        <p className="mt-1.5 break-words text-sm text-gray-400">Conoce y sirve junto a este ministerio.</p>
                      )}

                      {!esMiembro && (
                        <div className="mt-4 min-w-0">
                          <SolicitarIngresoBoton ministerioId={min.id} estadoActual={estadoSolicitud || 'ninguno'} />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )

              const baseClasses = 'group relative min-h-[132px] min-w-0 overflow-hidden rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(20,24,40,0.06)] transition-all sm:p-5'

              if (esMiembro) {
                return (
                  <Link
                    key={min.id}
                    href={`/ministerios/${min.id}`}
                    className={`${baseClasses} hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(20,24,40,0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
                  >
                    {CardContent}
                  </Link>
                )
              }

              return (
                <div key={min.id} className={baseClasses}>
                  {CardContent}
                </div>
              )
            })}
          </div></section>)}
        </>
      )}
    </main>
  )
}
