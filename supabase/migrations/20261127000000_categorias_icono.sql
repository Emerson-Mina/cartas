-- Las categorías usan iconos (lucide), no emojis. Se guarda la clave del icono
-- de lib/iconos.tsx, por ejemplo 'hamburguesa' o 'bebida'.

alter table public.categorias rename column emoji to icono;

update public.categorias set icono = case icono
  when '🍔' then 'hamburguesa'
  when '🌭' then 'perro'
  when '🍟' then 'papas'
  when '🌽' then 'mazorca'
  when '🍌' then 'platano'
  when '🍲' then 'sopa'
  when '🥤' then 'bebida'
  else 'plato'
end;

alter table public.categorias alter column icono set default 'plato';
alter table public.categorias add constraint categorias_icono_clave
  check (icono ~ '^[a-z]{1,30}$');
