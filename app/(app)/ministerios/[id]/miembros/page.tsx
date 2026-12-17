import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Shield } from 'lucide-react'
import UserAvatar from '@/components/comunidad/UserAvatar'

export default async function MiembrosPage(
  props: {
    params: Promise<{ id: string }>
  }
) {
  const params = await props.params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: membresiaActual } = await supabase
    .from('ministerio_miembros')
    .select('es_lider')
    .eq('profile_id', user.id)
    .eq('ministerio_id', params.id)
    .maybeSingle()

  if (!membresiaActual) {
    redirect('/ministerios')
  }

  const puedeVerContacto = Boolean((membresiaActual as any)?.es_lider)

  const { data: ministerio } = await supabase
    .from('ministerios')
    .select('nombre, color_primario')
    .eq('id', params.id)
    .single()

  if (!ministerio) redirect('/ministerios')
  const min = ministerio as any

  const { data: miembros } = await supabase
    .from('ministerio_miembros')
    .select(`
      id,
      profile_id,
      es_lider,
      created_at,
      profiles:profile_id (
        id,
        nombre_completo,
        avatar_url,
        telefono,
        rol
      )
    `)
    .eq('ministerio_id', params.id)
    .order('es_lider', { ascending: false })

  const db=supabase as any
  const [{data: asignadas},{data: responsabilidades}] = await Promise.all([
    db.from('ministerio_miembro_capacidades').select('profile_id, funcion:ministerio_capacidades!inner(nombre,activo,ministerio_id)').eq('ministerio_id',params.id).eq('funcion.ministerio_id',params.id).eq('funcion.activo',true),
    db.from('ministerio_responsabilidad_asignaciones').select('profile_id, funcion:ministerio_responsabilidades!inner(nombre,activo,ministerio_id)').eq('funcion.ministerio_id',params.id).eq('funcion.activo',true)
  ])
  const tareas=new Map<string,Set<string>>()
  for(const row of [...(asignadas||[]),...(responsabilidades||[])]){
    const f=Array.isArray(row.funcion)?row.funcion[0]:row.funcion
    if(!f?.nombre || f.ministerio_id!==params.id || !f.activo)continue
    if(!tareas.has(row.profile_id))tareas.set(row.profile_id,new Set())
    tareas.get(row.profile_id)?.add(f.nombre)
  }
  const miembrosList = (miembros as any[]) || []

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-[calc(env(safe-area-inset-top)+5.75rem)] sm:pt-28">
      <header className="mb-5 sm:mb-6">
        <h1 className="text-2xl font-bold text-[#171923]">Miembros</h1>
        <p className="mt-1 text-sm text-slate-500">
          {miembrosList.length} {miembrosList.length === 1 ? 'persona' : 'personas'} en {min.nombre}
        </p>
      </header>

      {miembrosList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center">
          <p className="text-sm text-slate-500">No hay miembros en este ministerio aún.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {miembrosList.map((m: any) => {
            const memberProfile = m.profiles as any
            const desde = new Date(m.created_at).toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })

            return (
              <article
                key={m.id}
                className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:items-center sm:gap-4 sm:px-5"
              >
                <UserAvatar
                  nombre={memberProfile?.nombre_completo}
                  avatarUrl={memberProfile?.avatar_url}
                  size="md"
                  className="shadow-sm"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <span className="max-w-full break-words text-sm font-bold text-[#171923]">
                      {memberProfile?.nombre_completo || 'Desconocido'}
                    </span>
                    {m.es_lider && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-600">
                        <Shield className="h-2.5 w-2.5" /> Líder
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-indigo-700">{Array.from(tareas.get(m.profile_id)??[]).join(" · ") || (m.es_lider?"Liderazgo":"Sin función registrada")}</p>
                  <div className="mt-1 flex flex-col gap-0.5 text-xs text-slate-400 sm:flex-row sm:flex-wrap sm:gap-x-2">
                    {puedeVerContacto && <span className="break-all">{memberProfile?.telefono || 'Sin teléfono'}</span>}
                    <span>Desde {desde}</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
