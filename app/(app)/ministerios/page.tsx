import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { HandHeart } from 'lucide-react'
import SolicitarIngresoBoton from '@/components/ministerios/SolicitarIngresoBoton'
import DirectorioMinisterios from '@/components/ministerios/DirectorioMinisterios'
import BackButton from '@/components/navigation/BackButton'

export const metadata: Metadata = {
  title: 'Ministerios',
}

export default async function MinisteriosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const db = supabase as unknown as SupabaseClient
  const [catalogo, equipos, acceso, ingresos, enlaces, congregaciones] = await Promise.all([
    db.from('ministerios').select('id,nombre,emoji,descripcion,color_primario,avatar_url').eq('activo',true).order('orden'),
    db.from('ministerio_miembros').select('ministerio_id,es_lider').eq('profile_id',user.id),
    db.rpc('vida_ministerios_accesibles'),
    db.from('ministerio_solicitudes_ingreso').select('ministerio_id,estado').eq('profile_id',user.id).in('estado',['pendiente','rechazada']),
    db.from('vida_ministerio_sedes').select('ministerio_id,sede_id,vida_sedes(nombre)'),
    db.from('vida_sedes').select('id,nombre').eq('activa',true).order('central',{ascending:false}),
  ])
  if (catalogo.error || equipos.error) return <main className="p-8"><BackButton/><p role="alert">No se pudieron cargar tus ministerios.</p><a href="/ministerios">Reintentar</a></main>
  const ministeriosActivos = catalogo.data
  const membresiaMap = new Map((equipos.data || []).map(m=>[m.ministerio_id,m]))
  const ministeriosAccesibles = new Set<string>((acceso.data || []).map((m:{id:string})=>m.id))
  const solicitudMap = new Map((ingresos.data || []).map(s=>[s.ministerio_id,s.estado]))
  const mapaSedes = enlaces.data as any[] | null
  const sedePorMinisterio = new Map<string, { sede_id: string; nombre: string }>((mapaSedes || []).map((r: { ministerio_id: string; sede_id: string; vida_sedes: { nombre: string } | { nombre: string }[] }) => [r.ministerio_id, { sede_id: r.sede_id, nombre: (Array.isArray(r.vida_sedes) ? r.vida_sedes[0]?.nombre : r.vida_sedes?.nombre) || 'Sede' }]))
  return (
    <main className="mx-auto min-h-screen max-w-3xl overflow-x-hidden bg-[#f4f5f9] px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)] sm:px-6">
      <div className="mb-5">
        <BackButton />
      </div>

      <header className="mb-6 min-w-0 sm:mb-8">
        <h1 className="break-words text-2xl font-bold text-[#171923] sm:text-3xl">Ministerios</h1>
        <p className="mt-1 max-w-2xl break-words text-sm text-gray-500 sm:text-base">
          Descubre e intégrate a los ministerios de la iglesia
        </p>
      </header>

      {(enlaces.error || congregaciones.error) && <p role="alert">No se pudieron cargar las sedes. <a href="/ministerios">Reintentar</a></p>}
      <DirectorioMinisterios sedes={congregaciones.data || []}
        guia={membresiaMap.size===0 ? <section className="mb-5 flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 p-4 text-indigo-950 shadow-sm sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <HandHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold">Encuentra dónde servir</h2>
                <p className="mt-1 text-sm leading-6 text-indigo-800/80">
                  Revisa los ministerios disponibles y toca <strong>Solicitar ingreso</strong> en el que deseas integrarte. Recibirás una respuesta cuando revisen tu solicitud.
                </p>
              </div>
            </section> : null}
        fichas={(ministeriosActivos || []).map((min: any) => {
              const mem = membresiaMap.get(min.id) as any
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
                      {min.avatar_url ? <img src={min.avatar_url} alt="" className="h-full w-full rounded-2xl object-cover" /> : min.emoji}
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

                      {!esMiembro && puedeVer && <p className="mt-1 text-xs font-semibold text-indigo-700">Acceso de consulta</p>}
                      {sedePorMinisterio.get(min.id) && <p className="mt-1 text-xs font-semibold text-rose-700">{sedePorMinisterio.get(min.id)?.nombre}</p>}
                      {min.descripcion ? (
                        <p className="mt-1.5 line-clamp-2 break-words text-sm leading-relaxed text-gray-500">
                          {min.descripcion}
                        </p>
                      ) : (
                        <p className="mt-1.5 break-words text-sm text-gray-400">Conoce y sirve junto a este ministerio.</p>
                      )}

                      {!puedeVer && !ingresos.error && !acceso.error && (
                        <div className="mt-4 min-w-0">
                          <SolicitarIngresoBoton ministerioId={min.id} estadoActual={estadoSolicitud || 'ninguno'} />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )

              const baseClasses = 'group relative min-h-[132px] min-w-0 overflow-hidden rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(20,24,40,0.06)] transition-all sm:p-5'

              const ficha = { id:min.id, mio:esMiembro, sede:sedePorMinisterio.get(min.id)?.sede_id }
              if (puedeVer) {
                return { ...ficha, contenido: (
                  <Link
                    prefetch={false}
                    key={min.id}
                    href={`/ministerios/${min.id}`}
                    className={`${baseClasses} hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(20,24,40,0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
                  >
                    {CardContent}
                  </Link>
                ) }
              }

              return { ...ficha, contenido: (
                <div key={min.id} className={baseClasses}>
                  {CardContent}
                </div>
              ) }
            })} />
    </main>
  )
}
