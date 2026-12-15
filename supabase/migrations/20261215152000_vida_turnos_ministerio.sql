-- Aislar el calendario de turnos de los eventos generales.
create table public.vida_turnos_ministerio (
 id uuid primary key default gen_random_uuid(),
 ministerio_id uuid not null references public.ministerios(id),
 titulo text not null check(length(btrim(titulo)) between 1 and 90),
 inicio timestamptz not null,
 asignaciones jsonb not null check(jsonb_typeof(asignaciones)='array' and jsonb_array_length(asignaciones) between 1 and 150 and pg_column_size(asignaciones)<32768),
 unique(ministerio_id,inicio)
);
alter table public.vida_turnos_ministerio enable row level security;
revoke all on public.vida_turnos_ministerio from public,anon,authenticated;
grant select,insert(ministerio_id,titulo,inicio,asignaciones),update(titulo,inicio,asignaciones) on public.vida_turnos_ministerio to authenticated;
create policy equipo on public.vida_turnos_ministerio for select to authenticated using (
 public.cuenta_activa() and exists(
 select from public.ministerio_miembros mm join public.ministerios m on mm.ministerio_id=m.id
 where mm.profile_id=auth.uid() and m.id=vida_turnos_ministerio.ministerio_id and m.activo and lower(trim(m.nombre))<>'alabanza'));
create policy liderazgo on public.vida_turnos_ministerio for all to authenticated using (
 public.cuenta_activa() and exists(
 select from public.ministerio_miembros mm join public.ministerios m on mm.ministerio_id=m.id
 where mm.profile_id=auth.uid() and m.id=vida_turnos_ministerio.ministerio_id and mm.es_lider and m.activo and lower(trim(m.nombre))<>'alabanza'))
 with check (
 public.cuenta_activa() and exists(
 select from public.ministerio_miembros mm join public.ministerios m on mm.ministerio_id=m.id
 where mm.profile_id=auth.uid() and m.id=vida_turnos_ministerio.ministerio_id and mm.es_lider and m.activo and lower(trim(m.nombre))<>'alabanza')
 and not exists(
 select from jsonb_array_elements(asignaciones) a
 where jsonb_typeof(a->'persona') is distinct from 'string' or jsonb_typeof(a->'funcion') is distinct from 'string' or jsonb_typeof(a)<>'object' or not (a ?& array['persona','funcion']) or a - 'persona' - 'funcion'<>'{}'::jsonb
 or not exists(select from public.ministerio_miembros mm where mm.ministerio_id=vida_turnos_ministerio.ministerio_id and mm.profile_id=(a->>'persona')::uuid)
 or not exists(select from public.ministerio_capacidades f where f.ministerio_id=vida_turnos_ministerio.ministerio_id and f.activo and f.id=(a->>'funcion')::uuid)));
