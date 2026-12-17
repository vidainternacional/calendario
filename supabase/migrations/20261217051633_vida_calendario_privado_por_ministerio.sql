-- La ruta por sede ya crea su calendario. Completar solo si sigue ausente al confirmar la transacción.
create function vida_privado.completar_calendario_equipo() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.calendars(nombre,color,ministerio_id,tipo_cuenta,es_publico)
 select left(coalesce(nullif(trim(m.nombre),''),'Ministerio')||coalesce(' · '||s.nombre,''),100),
 case when m.color_primario ~ '^#[0-9A-Fa-f]{6}$' then m.color_primario else '#5b3df5' end,m.id,'interno',false
 from public.ministerios m
 left join public.vida_ministerio_sedes ms on ms.ministerio_id=m.id
 left join public.vida_sedes s on s.id=ms.sede_id
 where m.id=new.id and not exists (select 1 from public.calendars c where c.ministerio_id=m.id)
 on conflict (ministerio_id) where ministerio_id is not null do nothing;
 return null;
end;
$$;
revoke all on function vida_privado.completar_calendario_equipo() from public,anon,authenticated;
create constraint trigger vida_calendario_equipo_nuevo after insert on public.ministerios
deferrable initially deferred for each row execute function vida_privado.completar_calendario_equipo();

insert into public.calendars(nombre,color,ministerio_id,tipo_cuenta,es_publico)
select left(m.nombre||' · '||s.nombre,100),m.color_primario,m.id,'interno',false
from public.ministerios m join public.vida_ministerio_sedes ms on ms.ministerio_id=m.id
join public.vida_sedes s on s.id=ms.sede_id
where m.activo and s.nombre='VIDA Santa Ana' and m.nombre in ('Multimedia','Fotografía','Servidores')
and not exists(select 1 from public.calendars c where c.ministerio_id=m.id)
on conflict (ministerio_id) where ministerio_id is not null do nothing;