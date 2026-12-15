-- Las publicaciones y preguntas existentes conservan sus políticas.
create table public.vida_video_interacciones (
 id uuid primary key default gen_random_uuid(),
 video_id uuid not null references public.vida_devocionales(id) on delete cascade,
 usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 texto text check (texto is null or length(btrim(texto)) between 1 and 1000),
 creado timestamptz not null default now()
);
create unique index vida_video_un_corazon on public.vida_video_interacciones(video_id,usuario) where texto is null;
create index vida_video_fecha on public.vida_video_interacciones(video_id,creado);
alter table public.vida_video_interacciones enable row level security;
revoke all on public.vida_video_interacciones from public,anon,authenticated;
grant select,insert(video_id,texto),delete on public.vida_video_interacciones to authenticated;
create policy lectura on public.vida_video_interacciones for select to authenticated
 using(exists(select from public.vida_devocionales v where v.id=video_id and v.publicado));
create policy participar on public.vida_video_interacciones for insert to authenticated
 with check(usuario=auth.uid() and exists(select from public.vida_devocionales v where v.id=video_id and v.publicado));
create policy retirar on public.vida_video_interacciones for delete to authenticated
 using(usuario=auth.uid() and exists(select from public.vida_devocionales v where v.id=video_id and v.publicado));

-- No almacenar el identificador del remitente en la conversación anónima.
create table public.vida_buzon_mensajes (
 id uuid primary key default gen_random_uuid(),
 pregunta_id uuid not null references public.preguntas_congregacion(id) on delete cascade,
 pastoral boolean not null,
 texto text not null check(length(btrim(texto)) between 1 and 2000),
 creado timestamptz not null default now()
);
create index vida_buzon_fecha on public.vida_buzon_mensajes(pregunta_id,creado);
alter table public.vida_buzon_mensajes enable row level security;
revoke all on public.vida_buzon_mensajes from public,anon,authenticated;
grant select,insert(pregunta_id,pastoral,texto) on public.vida_buzon_mensajes to authenticated;
create policy lectura on public.vida_buzon_mensajes for select to authenticated using(
 public.cuenta_activa() and exists(select from public.preguntas_congregacion p where p.id=pregunta_id));
create policy responder on public.vida_buzon_mensajes for insert to authenticated with check(
 public.cuenta_activa() and exists(select from public.preguntas_congregacion p where p.id=pregunta_id and p.estado='respondida' and (
 (not pastoral and (p.profile_id=auth.uid() or (p.es_anonima and public.es_propietario_pregunta_congregacion(p.id))))
 or (pastoral and exists(select from public.profiles a where a.id=auth.uid() and (a.rol in ('pastor','administrador') or a.es_pastor_general))))));
