-- GuauWay · Fase 1: esquema base, PostGIS, RLS, Storage y Realtime
-- Ejecutar en el proyecto "guauway" de Supabase.

-- PostGIS en el schema extensions (recomendación de Supabase)
create extension if not exists postgis with schema extensions;
create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Funciones internas (no expuestas al Data API)
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public, anon, authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre)
  values (
    new.id,
    coalesce(
      nullif(btrim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Usuario GuauWay'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 100),
  telefono text,
  direccion text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mascotas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120),
  especie text not null check (especie in ('perro', 'gato', 'otro')),
  raza text,
  color text,
  edad text,
  sexo text check (sexo in ('macho', 'hembra', 'desconocido')),
  descripcion text not null check (char_length(btrim(descripcion)) between 1 and 2000),
  estado text not null check (estado in ('perdida', 'encontrada')),
  urgente boolean not null default false,
  foto_url text,
  ubicacion_texto text not null check (char_length(btrim(ubicacion_texto)) between 1 and 250),
  ubicacion extensions.geography(Point, 4326) not null,
  fecha_reporte timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reportes (
  id uuid primary key default gen_random_uuid(),
  mascota_id uuid not null references public.mascotas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('avistamiento', 'pista', 'contacto', 'cierre')),
  descripcion text not null check (char_length(btrim(descripcion)) between 1 and 2000),
  estado text not null default 'activo' check (estado in ('activo', 'resuelto', 'descartado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mascota_id uuid references public.mascotas(id) on delete set null,
  reporte_id uuid references public.reportes(id) on delete set null,
  titulo text not null,
  mensaje text not null,
  tipo text not null default 'sistema' check (tipo in ('sistema', 'avistamiento', 'mensaje', 'cierre')),
  leida boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.refugios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 150),
  descripcion text,
  direccion text not null,
  telefono text,
  email text,
  sitio_web text,
  servicios text[] not null default '{}'::text[],
  foto_url text,
  verificado boolean not null default false,
  ubicacion extensions.geography(Point, 4326) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------------
create index if not exists mascotas_ubicacion_gist_idx on public.mascotas using gist (ubicacion);
create index if not exists mascotas_user_id_idx on public.mascotas (user_id);
create index if not exists mascotas_estado_especie_fecha_idx on public.mascotas (estado, especie, fecha_reporte desc);
create index if not exists mascotas_urgente_idx on public.mascotas (fecha_reporte desc) where urgente;
create index if not exists reportes_mascota_id_idx on public.reportes (mascota_id);
create index if not exists reportes_user_id_idx on public.reportes (user_id);
create index if not exists notificaciones_user_idx on public.notificaciones (user_id, leida, created_at desc);
create index if not exists notificaciones_mascota_id_idx on public.notificaciones (mascota_id);
create index if not exists notificaciones_reporte_id_idx on public.notificaciones (reporte_id);
create index if not exists refugios_ubicacion_gist_idx on public.refugios using gist (ubicacion);

-- Triggers de updated_at
drop trigger if exists set_updated_at_profiles on public.profiles;
create trigger set_updated_at_profiles before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists set_updated_at_mascotas on public.mascotas;
create trigger set_updated_at_mascotas before update on public.mascotas
  for each row execute function private.set_updated_at();

drop trigger if exists set_updated_at_reportes on public.reportes;
create trigger set_updated_at_reportes before update on public.reportes
  for each row execute function private.set_updated_at();

drop trigger if exists set_updated_at_refugios on public.refugios;
create trigger set_updated_at_refugios before update on public.refugios
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.mascotas enable row level security;
alter table public.reportes enable row level security;
alter table public.notificaciones enable row level security;
alter table public.refugios enable row level security;

-- profiles: cada usuario solo ve y edita su propio perfil
drop policy if exists "Perfil propio: lectura" on public.profiles;
create policy "Perfil propio: lectura" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Perfil propio: creacion" on public.profiles;
create policy "Perfil propio: creacion" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Perfil propio: actualizacion" on public.profiles;
create policy "Perfil propio: actualizacion" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Perfil propio: eliminacion" on public.profiles;
create policy "Perfil propio: eliminacion" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = id);

-- mascotas: reportes publicos en lectura; escritura solo del autor
drop policy if exists "Mascotas: lectura publica" on public.mascotas;
create policy "Mascotas: lectura publica" on public.mascotas
  for select to anon, authenticated
  using (true);

drop policy if exists "Mascotas: crear reporte propio" on public.mascotas;
create policy "Mascotas: crear reporte propio" on public.mascotas
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Mascotas: actualizar reporte propio" on public.mascotas;
create policy "Mascotas: actualizar reporte propio" on public.mascotas
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Mascotas: eliminar reporte propio" on public.mascotas;
create policy "Mascotas: eliminar reporte propio" on public.mascotas
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- reportes: visibles para su autor y para el dueno de la mascota
drop policy if exists "Reportes: lectura autor o dueno" on public.reportes;
create policy "Reportes: lectura autor o dueno" on public.reportes
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.mascotas as m
      where m.id = mascota_id and m.user_id = (select auth.uid())
    )
  );

