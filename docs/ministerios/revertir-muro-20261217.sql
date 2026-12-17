-- Desactivar la interfaz antes de revertir. Conservar las tablas y su contenido bajo RLS.
begin;
drop policy if exists vida_solo_lider_insert on public.publicaciones;
drop policy if exists vida_solo_lider_update on public.publicaciones;
drop policy if exists vida_solo_lider_select on public.solicitudes;
drop policy if exists vida_solo_lider_update on public.solicitudes;
drop policy if exists vida_solo_lider_select on public.ministerio_solicitudes_ingreso;
drop policy if exists vida_solo_lider_update on public.ministerio_solicitudes_ingreso;
revoke all on public.vida_muro,public.vida_muro_reacciones from authenticated;
revoke insert(ministerio_id,texto,padre) on public.vida_muro from authenticated;
revoke insert(mensaje_id) on public.vida_muro_reacciones from authenticated;
revoke execute on function public.vida_equipo_actual(uuid,boolean) from authenticated;
commit;
