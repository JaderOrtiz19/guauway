-- GuauWay: trigger de perfil compatible con registro por correo y OAuth (Google).
-- Toma el nombre de nombre / full_name / name en raw_user_meta_data,
-- con fallback seguro al prefijo del correo o a "Usuario GuauWay".
-- También guarda la foto de perfil de Google (picture / avatar_url) si viene.

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  nombre_resuelto text;
begin
  nombre_resuelto := coalesce(
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'name', '')), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Usuario GuauWay'
  );

  insert into public.profiles (id, nombre, avatar_url)
  values (
    new.id,
    left(nombre_resuelto, 100),
    nullif(btrim(coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture',
      ''
    )), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;
