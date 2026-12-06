-- Selupin Cartas: tablas, reglas de acceso (RLS), registro automático del negocio y fotos.
-- Correr una sola vez en el SQL Editor del proyecto de Supabase.

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table public.negocios (
  id             uuid primary key default gen_random_uuid(),
  owner          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug           text not null unique
                 check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 60),
  nombre         text not null default '' check (char_length(nombre) <= 80),
  tipo           text not null default '',
  logo           text not null default '',
  portada        text not null default '',
  titulo1        text not null default '',
  titulo2        text not null default '',
  texto          text not null default '',
  whatsapp       text not null default '' check (whatsapp ~ '^[0-9]{0,15}$'),
  telefono       text not null default '',
  direccion      text not null default '',
  ciudad         text not null default '',
  mapa           text not null default '',
  dias           text not null default '',
  abre           text not null default '',
  cierra         text not null default '',
  domicilio      integer not null default 0 check (domicilio >= 0),
  tiempo         text not null default '',
  pagos          text not null default '',
  plan           text not null default 'pro' check (plan in ('basico', 'pro', 'negocio')),
  publicado      boolean not null default false,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index negocios_owner_idx on public.negocios (owner);

create table public.categorias (
  id             uuid primary key default gen_random_uuid(),
  negocio_id     uuid not null references public.negocios (id) on delete cascade,
  nombre         text not null default '',
  emoji          text not null default '',
  descripcion    text not null default '',
  combo          text not null default '' check (combo in ('plato', 'lado', 'bebida', '')),
  orden          integer not null default 0,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index categorias_negocio_idx on public.categorias (negocio_id, orden);

create table public.platos (
  id             uuid primary key default gen_random_uuid(),
  categoria_id   uuid not null references public.categorias (id) on delete cascade,
  nombre         text not null default '',
  descripcion    text not null default '',
  precio         integer not null default 0 check (precio >= 0),
  foto           text not null default '',
  etiqueta       text not null default '',
  activo         boolean not null default true,
  destacado      boolean not null default false,
  orden          integer not null default 0,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index platos_categoria_idx on public.platos (categoria_id, orden);

create table public.combos (
  negocio_id     uuid primary key references public.negocios (id) on delete cascade,
  activo         boolean not null default false,
  descuento      integer not null default 15 check (descuento between 0 and 90),
  actualizado_en timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Fecha de actualización automática
-- ---------------------------------------------------------------------------

create function public.tocar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger negocios_actualizado  before update on public.negocios  for each row execute function public.tocar_actualizado();
create trigger categorias_actualizado before update on public.categorias for each row execute function public.tocar_actualizado();
create trigger platos_actualizado    before update on public.platos    for each row execute function public.tocar_actualizado();
create trigger combos_actualizado    before update on public.combos    for each row execute function public.tocar_actualizado();

-- ---------------------------------------------------------------------------
-- Ayudante para las reglas: ¿el usuario actual es dueño de este negocio?
-- security definer para que no dependa de las reglas de negocios (y no haga bucles).
-- ---------------------------------------------------------------------------

create function public.es_dueno(p_negocio uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.negocios n
    where n.id = p_negocio and n.owner = (select auth.uid())
  );
$$;

create function public.es_visible(p_negocio uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.negocios n
    where n.id = p_negocio and (n.publicado or n.owner = (select auth.uid()))
  );
$$;

-- ---------------------------------------------------------------------------
-- Reglas de acceso (RLS)
--   * Cada dueño lee y escribe solo su negocio.
--   * El público lee solo los negocios con publicado = true.
-- ---------------------------------------------------------------------------

alter table public.negocios   enable row level security;
alter table public.categorias enable row level security;
alter table public.platos     enable row level security;
alter table public.combos     enable row level security;

-- negocios
create policy "negocios: ver publicados o propios" on public.negocios
  for select to anon, authenticated
  using (publicado or owner = (select auth.uid()));
create policy "negocios: editar el propio" on public.negocios
  for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));
create policy "negocios: borrar el propio" on public.negocios
  for delete to authenticated
  using (owner = (select auth.uid()));

-- categorias
create policy "categorias: ver" on public.categorias
  for select to anon, authenticated using (public.es_visible(negocio_id));
create policy "categorias: crear" on public.categorias
  for insert to authenticated with check (public.es_dueno(negocio_id));
create policy "categorias: editar" on public.categorias
  for update to authenticated using (public.es_dueno(negocio_id)) with check (public.es_dueno(negocio_id));
create policy "categorias: borrar" on public.categorias
  for delete to authenticated using (public.es_dueno(negocio_id));

-- platos (el negocio se obtiene por la categoría)
create policy "platos: ver" on public.platos
  for select to anon, authenticated
  using (exists (select 1 from public.categorias c where c.id = categoria_id and public.es_visible(c.negocio_id)));
create policy "platos: crear" on public.platos
  for insert to authenticated
  with check (exists (select 1 from public.categorias c where c.id = categoria_id and public.es_dueno(c.negocio_id)));
create policy "platos: editar" on public.platos
  for update to authenticated
  using (exists (select 1 from public.categorias c where c.id = categoria_id and public.es_dueno(c.negocio_id)))
  with check (exists (select 1 from public.categorias c where c.id = categoria_id and public.es_dueno(c.negocio_id)));
create policy "platos: borrar" on public.platos
  for delete to authenticated
  using (exists (select 1 from public.categorias c where c.id = categoria_id and public.es_dueno(c.negocio_id)));

-- combos
create policy "combos: ver" on public.combos
  for select to anon, authenticated using (public.es_visible(negocio_id));
create policy "combos: crear" on public.combos
  for insert to authenticated with check (public.es_dueno(negocio_id));
create policy "combos: editar" on public.combos
  for update to authenticated using (public.es_dueno(negocio_id)) with check (public.es_dueno(negocio_id));
create policy "combos: borrar" on public.combos
  for delete to authenticated using (public.es_dueno(negocio_id));

-- Permisos de la API (las reglas de arriba siguen filtrando las filas)
grant select on public.negocios, public.categorias, public.platos, public.combos to anon;
grant select, insert, update, delete on public.categorias, public.platos, public.combos to authenticated;

-- El negocio lo crea el registro (trigger de abajo), no la app. Desde la app el dueño
-- no puede cambiar el plan ni el dueño: el plan lo cambiará el cobro.
grant select, delete on public.negocios to authenticated;
grant update (slug, nombre, tipo, logo, portada, titulo1, titulo2, texto, whatsapp, telefono,
              direccion, ciudad, mapa, dias, abre, cierra, domicilio, tiempo, pagos, publicado)
  on public.negocios to authenticated;

-- ---------------------------------------------------------------------------
-- ¿Está libre este enlace? (lo usa el formulario de registro, sin login)
-- ---------------------------------------------------------------------------

create function public.slug_disponible(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
     and char_length(p_slug) between 3 and 60
     and not exists (select 1 from public.negocios where slug = p_slug);
$$;

revoke execute on function public.slug_disponible(text) from public;
grant execute on function public.slug_disponible(text) to anon, authenticated;
revoke execute on function public.es_dueno(uuid), public.es_visible(uuid) from public;
grant execute on function public.es_dueno(uuid), public.es_visible(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Al registrarse un usuario se crea su negocio con el nombre, el enlace y el plan
-- que eligió (vienen en los metadatos del registro). Si el enlace ya está tomado,
-- se le agrega un sufijo para que el registro nunca falle.
-- ---------------------------------------------------------------------------

create function public.crear_negocio_al_registrarse()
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
  returning id into v_id;

  insert into public.combos (negocio_id) values (v_id);
  return new;
end;
$$;

revoke execute on function public.crear_negocio_al_registrarse() from public, anon, authenticated;

create trigger al_registrarse_crear_negocio
  after insert on auth.users
  for each row execute function public.crear_negocio_al_registrarse();

-- ---------------------------------------------------------------------------
-- Fotos: bucket público "cartas", una carpeta por negocio ({negocio_id}/archivo.webp).
-- Cualquiera ve las fotos; solo el dueño sube, cambia o borra las de su carpeta.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cartas', 'cartas', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "cartas: subir en su carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cartas' and public.es_dueno(((storage.foldername(name))[1])::uuid));
create policy "cartas: cambiar en su carpeta" on storage.objects
  for update to authenticated
  using (bucket_id = 'cartas' and public.es_dueno(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'cartas' and public.es_dueno(((storage.foldername(name))[1])::uuid));
create policy "cartas: borrar en su carpeta" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cartas' and public.es_dueno(((storage.foldername(name))[1])::uuid));