drop policy if exists "Reportes: crear propio" on public.reportes;
create policy "Reportes: crear propio" on public.reportes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Reportes: actualizar propio" on public.reportes;
create policy "Reportes: actualizar propio" on public.reportes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Reportes: eliminar propio" on public.reportes;
create policy "Reportes: eliminar propio" on public.reportes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- notificaciones: estrictamente privadas del destinatario
drop policy if exists "Notificaciones: lectura propia" on public.notificaciones;
create policy "Notificaciones: lectura propia" on public.notificaciones
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Notificaciones: crear propia" on public.notificaciones;
create policy "Notificaciones: crear propia" on public.notificaciones
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Notificaciones: actualizar propia" on public.notificaciones;
create policy "Notificaciones: actualizar propia" on public.notificaciones
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Notificaciones: eliminar propia" on public.notificaciones;
create policy "Notificaciones: eliminar propia" on public.notificaciones
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- refugios: directorio publico de solo lectura (curado)
drop policy if exists "Refugios: lectura publica" on public.refugios;
create policy "Refugios: lectura publica" on public.refugios
  for select to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- RPC de busqueda geoespacial (SECURITY INVOKER: respeta RLS)
-- ---------------------------------------------------------------------------
create or replace function public.buscar_mascotas_cercanas(
  lat double precision,
  lng double precision,
  radio_m double precision default 5000,
  tipo text default null,
  especie text default null,
  limite integer default 50
)
returns table (
  id uuid,
  nombre text,
  especie text,
  raza text,
  color text,
  edad text,
  sexo text,
  descripcion text,
  estado text,
  urgente boolean,
  foto_url text,
  ubicacion_texto text,
  latitud double precision,
  longitud double precision,
  distancia_m double precision,
  fecha_reporte timestamptz,
  user_id uuid
)
language sql
stable
security invoker
set search_path = ''
as $$
  with centro as (
    select extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography as punto
  )
  select
    m.id,
    m.nombre,
    m.especie,
    m.raza,
    m.color,
    m.edad,
    m.sexo,
    m.descripcion,
    m.estado,
    m.urgente,
    m.foto_url,
    m.ubicacion_texto,
    extensions.st_y(m.ubicacion::extensions.geometry) as latitud,
    extensions.st_x(m.ubicacion::extensions.geometry) as longitud,
    extensions.st_distance(m.ubicacion, c.punto) as distancia_m,
    m.fecha_reporte,
    m.user_id
  from public.mascotas as m
  cross join centro as c
  where extensions.st_dwithin(
          m.ubicacion,
          c.punto,
          greatest(1, least(coalesce(radio_m, 5000), 50000))
        )
    and (nullif(btrim(lower(tipo)), '') is null or m.estado = btrim(lower(tipo)))
    and (nullif(btrim(lower(especie)), '') is null or m.especie = btrim(lower(especie)))
  order by distancia_m asc, m.fecha_reporte desc
  limit greatest(1, least(coalesce(limite, 50), 100));
$$;

-- ---------------------------------------------------------------------------
-- Permisos del Data API
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant usage on schema extensions to anon, authenticated;
grant select on public.mascotas, public.refugios to anon;
grant select, insert, update, delete on public.profiles, public.mascotas, public.reportes, public.notificaciones to authenticated;
grant select on public.refugios to authenticated;
grant execute on function public.buscar_mascotas_cercanas(double precision, double precision, double precision, text, text, integer) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: buckets publicos para lectura por CDN / previews,
-- con escritura restringida por carpeta {user_id}/...
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('mascotas', 'mascotas', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "GuauWay Storage: lectura objetos propios" on storage.objects;
create policy "GuauWay Storage: lectura objetos propios" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('mascotas', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "GuauWay Storage: subir a carpeta propia" on storage.objects;
create policy "GuauWay Storage: subir a carpeta propia" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('mascotas', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and owner_id = (select auth.uid())::text
  );

drop policy if exists "GuauWay Storage: actualizar objetos propios" on storage.objects;
create policy "GuauWay Storage: actualizar objetos propios" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('mascotas', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('mascotas', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and owner_id = (select auth.uid())::text
  );

drop policy if exists "GuauWay Storage: eliminar objetos propios" on storage.objects;
create policy "GuauWay Storage: eliminar objetos propios" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('mascotas', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and owner_id = (select auth.uid())::text
  );

-- ---------------------------------------------------------------------------
-- Realtime: publicacion de mascotas y notificaciones
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'mascotas'
  ) then
    alter publication supabase_realtime add table public.mascotas;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notificaciones'
  ) then
    alter publication supabase_realtime add table public.notificaciones;
  end if;
end $$;
