import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Settings2, CalendarDays, ClipboardList, BookOpen, Megaphone, Send, UserPlus, Users } from 'lucide-react'
import SolicitarIngresoBoton from '@/components/ministerios/SolicitarIngresoBoton'
import MuroMinisterio from '@/components/ministerios/MuroMinisterio'
import NotificarMinisterioForm from '@/components/ministerios/NotificarMinisterioForm'
export const dynamic = 'force-dynamic'
const TITULO_FONT: Record<string, string> = {
  moderna: 'ui-sans-serif, system-ui, sans-serif',
  elegante: 'Georgia, Cambria, serif',
  fuerte: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
}
const CUERPO_FONT: Record<string, string> = {
  clasica: 'ui-sans-serif, system-ui, sans-serif',
  amable: 'Trebuchet MS, ui-sans-serif, sans-serif',
  compacta: 'Arial Narrow, ui-sans-serif, sans-serif',
}
export default async function MinisterioHub({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const db = supabase as any
  const [
    { data: min, error: errorMinisterio },
    { data: mem, error: errorMembresia },
    { data: pubs },
    { count: miembros },
    { data: eventosMin },
  ] = await Promise.all([
    db.from('ministerios').select('*').eq('id', id).maybeSingle(),
    db
      .from('ministerio_miembros')
      .select('es_lider')
      .eq('ministerio_id', id)
      .eq('profile_id', user.id)
      .maybeSingle(),
    db
      .from('publicaciones')
      .select('id, titulo, cuerpo, created_at, autor:profiles!publicaciones_autor_id_fkey(nombre_completo)')
      .eq('estado', 'aprobado')
      .eq('ministerio_id', id)
      .order('created_at', { ascending: false })
      .limit(5),
    db.from('ministerio_miembros').select('id', { count: 'exact', head: true }).eq('ministerio_id', id),
    db
      .from('eventos')
      .select('id, titulo, ubicacion, fecha_inicio')
      .eq('ministerio_id', id)
      .gte('fecha_inicio', new Date().toISOString())
      .order('fecha_inicio')
      .limit(5),
  ])
  if (errorMinisterio || errorMembresia)
    return (
      <main className="mx-auto max-w-lg px-5 py-12">
        <p role="alert">No se pudo cargar el ministerio. Intentá de nuevo.</p>
        <div className="mt-4 flex gap-5 font-semibold text-indigo-700">
          <a href={`/ministerios/${encodeURIComponent(id)}`}>Reintentar</a>
          <Link href="/ministerios?sede=mis">Mis ministerios</Link>
        </div>
      </main>
    )
  if (!min) notFound()
  const esLiderMinisterio = mem?.es_lider === true,
    esMiembro = Boolean(mem),
    fuenteTitulo = TITULO_FONT[min.fuente_titulo] || TITULO_FONT.moderna,
    fuenteCuerpo = CUERPO_FONT[min.fuente_cuerpo] || CUERPO_FONT.clasica,
    color = min.color_primario || '#5b3df5'
  const ingresosPendientes = esLiderMinisterio
    ? (
        await db
          .from('ministerio_solicitudes_ingreso')
          .select('id', { head: true, count: 'exact' })
          .eq('ministerio_id', id)
          .eq('estado', 'pendiente')
      ).count || 0
    : 0
  const ingreso = !esMiembro
    ? await db
        .from('ministerio_solicitudes_ingreso')
        .select('estado')
        .eq('profile_id', user.id)
        .eq('ministerio_id', id)
        .in('estado', ['pendiente', 'rechazada'])
        .order('created_at', { ascending: false })
        .limit(1)
    : null
  const relacionVisible = esLiderMinisterio
    ? 'Eres líder aquí'
    : esMiembro
      ? 'Eres parte del equipo'
      : 'Acceso de consulta'
  const accesos = [
    {
      href: `/ministerios/${id}/avisos`,
      label: 'Avisos',
      detail: 'Noticias y recordatorios',
      icon: Megaphone,
      visible: true,
      badge: 0,
    },
    {
      href: `/ministerios/${id}/miembros`,
      label: 'Miembros',
      detail: `${miembros ?? 0} ${miembros === 1 ? 'servidor' : 'servidores'}`,
      icon: Users,
      visible: esMiembro,
      badge: 0,
    },
    {
      href: `/ministerios/${id}/solicitudes`,
      label: 'Solicitudes',
      detail: 'Peticiones del equipo',
      icon: ClipboardList,
      visible: esLiderMinisterio,
      badge: 0,
    },
    {
      href: `/ministerios/${id}/solicitudes-ingreso`,
      label: 'Ingresos',
      detail: ingresosPendientes
        ? `${ingresosPendientes} ${ingresosPendientes === 1 ? 'pendiente' : 'pendientes'}`
        : 'Sin pendientes',
      icon: UserPlus,
      visible: esLiderMinisterio,
      badge: ingresosPendientes,
    },
  ].filter((item) => item.visible)
  return (
    <main className="min-h-screen bg-[#f5f5f7] pb-28" style={{ fontFamily: fuenteCuerpo }}>
      <section data-ministerio-portada className="w-full" style={{ backgroundColor: color }}>
        {min.portada_url ? (
          <img
            src={min.portada_url}
            alt={'Portada de ' + min.nombre}
            className="block max-h-[50dvh] w-full object-contain"
          />
        ) : (
          <div className="h-44 sm:h-56" />
        )}
      </section>
      <header className="relative z-10 mx-auto flow-root max-w-2xl px-4 pb-4 pt-3">
        <div
          className="float-left mr-3 grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-[4px] border-[#f5f5f7] bg-white text-4xl shadow-sm sm:h-20 sm:w-20"
          style={{ color }}
        >
          {min.avatar_url ? (
            <img
              src={min.avatar_url}
              alt={'Foto de perfil de ' + min.nombre}
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{min.emoji}</span>
          )}
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Ministerio</p>
        <h1
          className="mt-1 break-words text-[29px] font-bold leading-tight tracking-[-0.035em] text-slate-950 sm:text-4xl"
          style={{ fontFamily: fuenteTitulo }}
        >
          {min.nombre}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {miembros ?? 0} {miembros === 1 ? 'servidor' : 'servidores'}
          {relacionVisible ? ` · ${relacionVisible}` : ''}
        </p>
        {min.descripcion && (
          <p className="clear-both pt-3 max-w-xl whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
            {min.descripcion}
          </p>
        )}
        {!esMiembro && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4">
            <p className="min-w-0 flex-1 text-sm text-slate-600">
              Para ver a los miembros y participar en el muro, solicitá unirte al equipo.
            </p>
            {!ingreso?.error && (
              <SolicitarIngresoBoton ministerioId={id} estadoActual={ingreso?.data?.[0]?.estado ?? 'ninguno'} />
            )}
          </div>
        )}
      </header>
      <div className="relative z-10 mx-auto max-w-2xl space-y-4 px-4">
        <nav aria-label="Herramientas del ministerio" className="flex items-start justify-evenly gap-1">
          {accesos.map((item) => {
            const Icon = item.icon
            const tone =
              item.label === 'Miembros'
                ? 'bg-teal-100 text-teal-800'
                : item.label === 'Avisos'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-indigo-100 text-indigo-800'
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.detail}
                className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center text-xs font-semibold text-slate-800"
              >
                <span className={'relative grid size-12 place-items-center rounded-2xl ' + tone}>
                  <Icon size={22} aria-hidden="true" />
                  {item.badge > 0 && (
                    <span className="absolute -right-2 -top-1 rounded-full bg-rose-700 px-1.5 text-xs font-bold text-[#fff]">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            )
          })}
        </nav>
        {esLiderMinisterio && (
          <section>
            <h2 className="mb-2 text-center text-xs font-semibold text-slate-500">Panel del líder</h2>
            <nav aria-label="Panel del líder" className="flex items-start justify-evenly gap-1">
              {(
                [
                  ['programacion', 'Programar', CalendarDays, 'Programación de ' + min.nombre],
                  ['programacion/equipo', 'Ajustes', Settings2, 'Ajustes del equipo y funciones'],
                  ['biblioteca-alabanza', 'Biblioteca', BookOpen, 'Biblioteca de canciones'],
                  ['avisos/nuevo', 'Nuevo aviso', Send, 'Publicar un aviso'],
                ] as const
              ).map(([ruta, label, Icon, detail]) => (
                <Link
                  key={ruta}
                  href={`/ministerios/${id}/${ruta}`}
                  title={detail}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center text-xs font-semibold text-slate-800"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-white text-indigo-700 shadow-sm">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-3">
              <NotificarMinisterioForm ministerioId={id} color={color} />
            </div>
          </section>
        )}
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center justify-between border-y border-slate-200 text-sm font-semibold text-slate-700">
            Eventos y avisos recientes <span aria-hidden="true">⌄</span>
          </summary>
          <div className="space-y-4 py-4">
            <section>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Próximos eventos
                </h2>
                <CalendarDays className="h-4 w-4 text-slate-300" />
              </div>
              {!eventosMin || eventosMin.length === 0 ? (
                <div className="rounded-[25px] bg-white px-5 py-8 text-center text-sm text-slate-400 ring-1 ring-black/[0.045]">
                  Sin eventos próximos.
                </div>
              ) : (
                <div className="overflow-hidden rounded-[25px] bg-white ring-1 ring-black/[0.045]">
                  {(eventosMin ?? []).map((evento: any, index: number) => {
                    const fecha = new Date(evento.fecha_inicio)
                    return (
                      <div
                        key={evento.id}
                        className={`flex min-w-0 items-center gap-3 px-4 py-3.5 ${index < eventosMin.length - 1 ? 'border-b border-slate-100' : ''}`}
                      >
                        <div className="w-11 shrink-0 text-center">
                          <p className="text-[10px] font-extrabold uppercase tracking-wide" style={{ color }}>
                            {fecha.toLocaleDateString('es', { month: 'short' })}
                          </p>
                          <p className="mt-0.5 text-[22px] font-extrabold leading-none text-[#171923]">
                            {fecha.getDate()}
                          </p>
                        </div>
                        <div className="min-w-0 flex-1 border-l border-slate-100 pl-3">
                          <p className="truncate text-sm font-bold text-[#171923]">{evento.titulo}</p>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {fecha.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit', hour12: true })}
                            {evento.ubicacion ? ` · ${evento.ubicacion}` : ''}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
            <section>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Avisos recientes
                </h2>
                <Megaphone className="h-4 w-4 text-slate-300" />
              </div>
              {!pubs || pubs.length === 0 ? (
                <div className="rounded-[25px] bg-white px-5 py-8 text-center text-sm text-slate-400 ring-1 ring-black/[0.045]">
                  Aún no hay avisos.
                </div>
              ) : (
                <div className="overflow-hidden rounded-[25px] bg-white ring-1 ring-black/[0.045]">
                  {(pubs ?? []).map((pub: any, index: number) => (
                    <article
                      key={pub.id}
                      className={`px-4 py-4 ${index < pubs.length - 1 ? 'border-b border-slate-100' : ''}`}
                    >
                      <p className="break-words text-sm font-bold leading-snug text-[#171923]">{pub.titulo}</p>
                      {pub.cuerpo && (
                        <p className="mt-1.5 line-clamp-3 break-words text-[13px] leading-5 text-slate-500">
                          {pub.cuerpo}
                        </p>
                      )}
                      <p className="mt-2.5 break-words text-[11px] text-slate-400">
                        {pub.autor?.nombre_completo || 'Usuario'} ·{' '}
                        {new Date(pub.created_at).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </details>
        {esMiembro && (
          <MuroMinisterio key={id + user.id} equipo={id} usuario={user.id} lider={esLiderMinisterio} />
        )}
      </div>
    </main>
  )
}
