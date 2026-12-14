-- Aplicada en ccvida: planes_lectura_arte_y_libro_opcionales. Campos aditivos, nulos en planes existentes.
alter table public.planes_lectura
 add column if not exists portada_imagen text,
 add column if not exists ilustracion_imagen text,
 add column if not exists libro_pdf_path text;
alter table public.planes_lectura add constraint planes_lectura_portada_imagen_limite check (portada_imagen is null or (octet_length(portada_imagen)<=100000 and portada_imagen ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'));
alter table public.planes_lectura add constraint planes_lectura_ilustracion_imagen_limite check (ilustracion_imagen is null or (octet_length(ilustracion_imagen)<=100000 and ilustracion_imagen ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'));
alter table public.planes_lectura add constraint planes_lectura_libro_pdf_path_limite check (libro_pdf_path is null or (length(libro_pdf_path)<=300 and libro_pdf_path ~ '^[0-9a-f-]{36}/planes-libros/[a-z0-9-]+/[0-9a-f-]{36}\.pdf$'));
