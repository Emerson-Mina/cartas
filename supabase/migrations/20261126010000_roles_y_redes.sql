-- Selupin Cartas: roles (superadmin, admin, dueño) y redes sociales del negocio.
--   * superadmin: dueño de la plataforma. Ve y edita todo, crea negocios y cambia roles.
--   * admin: equipo de Selupin. Ve y edita todo, crea negocios. No cambia roles.
--   * dueno: dueño de un negocio. Solo ve y edita lo suyo (carta, precios, ubicación, redes).

-- ---------------------------------------------------------------------------
-- Perfiles: un registro por usuario, con su rol
-- ---------------------------------------------------------------------------

create table public.perfiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  correo         text not null default '',
  nombre         text not null default '' check (char_length(nombre) <= 80),
  rol            text not null default 'dueno' check (rol in ('superadmin', 'admin', 'dueno')),
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index perfiles_rol_idx on public.perfiles (rol);

create trigger perfiles_actualizado before update on public.perfiles
  for each row execute function public.tocar_actualizado();

alter table public.perfiles enable row level security;

-- ---------------------------------------------------------------------------
-- Ayudantes de rol (security definer: leen perfiles sin pasar por sus reglas)
-- ---------------------------------------------------------------------------

create function public.es_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = (select auth.uid()) and p.activo and p.rol = 'superadmin'
  );
$$;

create function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = (select auth.uid()) and p.activo and p.rol in ('superadmin', 'admin')
  );
$$;

revoke execute on function public.es_superadmin(), public.es_admin() from public;
grant execute on function public.es_superadmin(), public.es_admin() to authenticated;

-- El admin cuenta como dueño de todos los negocios (sirve para categorías, platos,
-- combos y fotos sin repetir reglas).
create or replace function public.es_dueno(p_negocio uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.es_admin() or exists (
    select 1 from public.negocios n
    where n.id = p_negocio and n.owner = (select auth.uid())
  );
$$;

create or replace function public.es_visible(p_negocio uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.es_admin() or exists (
    select 1 from public.negocios n
    where n.id = p_negocio and (n.publicado or n.owner = (select auth.uid()))
  );
$$;

-- ---------------------------------------------------------------------------
-- Reglas de perfiles
-- ---------------------------------------------------------------------------

create policy "perfiles: ver el propio o admin" on public.perfiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.es_admin()));
create policy "perfiles: editar el propio" on public.perfiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select on public.perfiles to authenticated;
grant update (nombre) on public.perfiles to authenticated;   -- el rol no se cambia desde la app

-- Cambiar el rol de un usuario: solo el superadmin, y no a sí mismo.
create function public.cambiar_rol(p_usuario uuid, p_rol text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.es_superadmin() then
    raise exception 'Solo el superadmin puede cambiar roles' using errcode = '42501';
  end if;
  if p_usuario = (select auth.uid()) then
    raise exception 'No puedes cambiar tu propio rol' using errcode = '42501';
  end if;
  if p_rol not in ('superadmin', 'admin', 'dueno') then
    raise exception 'Rol no válido: %', p_rol using errcode = '22023';
  end if;
  update public.perfiles set rol = p_rol where id = p_usuario;
end;
$$;

revoke execute on function public.cambiar_rol(uuid, text) from public, anon;
grant execute on function public.cambiar_rol(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Negocios: redes sociales y reglas para el admin
-- ---------------------------------------------------------------------------

alter table public.negocios
  add column instagram text not null default '' check (char_length(instagram) <= 200),
  add column facebook  text not null default '' check (char_length(facebook)  <= 200),
  add column tiktok    text not null default '' check (char_length(tiktok)    <= 200),
  add column web       text not null default '' check (char_length(web)       <= 200);

create policy "negocios: admin ve todos" on public.negocios
  for select to authenticated
  using ((select public.es_admin()));
create policy "negocios: admin crea" on public.negocios
  for insert to authenticated
  with check ((select public.es_admin()));

drop policy "negocios: editar el propio" on public.negocios;
create policy "negocios: editar el propio o admin" on public.negocios
  for update to authenticated
  using (owner = (select auth.uid()) or (select public.es_admin()))
  with check (owner = (select auth.uid()) or (select public.es_admin()));

drop policy "negocios: borrar el propio" on public.negocios;
create policy "negocios: borrar el propio o admin" on public.negocios
  for delete to authenticated
  using (owner = (select auth.uid()) or (select public.es_admin()));

grant insert on public.negocios to authenticated;
grant update (instagram, facebook, tiktok, web, plan, owner) on public.negocios to authenticated;

-- El plan y el dueño solo los cambia un admin (el dueño edita todo lo demás).
create function public.proteger_negocio()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.plan is distinct from old.plan or new.owner is distinct from old.owner)
     and not public.es_admin()
     and (select auth.uid()) is not null then
    raise exception 'Solo un admin puede cambiar el plan o el dueño' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger negocios_proteger before update on public.negocios
  for each row execute function public.proteger_negocio();

-- ---------------------------------------------------------------------------
-- Registro: crea el perfil y, salvo cuentas internas, el negocio.
-- app_meta_data.sin_negocio = true (solo lo puede poner el servidor) evita crear negocio.
-- ---------------------------------------------------------------------------

create or replace function public.crear_negocio_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'negocio'), ''), 'Mi negocio'), 80);
  v_slug   text := lower(coalesce(new.raw_user_meta_data ->> 'slug', ''));
  v_plan   text := coalesce(new.raw_user_meta_data ->> 'plan', 'pro');
  v_id     uuid;
begin
  insert into public.perfiles (id, correo, nombre)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data ->> 'nombre', ''), 80))
  on conflict (id) do nothing;

  if coalesce((new.raw_app_meta_data ->> 'sin_negocio')::boolean, false) then
    return new;
  end if;

  if v_plan not in ('basico', 'pro', 'negocio') then
    v_plan := 'pro';
  end if;
  if not (v_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(v_slug) between 3 and 54) then
    v_slug := 'negocio';
  end if;
  if exists (select 1 from public.negocios where slug = v_slug) then
    v_slug := v_slug || '-' || substr(replace(new.id::text, '-', ''), 1, 5);
  end if;

  insert into public.negocios (owner, slug, nombre, plan)
  values (new.id, v_slug, v_nombre, v_plan)
  returning id into v_id;   -- el combo lo crea el trigger negocios_crear_combo

  return new;
end;
$$;

-- Usuarios que ya existían antes de esta migración
insert into public.perfiles (id, correo)
select u.id, coalesce(u.email, '') from auth.users u
on conflict (id) do nothing;

-- Al crear un negocio desde el panel de admin, su combo también se crea.
create function public.crear_combo_del_negocio()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.combos (negocio_id) values (new.id) on conflict (negocio_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.crear_combo_del_negocio() from public, anon, authenticated;

create trigger negocios_crear_combo after insert on public.negocios
  for each row execute function public.crear_combo_del_negocio();
