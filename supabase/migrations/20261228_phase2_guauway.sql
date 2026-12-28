-- GuauWay · Fase 2: cierre de reportes, contacto seguro, búsqueda y directorio de refugios
-- Complementa la migración 20261227_phase1_guauway.sql.

-- ---------------------------------------------------------------------------
-- Columnas nuevas
-- ---------------------------------------------------------------------------
alter table public.mascotas
  add column if not exists resuelta boolean not null default false,
  add column if not exists resuelta_en timestamptz;

alter table public.reportes
  add column if not exists contacto text
    check (contacto is null or char_length(btrim(contacto)) <= 120);

create index if not exists mascotas_resuelta_fecha_idx
  on public.mascotas (resuelta, fecha_reporte desc);
create index if not exists reportes_tipo_creado_idx
  on public.reportes (tipo, created_at desc);

-- ---------------------------------------------------------------------------
-- Notificación privada al dueño cuando llega un mensaje de contacto
-- (función interna en `private`, sin acceso directo desde el Data API)
-- ---------------------------------------------------------------------------
create or replace function private.notificar_contacto()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dueno uuid;
  nombre_mascota text;
begin
  if new.tipo <> 'contacto' or new.mascota_id is null then
    return new;
  end if;

  select m.user_id, m.nombre into dueno, nombre_mascota
  from public.mascotas as m
  where m.id = new.mascota_id;

  if dueno is null or dueno = new.user_id then
    return new;
  end if;

  insert into public.notificaciones (user_id, mascota_id, reporte_id, titulo, mensaje, tipo)
  values (
    dueno,
    new.mascota_id,
    new.id,
    'Nuevo mensaje sobre ' || nombre_mascota,
    left(new.descripcion, 500),
    'mensaje'
  );

  return new;
end;
$$;

revoke execute on function private.notificar_contacto() from public, anon, authenticated;

drop trigger if exists on_reporte_contacto on public.reportes;
create trigger on_reporte_contacto
  after insert on public.reportes
  for each row execute function private.notificar_contacto();

