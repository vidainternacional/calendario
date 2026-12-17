-- NULL conserva los accesos iniciales. Una lista vacía oculta todos los accesos opcionales.
-- La selección no concede permisos. Para revertir la interfaz se deja de leer esta columna.
alter table public.ministerios
  add column herramientas text[]
  constraint ministerios_herramientas_validas check (
    herramientas is null or (
      coalesce(array_ndims(herramientas), 1) = 1
      and cardinality(herramientas) <= 9
      and herramientas <@ array['avisos','miembros','solicitudes','eventos','feed','ingresos','programacion','ajustes','biblioteca']::text[]
    )
  );
notify pgrst, 'reload schema';
