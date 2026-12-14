-- Aplicada en ccvida mediante migración planes_lectura_version_biblica.
alter table public.planes_lectura add column if not exists version_biblica text not null default 'spa_r09';