-- ---------------------------------------------------------------------------
-- RPC SECURITY INVOKER: solo el dueño puede cerrar su reporte
-- ---------------------------------------------------------------------------
create or replace function public.marcar_mascota_reunida(p_mascota_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  fila public.mascotas;
begin
  select * into fila
  from public.mascotas
  where id = p_mascota_id
  for update;

  if not found or fila.user_id <> (select auth.uid()) then
    return false;
  end if;

  update public.mascotas
  set resuelta = true,
      resuelta_en = now(),
      urgente = false
  where id = p_mascota_id;

  insert into public.reportes (mascota_id, user_id, tipo, descripcion, estado)
  values (
    p_mascota_id,
    (select auth.uid()),
    'cierre',
    'Mascota marcada como reunida por quien publicó el reporte.',
    'resuelto'
  );

  insert into public.notificaciones (user_id, mascota_id, titulo, mensaje, tipo)
  values (
    (select auth.uid()),
    p_mascota_id,
    'Reporte cerrado',
    'Marcaste a ' || fila.nombre || ' como reunida. Gracias por avisar a la comunidad.',
    'cierre'
  );

  return true;
end;
$$;

revoke all on function public.marcar_mascota_reunida(uuid) from public;
grant execute on function public.marcar_mascota_reunida(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RPC de búsqueda geoespacial (actualizada con texto, urgentes y resueltas)
-- ---------------------------------------------------------------------------
-- Se elimina la firma anterior de 6 parámetros para evitar sobrecargas ambiguas en PostgREST.
drop function if exists public.buscar_mascotas_cercanas(
  double precision, double precision, double precision, text, text, integer
);

create or replace function public.buscar_mascotas_cercanas(
  lat double precision,
  lng double precision,
  radio_m double precision default 5000,
  tipo text default null,
  especie text default null,
  limite integer default 50,
  busqueda text default null,
  solo_urgentes boolean default false,
  incluir_resueltas boolean default false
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
  resuelta boolean,
  resuelta_en timestamptz,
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
    m.resuelta,
    m.resuelta_en,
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
    and (coalesce(incluir_resueltas, false) or not m.resuelta)
    and (not coalesce(solo_urgentes, false) or m.urgente)
    and (
      nullif(btrim(coalesce(busqueda, '')), '') is null
      or strpos(lower(m.nombre), lower(btrim(busqueda))) > 0
      or strpos(lower(m.descripcion), lower(btrim(busqueda))) > 0
      or strpos(lower(coalesce(m.raza, '')), lower(btrim(busqueda))) > 0
      or strpos(lower(coalesce(m.color, '')), lower(btrim(busqueda))) > 0
      or strpos(lower(m.ubicacion_texto), lower(btrim(busqueda))) > 0
    )
  order by m.urgente desc, distancia_m asc, m.fecha_reporte desc
  limit greatest(1, least(coalesce(limite, 50), 100));
$$;

-- Detalle de una mascota por id para enlaces compartibles (/ruta?mascota=<id>)
create or replace function public.obtener_mascota(p_id uuid)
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
  resuelta boolean,
  resuelta_en timestamptz,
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
    m.resuelta,
    m.resuelta_en,
    m.foto_url,
    m.ubicacion_texto,
    extensions.st_y(m.ubicacion::extensions.geometry) as latitud,
    extensions.st_x(m.ubicacion::extensions.geometry) as longitud,
    null::double precision as distancia_m,
    m.fecha_reporte,
    m.user_id
  from public.mascotas as m
  where m.id = p_id;
$$;

grant execute on function public.buscar_mascotas_cercanas(
  double precision, double precision, double precision,
  text, text, integer, text, boolean, boolean
) to anon, authenticated;
grant execute on function public.obtener_mascota(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: buckets públicos (CDN) con escritura restringida a {user_id}/...
-- ---------------------------------------------------------------------------
drop policy if exists "GuauWay Storage: lectura objetos propios" on storage.objects;
drop policy if exists "GuauWay Storage: lectura publica de buckets publicos" on storage.objects;
create policy "GuauWay Storage: lectura publica de buckets publicos" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('mascotas', 'avatars'));

-- ---------------------------------------------------------------------------
-- Seed: 4 refugios de Santa Marta (referencia-vieja/vista/public/refugios.html)
-- ---------------------------------------------------------------------------
insert into public.refugios
  (nombre, descripcion, direccion, servicios, verificado, ubicacion)
select *
from (values
  (
    'Refugio Esperanza Animal',
    'Refugio dedicado al rescate y rehabilitación de perros y gatos. Ofrecemos servicio de adopción responsable.',
    'Calle 22 #15-30, Santa Marta',
    array['Adopción', 'Veterinario', 'Donaciones'],
    true,
    'SRID=4326;POINT(-74.2005 11.2545)'::extensions.geography
  ),
  (
    'Fundación Patitas Felices',
    'Fundación sin ánimo de lucro enfocada en rescate de animales en situación de calle.',
    'Av. del Río #45-12, Rodadero',
    array['Adopción', 'Hospedaje temporal'],
    true,
    'SRID=4326;POINT(-74.2310 11.2080)'::extensions.geography
  ),
  (
    'Centro de Bienestar Animal',
    'Centro integral con servicio veterinario, adopción y programas educativos.',
    'Calle 30 #8-20, Mamatoco',
    array['Veterinario', 'Adopción', 'Donaciones'],
    true,
    'SRID=4326;POINT(-74.1720 11.2360)'::extensions.geography
  ),
  (
    'Hogar Temporal Peludo',
    'Red de hogares temporales para animales rescatados mientras encuentran familia definitiva.',
    'Carrera 5 #18-45, Gaira',
    array['Hospedaje temporal', 'Adopción'],
    true,
    'SRID=4326;POINT(-74.2220 11.2150)'::extensions.geography
  )
) as semilla(nombre, descripcion, direccion, servicios, verificado, ubicacion)
where not exists (
  select 1 from public.refugios as r
  where lower(btrim(r.nombre)) = lower(btrim(semilla.nombre))
);
