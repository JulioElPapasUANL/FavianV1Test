-- =====================================================================
-- 02: LINK PÚBLICO PARA CLIENTES + NOMBRE EN EL REGISTRO
-- Ejecutar DESPUÉS de esquema_multitenant.sql
-- =====================================================================

-- 1. Cada organización tiene un token secreto para su link público.
alter table "ORGANIZACIONES"
  add column "tokenPublico" uuid not null default gen_random_uuid();
create unique index on "ORGANIZACIONES" ("tokenPublico");

-- 2. Guardar el nombre que se pide al registrarse.
create or replace function public."alCrearUsuarioAuth"()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into "USUARIOS" ("idUsuario", "correo", "nombre")
  values (new.id, new.email, new.raw_user_meta_data ->> 'nombre');
  return new;
end;
$$;

-- 3. Lectura pública: SOLO devuelve artículos publicados y sus comentarios
--    de la organización dueña del token. Las tablas siguen cerradas a
--    usuarios anónimos; solo esta función es accesible. No expone correos.
create or replace function public."verPublicacionesPublicas"(p_token uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'organizacion', o."nombre",
    'articulos', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'idArticulo', a."idArticulo",
          'titulo',     a."titulo",
          'contenido',  a."contenido",
          'creadoEn',   a."creadoEn",
          'comentarios', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'idComentario', c."idComentario",
                'mensaje',      c."mensaje",
                'autor',        coalesce(u."nombre", 'Miembro'),
                'creadoEn',     c."creadoEn"
              ) order by c."creadoEn"
            )
            from "COMENTARIOS" c
            join "USUARIOS" u on u."idUsuario" = c."idUsuario"
            where c."idArticulo" = a."idArticulo"
          ), '[]'::jsonb)
        ) order by a."creadoEn" desc
      )
      from "ARTICULOS" a
      where a."idOrganizacion" = o."idOrganizacion"
        and a."status" = 'publicado'
    ), '[]'::jsonb)
  )
  from "ORGANIZACIONES" o
  where o."tokenPublico" = p_token;
$$;

grant execute on function public."verPublicacionesPublicas"(uuid) to anon, authenticated;

-- 4. Regenerar el link (revoca el anterior). Solo administradores.
create or replace function public."regenerarTokenPublico"(p_idOrganizacion uuid)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_nuevo uuid := gen_random_uuid();
begin
  if not public."esAdministrador"(p_idOrganizacion) then
    raise exception 'Solo los administradores pueden regenerar el link';
  end if;
  update "ORGANIZACIONES"
     set "tokenPublico" = v_nuevo
   where "idOrganizacion" = p_idOrganizacion;
  return v_nuevo;
end;
$$;
