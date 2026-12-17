create function public.vida_equipo_actual(equipo uuid, liderazgo boolean default false)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.ministerio_miembros m join public.profiles p on p.id=m.profile_id
 join public.ministerios e on e.id=m.ministerio_id
 where m.profile_id=auth.uid() and m.ministerio_id=equipo and p.activo and p.estado_cuenta='activo'
 and e.activo and (not liderazgo or m.es_lider))
$$;
revoke all on function public.vida_equipo_actual(uuid,boolean) from public,anon;
grant execute on function public.vida_equipo_actual(uuid,boolean) to authenticated;
create table public.vida_muro(
 id uuid primary key default gen_random_uuid(),
 ministerio_id uuid not null references public.ministerios(id) on delete cascade,
 autor_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 texto text not null check(char_length(btrim(texto)) between 1 and 2500),
 creado timestamptz not null default now(),
 padre uuid,
 raiz boolean generated always as (padre is null) stored,
 requiere_raiz boolean not null default true check(requiere_raiz),
 unique(ministerio_id,id,raiz),
 foreign key(ministerio_id,padre,requiere_raiz) references public.vida_muro(ministerio_id,id,raiz) on delete cascade
);
create index vida_muro_equipo_fecha on public.vida_muro(ministerio_id,padre,creado desc);
create table public.vida_muro_reacciones(
 mensaje_id uuid not null references public.vida_muro(id) on delete cascade,
 autor_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 primary key(mensaje_id,autor_id)
);
alter table public.vida_muro enable row level security;
alter table public.vida_muro_reacciones enable row level security;
revoke all on public.vida_muro,public.vida_muro_reacciones from public,anon,authenticated;
grant select,delete on public.vida_muro,public.vida_muro_reacciones to authenticated;
grant insert(ministerio_id,texto,padre) on public.vida_muro to authenticated;
grant insert(mensaje_id) on public.vida_muro_reacciones to authenticated;
create policy muro_lectura on public.vida_muro for select to authenticated using(public.vida_equipo_actual(ministerio_id));
create policy muro_escribir on public.vida_muro for insert to authenticated with check(autor_id=auth.uid() and public.vida_equipo_actual(ministerio_id));
create policy muro_retirar on public.vida_muro for delete to authenticated using(public.vida_equipo_actual(ministerio_id) and (autor_id=auth.uid() or public.vida_equipo_actual(ministerio_id,true)));
create policy reaccion_ver on public.vida_muro_reacciones for select to authenticated using(exists(select 1 from public.vida_muro m where m.id=mensaje_id));
create policy reaccion_crear on public.vida_muro_reacciones for insert to authenticated with check(autor_id=auth.uid() and exists(select 1 from public.vida_muro m where m.id=mensaje_id));
create policy reaccion_quitar on public.vida_muro_reacciones for delete to authenticated using(autor_id=auth.uid() and exists(select 1 from public.vida_muro m where m.id=mensaje_id));
create policy vida_solo_lider_insert on public.publicaciones as restrictive for insert to authenticated with check (ministerio_id is null or (public.vida_equipo_actual(ministerio_id,true) and autor_id=auth.uid() and (vida_audiencia is null or (vida_audiencia->'ministerios'=jsonb_build_array(ministerio_id) and vida_audiencia->>'todos'='false' and vida_audiencia->>'lideres'='false' and vida_audiencia->'roles'='[]'::jsonb and vida_audiencia->'personas'='[]'::jsonb))));
create policy vida_solo_lider_update on public.publicaciones as restrictive for update to authenticated using (ministerio_id is null or public.vida_equipo_actual(ministerio_id,true));
create policy vida_solo_lider_select on public.solicitudes as restrictive for select to authenticated using (solicitado_por=auth.uid() or ministerio_id is null or public.vida_equipo_actual(ministerio_id,true));
create policy vida_solo_lider_update on public.solicitudes as restrictive for update to authenticated using (ministerio_id is null or public.vida_equipo_actual(ministerio_id,true));
create policy vida_solo_lider_select on public.ministerio_solicitudes_ingreso as restrictive for select to authenticated using (profile_id=auth.uid() or ministerio_id is null or public.vida_equipo_actual(ministerio_id,true));
create policy vida_solo_lider_update on public.ministerio_solicitudes_ingreso as restrictive for update to authenticated using (ministerio_id is null or public.vida_equipo_actual(ministerio_id,true));
