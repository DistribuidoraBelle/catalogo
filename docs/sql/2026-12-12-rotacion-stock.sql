-- 2026-12-12 · Rotación de stock (pedido de Ger): ofertas automáticas para mover lo que no rota, todo el año.
-- Es el motor de Navidad hecho general: elige lo más parado de cada categoría, le pone precio = costo × (1 + ganancia),
-- lo publica como una campaña sin pestaña propia (los productos salen PRIMEROS en cada pestaña, con su tarjeta) y lo cambia
-- solo cada día / semana / mes. Si uno se agota, entra otro de su categoría.
-- Arranca APAGADA: se prende desde el panel (Ofertas → ♻️ Rotación de stock). Nada de lo que existe cambia.
-- Al cliente nunca se le dice "parado": ve "Ofertas del día / de la semana / del mes" (o el título que escriba Ger).

-- ── tablas ─────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.rotacion_config (
  id               int primary key default 1 check (id = 1),
  activa           boolean not null default false,
  frecuencia       text    not null default 'semanal' check (frecuencia in ('diaria', 'semanal', 'mensual')),
  dia_semana       int     not null default 1 check (dia_semana between 1 and 7),        -- semanal: qué día cambia (1 = lunes)
  titulo_manual    text,                                                                  -- vacío = título automático
  tema             text    not null default 'cupon',     -- uno de los 25 de rotacion/temas.js
  rebaja_min_pct   numeric not null default 20 check (rebaja_min_pct between 0 and 90),
  min_stock        int     not null default 2 check (min_stock between 1 and 99),
  marcas_excluidas text[]  not null default array['TUBBEES', 'SWISS ARABIAN'],
  ajustes          jsonb   not null default '{}'::jsonb,   -- por tema: {"<tema>": {"c": colores, "z": tamaños, "ver": qué se muestra, "formas": [...]}} (lo edita el panel)
  updated_at       timestamptz not null default now()
);
insert into public.rotacion_config (id) values (1) on conflict (id) do nothing;
alter table public.rotacion_config add column if not exists ajustes jsonb not null default '{}'::jsonb;

create table if not exists public.rotacion_plan (
  cat          text primary key,
  cantidad     int     not null check (cantidad between 0 and 40),
  ganancia_pct numeric not null check (ganancia_pct between 0 and 300),
  prioridad    int     not null default 0
);
insert into public.rotacion_plan (cat, cantidad, ganancia_pct, prioridad) values
  ('N', 4, 20, 1), ('3', 4, 22, 2), ('2', 3, 24, 3), ('1', 1, 25, 4)
on conflict (cat) do nothing;

create table if not exists public.rotacion_historial (
  id              bigint generated always as identity primary key,
  ciclo           date        not null,              -- primer día del ciclo (día / semana / mes), hora argentina
  orden           int         not null,
  producto_id     bigint      not null,
  cat             text,
  ganancia_pct    numeric,
  costo           numeric,
  cotiz           numeric,
  precio          numeric,
  precio_lista    numeric,
  precio_may      numeric,
  stock_al_entrar int,
  dias_parado     int,
  motivo          text        not null default 'ciclo',    -- ciclo | reemplazo
  desde           timestamptz not null default now(),
  hasta           timestamptz,                             -- null = sigue publicado
  salio_por       text                                     -- cambio_de_ciclo | agotado | otra_oferta | apagado
);
create index if not exists rotacion_historial_ciclo_idx    on public.rotacion_historial (ciclo);
create index if not exists rotacion_historial_producto_idx on public.rotacion_historial (producto_id);
create index if not exists rotacion_historial_abiertas_idx on public.rotacion_historial (orden) where hasta is null;

alter table public.rotacion_config    enable row level security;
alter table public.rotacion_plan      enable row level security;
alter table public.rotacion_historial enable row level security;
drop policy if exists staff_lee on public.rotacion_config;
drop policy if exists staff_lee on public.rotacion_plan;
drop policy if exists staff_lee on public.rotacion_historial;
create policy staff_lee on public.rotacion_config    for select to authenticated using ((select public.is_staff()));
create policy staff_lee on public.rotacion_plan      for select to authenticated using ((select public.is_staff()));
create policy staff_lee on public.rotacion_historial for select to authenticated using ((select public.is_staff()));

-- ── la campaña (sin pestaña propia) y su oferta ────────────────────────────────────────────────────────
insert into public.ofertas_campanias (id, slug, nombre, descripcion, activa, pestana_id, mostrar_pestana, tab_destacada, abrir_pestana_al_entrar, solo_efectivo_local)
values ('7c1f0c52-3b6e-4d57-9a41-5e8b2a6d9f10', 'rotacion', 'Ofertas de la semana',
        'Rotación de stock: ofertas automáticas que cambian solas. Se maneja desde Ofertas → Rotación de stock (no editar a mano).',
        false, null, false, false, false, false)
on conflict (id) do nothing;
insert into public.ofertas (id, campania_id, tipo, activa, etiqueta, fecha_desde, fecha_hasta, regalo_por_multiplo)
values ('2e9a7d14-6c3b-4f85-b0a2-91d4c7e5a3f6', '7c1f0c52-3b6e-4d57-9a41-5e8b2a6d9f10', 'precio_unico', true, 'OFERTA', null, null, false)
on conflict (id) do nothing;

-- ── título, ciclo y próximo cambio ─────────────────────────────────────────────────────────────────────
create or replace function public._rotacion_titulo(p_frec text, p_manual text) returns text
language sql immutable set search_path to 'public' as $fn$
  select coalesce(nullif(btrim(left(coalesce(p_manual, ''), 40)), ''),
                  case p_frec when 'diaria' then 'Ofertas del día' when 'mensual' then 'Ofertas del mes' else 'Ofertas de la semana' end)
$fn$;

create or replace function public._rotacion_ciclo(p_frec text, p_dia int, p_ts timestamptz default now()) returns date
language sql stable set search_path to 'public' as $fn$
  select case p_frec
           when 'diaria'  then x.d
           when 'mensual' then date_trunc('month', x.d)::date
           else x.d - ((extract(isodow from x.d)::int - p_dia + 7) % 7) end
    from (select (p_ts at time zone 'America/Argentina/Buenos_Aires')::date as d) x
$fn$;

create or replace function public._rotacion_proximo(p_frec text, p_dia int) returns timestamptz
language sql stable set search_path to 'public' as $fn$
  select (case p_frec when 'diaria' then x.c + 1 when 'mensual' then (x.c + interval '1 month')::date else x.c + 7 end)::timestamp
           at time zone 'America/Argentina/Buenos_Aires'
    from (select public._rotacion_ciclo(p_frec, p_dia) as c) x
$fn$;

-- ── candidatos de una categoría, del más conveniente al menos (mismas reglas que Navidad, con lo que diga la configuración) ──
create or replace function public._rotacion_candidatos(p_cat text, p_ganancia numeric, p_excluir bigint[], p_usados bigint[])
returns table (producto_id bigint, empresa text, nombre text, costo numeric, cotiz numeric, precio numeric, precio_lista numeric,
               precio_may numeric, stock int, dias_parado int, veces int)
language sql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
  with cfg as (select * from rotacion_config where id = 1),
  c as (select coalesce(nullif((select valor from configuracion where clave = 'cotizacion_usd'), '')::numeric, 0) as cotiz),
  b as (
    select p.id, p.empresa, p.nombre, c.cotiz, p.precio_min_ars, p.precio_may_ars, p.stock_actual,
           case when coalesce(p.costo_ars, 0) > 0 then p.costo_ars else (coalesce(p.costo_ind, 0) + coalesce(p.costo_log, 0)) * c.cotiz end as costo,
           greatest(0, extract(day from now() - greatest(
             coalesce((select max(v.created_at) from ventas v where v.producto_id = p.id and coalesce(v.estado, '') <> 'eliminada'), p.created_at),
             coalesce(p.ultimo_ingreso_at, p.created_at), coalesce(p.reingreso_at, p.created_at), p.created_at)))::int as dias,
           (select count(*) from rotacion_historial r where r.producto_id = p.id)::int
             + (case when p.id = any(coalesce(p_usados, '{}')) then 1 else 0 end) as veces
      from productos_priv p cross join c cross join cfg
     where p.activo is not false and coalesce(p.oculto, false) = false
       and p.tipo = 'perfume' and p.pestana_id in (1, 2)
       and p.cat = p_cat
       and coalesce(p.stock_actual, 0) >= cfg.min_stock
       and p.imagen_url like 'http%'
       and (p.nombre ~* 'kit' or p.nombre !~* '(body|splash|mist|crema|loci[oó]n|desodorante)')
       and not (upper(coalesce(p.empresa, '')) = any (select upper(m) from unnest(cfg.marcas_excluidas) m))
       and p.nombre !~* '(tubbees|shirley may)'
       and not (p.id = any(coalesce(p_excluir, '{}')))
       -- sin otra oferta propia vigente, y fuera de cualquier otra campaña al aire (Navidad, etc.)
       and not exists (select 1 from ofertas o where o.producto_id = p.id and o.activa is not false
                          and (o.fecha_hasta is null or o.fecha_hasta > now()))
       and not exists (select 1 from ofertas_campania_productos cp join ofertas_campanias oc on oc.id = cp.campania_id
                        where cp.producto_id = p.id and oc.activa is not false and coalesce(oc.slug, '') <> 'rotacion')
  ),
  x as (select b.*, ceil(b.costo * (1 + p_ganancia / 100.0) / 500.0) * 500 as precio from b where b.costo > 0)
  select x.id, x.empresa, x.nombre, round(x.costo, 2), x.cotiz, x.precio, x.precio_min_ars::numeric, x.precio_may_ars::numeric,
         x.stock_actual, x.dias, x.veces
    from x cross join cfg
   where x.precio < x.precio_min_ars
     and (p_cat = 'N' or x.precio <= x.precio_min_ars * (1 - cfg.rebaja_min_pct / 100.0))   -- rebaja mínima sobre la lista, salvo categoría N
   order by x.veces asc, (x.stock_actual * least(x.dias, 120)) desc, x.stock_actual desc, x.id;
$fn$;

-- ── arma un ciclo según el plan (o completa p_cuantos lugares de una categoría) ────────────────────────
create or replace function public._rotacion_elegir(p_excluir bigint[], p_usados bigint[], p_cat text default null, p_cuantos int default null)
returns table (orden int, cat text, ganancia_pct numeric, producto_id bigint, empresa text, nombre text, costo numeric, cotiz numeric,
               precio numeric, precio_lista numeric, precio_may numeric, stock int, dias_parado int, veces int)
language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare
  pl record; cand record; v_ids bigint[] := coalesce(p_excluir, '{}'); v_marcas text[] := '{}';
  v_n int; v_max int; v_ord int := 100; v_pasada int; v_marca text;
begin
  for pl in select rp.cat as c, rp.cantidad as n, rp.ganancia_pct as g from rotacion_plan rp
             where rp.cantidad > 0 and (p_cat is null or rp.cat = p_cat) order by rp.prioridad, rp.cat loop
    v_n := 0; v_max := coalesce(p_cuantos, pl.n);
    -- primera pasada: hasta 2 de la misma marca en todo el ciclo; segunda: lo que haya
    for v_pasada in 1 .. 2 loop
      exit when v_n >= v_max;
      for cand in select * from _rotacion_candidatos(pl.c, pl.g, v_ids, p_usados) loop
        exit when v_n >= v_max;
        v_marca := upper(coalesce(cand.empresa, ''));
        if v_pasada = 1 and (select count(*) from unnest(v_marcas) m where m = v_marca) >= 2 then continue; end if;
        v_ids := v_ids || cand.producto_id; v_marcas := v_marcas || v_marca; v_n := v_n + 1; v_ord := v_ord + 1;
        orden := v_ord; cat := pl.c; ganancia_pct := pl.g; producto_id := cand.producto_id; empresa := cand.empresa;
        nombre := cand.nombre; costo := cand.costo; cotiz := cand.cotiz; precio := cand.precio; precio_lista := cand.precio_lista;
        precio_may := cand.precio_may; stock := cand.stock; dias_parado := cand.dias_parado; veces := cand.veces;
        return next;
      end loop;
    end loop;
  end loop;
end;
$fn$;

-- ── la campaña refleja la configuración (prendida / apagada, título, tema, cuándo cambia) ──────────────
create or replace function public._rotacion_sync() returns void
language plpgsql security definer set search_path to 'public', 'pg_temp'
as $fn$
declare cfg rotacion_config; v_tit text;
begin
  select * into cfg from rotacion_config where id = 1;
  v_tit := _rotacion_titulo(cfg.frecuencia, cfg.titulo_manual);
  update ofertas_campanias
     set activa = cfg.activa, nombre = v_tit, updated_at = now(),
         plantilla_textos = coalesce(plantilla_textos, '{}'::jsonb) || jsonb_build_object('rot', jsonb_build_object(
           'titulo', v_tit, 'tema', cfg.tema, 'frecuencia', cfg.frecuencia,
           'cambia', _rotacion_proximo(cfg.frecuencia, cfg.dia_semana),
           'aj', coalesce(cfg.ajustes -> cfg.tema, '{}'::jsonb)))
   where slug = 'rotacion';
  -- lo que dice el carrito y el panel de ventas al aplicar el precio: "OFERTA DEL DÍA", "OFERTA DE LA SEMANA"…
  update ofertas set etiqueta = left(regexp_replace(upper(v_tit), '^OFERTAS ', 'OFERTA '), 40)
   where campania_id = (select id from ofertas_campanias where slug = 'rotacion');
end;
$fn$;

-- ── vista previa de varios ciclos (no guarda nada) ─────────────────────────────────────────────────────
create or replace function public.rotacion_simular(p_ciclos int default 2)
returns jsonb language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare v_usados bigint[] := '{}'; v_out jsonb := '[]'::jsonb; d int; v_c jsonb; v_ids bigint[];
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  for d in 1 .. greatest(1, least(coalesce(p_ciclos, 2), 12)) loop
    select coalesce(jsonb_agg(to_jsonb(e) order by e.orden), '[]'::jsonb), coalesce(array_agg(e.producto_id), '{}')
      into v_c, v_ids from _rotacion_elegir('{}'::bigint[], v_usados) e;
    v_usados := v_usados || v_ids;
    v_out := v_out || jsonb_build_object('ciclo', d, 'ofertas', v_c);
  end loop;
  return v_out;
end;
$fn$;

-- ── cambio de ciclo ────────────────────────────────────────────────────────────────────────────────────
create or replace function public.rotacion_rotar(p_dry boolean default true, p_origen text default 'manual', p_forzar boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare
  cfg rotacion_config; v_camp uuid; v_ciclo date; v_lista jsonb; e record; v_n int := 0; v_txt text := ''; v_tit text;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  select * into cfg from rotacion_config where id = 1;
  select id into v_camp from ofertas_campanias where slug = 'rotacion';
  if v_camp is null then return jsonb_build_object('ok', false, 'motivo', 'no existe la campaña de rotación'); end if;
  v_ciclo := _rotacion_ciclo(cfg.frecuencia, cfg.dia_semana); v_tit := _rotacion_titulo(cfg.frecuencia, cfg.titulo_manual);

  if p_dry then
    select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]'::jsonb) into v_lista from _rotacion_elegir('{}'::bigint[], '{}'::bigint[]) x;
    return jsonb_build_object('ok', true, 'simulado', true, 'ciclo', v_ciclo, 'titulo', v_tit, 'ofertas', v_lista);
  end if;
  if not p_forzar then
    if not cfg.activa then return jsonb_build_object('ok', false, 'motivo', 'rotación apagada'); end if;
    if exists (select 1 from rotacion_historial h where h.ciclo = v_ciclo and h.motivo = 'ciclo') then
      return jsonb_build_object('ok', false, 'motivo', 'el ciclo ya está armado'); end if;
  end if;

  -- se elige ANTES de sacar lo anterior: lo que está publicado cuenta como ya usado y no vuelve a salir enseguida
  drop table if exists _rt_ciclo;
  create temp table _rt_ciclo on commit drop as select * from _rotacion_elegir('{}'::bigint[], '{}'::bigint[]);
  if (select count(*) from _rt_ciclo) = 0 then
    return jsonb_build_object('ok', false, 'motivo', 'no hay productos que cumplan las condiciones');
  end if;

  update rotacion_historial set hasta = now(), salio_por = 'cambio_de_ciclo' where hasta is null;
  delete from ofertas_campania_productos where campania_id = v_camp;
  for e in select * from _rt_ciclo order by orden loop
    insert into ofertas_campania_productos (campania_id, producto_id, precio_unico, orden) values (v_camp, e.producto_id, e.precio, e.orden);
    insert into rotacion_historial (ciclo, orden, producto_id, cat, ganancia_pct, costo, cotiz, precio, precio_lista, precio_may, stock_al_entrar, dias_parado, motivo)
    values (v_ciclo, e.orden, e.producto_id, e.cat, e.ganancia_pct, e.costo, e.cotiz, e.precio, e.precio_lista, e.precio_may, e.stock, e.dias_parado, 'ciclo');
    v_n := v_n + 1;
    v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || regexp_replace(e.nombre, '\s*\|.*$', '') || ' $' || to_char(e.precio, 'FM999G999G999');
  end loop;
  perform _rotacion_sync();
  begin
    perform _staff_push(array['admin']::text[], null::bigint[], '♻️ ' || v_tit || ' (' || v_n || ')', left(v_txt, 900), '/belle.html#ofertas');
  exception when others then null;
  end;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]'::jsonb) into v_lista from _rt_ciclo x;
  return jsonb_build_object('ok', true, 'ciclo', v_ciclo, 'publicadas', v_n, 'origen', p_origen, 'ofertas', v_lista);
end;
$fn$;

-- ── cada 5 minutos: arma el ciclo si falta, saca lo agotado (o lo que entró en otra oferta) y completa ─
create or replace function public.rotacion_tick()
returns jsonb language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare
  cfg rotacion_config; v_camp uuid; v_ciclo date; r record; e record; pl record;
  v_cambios int := 0; v_txt text := ''; v_ids bigint[]; v_ord int; v_tit text;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  select * into cfg from rotacion_config where id = 1;
  if not cfg.activa then return jsonb_build_object('ok', false, 'motivo', 'rotación apagada'); end if;
  select id into v_camp from ofertas_campanias where slug = 'rotacion';
  if v_camp is null then return jsonb_build_object('ok', false, 'motivo', 'no existe la campaña de rotación'); end if;
  v_ciclo := _rotacion_ciclo(cfg.frecuencia, cfg.dia_semana); v_tit := _rotacion_titulo(cfg.frecuencia, cfg.titulo_manual);

  if not exists (select 1 from rotacion_historial h where h.ciclo = v_ciclo and h.motivo = 'ciclo') then
    return rotacion_rotar(false, 'cron');
  end if;

  -- 1) sale lo que se agotó, se desactivó, o pasó a tener otra oferta / campaña
  for r in
    select h.id, h.producto_id, p.nombre,
           case when coalesce(p.stock_actual, 0) <= 0 or p.activo is false or coalesce(p.oculto, false) then 'agotado' else 'otra_oferta' end as por
      from rotacion_historial h join productos_priv p on p.id = h.producto_id
     where h.hasta is null
       and (coalesce(p.stock_actual, 0) <= 0 or p.activo is false or coalesce(p.oculto, false)
            or exists (select 1 from ofertas o where o.producto_id = p.id and o.activa is not false and (o.fecha_hasta is null or o.fecha_hasta > now()))
            or exists (select 1 from ofertas_campania_productos cp join ofertas_campanias oc on oc.id = cp.campania_id
                        where cp.producto_id = p.id and oc.activa is not false and coalesce(oc.slug, '') <> 'rotacion'))
     order by h.orden
  loop
    update rotacion_historial set hasta = now(), salio_por = r.por where id = r.id;
    delete from ofertas_campania_productos where campania_id = v_camp and producto_id = r.producto_id;
    v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || case when r.por = 'agotado' then 'Se agotó ' else 'Salió ' end || regexp_replace(r.nombre, '\s*\|.*$', '');
    v_cambios := v_cambios + 1;
  end loop;

  -- 2) cada categoría vuelve a tener la cantidad del plan
  for pl in
    select rp.cat as c, rp.cantidad - (select count(*) from rotacion_historial h where h.hasta is null and h.cat = rp.cat)::int as faltan
      from rotacion_plan rp where rp.cantidad > 0 order by rp.prioridad, rp.cat
  loop
    continue when pl.faltan <= 0;
    select coalesce(array_agg(h.producto_id), '{}') into v_ids from rotacion_historial h where h.ciclo = v_ciclo;
    for e in select * from _rotacion_elegir(v_ids, '{}'::bigint[], pl.c, pl.faltan) loop
      select coalesce(max(h.orden), 100) + 1 into v_ord from rotacion_historial h where h.hasta is null;
      insert into ofertas_campania_productos (campania_id, producto_id, precio_unico, orden) values (v_camp, e.producto_id, e.precio, v_ord)
        on conflict (campania_id, producto_id) do update set precio_unico = excluded.precio_unico, orden = excluded.orden;
      insert into rotacion_historial (ciclo, orden, producto_id, cat, ganancia_pct, costo, cotiz, precio, precio_lista, precio_may, stock_al_entrar, dias_parado, motivo)
      values (v_ciclo, v_ord, e.producto_id, e.cat, e.ganancia_pct, e.costo, e.cotiz, e.precio, e.precio_lista, e.precio_may, e.stock, e.dias_parado, 'reemplazo');
      v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || 'Entró ' || regexp_replace(e.nombre, '\s*\|.*$', '') || ' $' || to_char(e.precio, 'FM999G999G999');
      v_cambios := v_cambios + 1;
    end loop;
  end loop;

  if v_cambios > 0 then
    begin
      perform _staff_push(array['admin']::text[], null::bigint[], '♻️ ' || v_tit || ': cambio', left(v_txt, 900), '/belle.html#ofertas');
    exception when others then null;
    end;
  end if;
  return jsonb_build_object('ok', true, 'cambios', v_cambios, 'detalle', v_txt);
end;
$fn$;

-- ── lo que lee el panel ────────────────────────────────────────────────────────────────────────────────
create or replace function public.rotacion_estado()
returns jsonb language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare cfg rotacion_config;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  select * into cfg from rotacion_config where id = 1;
  return jsonb_build_object(
    'config', to_jsonb(cfg),
    'titulo', _rotacion_titulo(cfg.frecuencia, cfg.titulo_manual),
    'titulo_auto', _rotacion_titulo(cfg.frecuencia, null),
    'ciclo', _rotacion_ciclo(cfg.frecuencia, cfg.dia_semana),
    'proximo', _rotacion_proximo(cfg.frecuencia, cfg.dia_semana),
    'plan', (select coalesce(jsonb_agg(jsonb_build_object('cat', rp.cat, 'cantidad', rp.cantidad, 'ganancia_pct', rp.ganancia_pct,
                'disponibles', (select count(*) from _rotacion_candidatos(rp.cat, rp.ganancia_pct, '{}'::bigint[], '{}'::bigint[]))) order by rp.prioridad, rp.cat), '[]'::jsonb)
               from rotacion_plan rp),
    'publicados', (select coalesce(jsonb_agg(jsonb_build_object('producto_id', h.producto_id, 'nombre', p.nombre, 'imagen_url', p.imagen_url, 'cat', h.cat,
                'precio', h.precio, 'precio_lista', h.precio_lista, 'costo', h.costo, 'ganancia_pct', h.ganancia_pct, 'stock_al_entrar', h.stock_al_entrar,
                'stock', p.stock_actual, 'dias_parado', h.dias_parado, 'desde', h.desde, 'motivo', h.motivo,
                'vendidas', (select coalesce(sum(v.cantidad), 0) from ventas v where v.producto_id = h.producto_id and v.created_at >= h.desde
                              and coalesce(v.estado, '') not in ('eliminada', 'eliminada_admin', 'cancelada'))) order by h.orden), '[]'::jsonb)
                     from rotacion_historial h join productos_priv p on p.id = h.producto_id where h.hasta is null),
    'historico', (select jsonb_build_object('ciclos', count(distinct h.ciclo), 'productos', count(distinct h.producto_id)) from rotacion_historial h),
    'otras_campanias', (select coalesce(jsonb_agg(oc.nombre), '[]'::jsonb) from ofertas_campanias oc where oc.activa is not false and coalesce(oc.slug, '') <> 'rotacion'));
end;
$fn$;

-- lo que está parado (para mirar antes de decidir): plata inmovilizada, días sin moverse y si hoy entraría
create or replace function public.rotacion_parados(p_limite int default 120)
returns jsonb language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare v_out jsonb;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  with c as (select coalesce(nullif((select valor from configuracion where clave = 'cotizacion_usd'), '')::numeric, 0) as cotiz),
  cand as (select k.producto_id, k.precio from rotacion_plan rp, lateral _rotacion_candidatos(rp.cat, rp.ganancia_pct, '{}'::bigint[], '{}'::bigint[]) k where rp.cantidad > 0),
  b as (
    select p.id, p.nombre, p.cat, p.stock_actual as stock, p.precio_min_ars as lista,
           case when coalesce(p.costo_ars, 0) > 0 then p.costo_ars else (coalesce(p.costo_ind, 0) + coalesce(p.costo_log, 0)) * c.cotiz end as costo,
           greatest(0, extract(day from now() - greatest(
             coalesce((select max(v.created_at) from ventas v where v.producto_id = p.id and coalesce(v.estado, '') <> 'eliminada'), p.created_at),
             coalesce(p.ultimo_ingreso_at, p.created_at), coalesce(p.reingreso_at, p.created_at), p.created_at)))::int as dias
      from productos_priv p cross join c
     where p.activo is not false and coalesce(p.oculto, false) = false and p.tipo = 'perfume' and coalesce(p.stock_actual, 0) >= 1
  )
  select coalesce(jsonb_agg(to_jsonb(z)), '[]'::jsonb) into v_out from (
    select b.id, b.nombre, b.cat, b.stock, b.dias, round(b.costo) as costo, round(b.costo * b.stock) as capital, b.lista,
           (k.producto_id is not null) as entra, k.precio as precio_oferta,
           (exists (select 1 from rotacion_historial h where h.producto_id = b.id and h.hasta is null)) as publicado
      from b left join cand k on k.producto_id = b.id
     where b.dias >= 30
     order by (b.costo * b.stock * least(b.dias, 180)) desc nulls last
     limit greatest(1, least(coalesce(p_limite, 120), 400))) z;
  return v_out;
end;
$fn$;

-- ── guardar desde el panel (solo admin): configuración + plan, y deja todo consistente ─────────────────
create or replace function public.rotacion_guardar(p jsonb)
returns jsonb language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $fn$
declare cfg rotacion_config; v_camp uuid; x jsonb; v_ciclo date; v_antes rotacion_config;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  p := coalesce(p, '{}'::jsonb);
  select * into v_antes from rotacion_config where id = 1;
  update rotacion_config set
    activa         = coalesce((p ->> 'activa')::boolean, activa),
    frecuencia     = case when p ->> 'frecuencia' in ('diaria', 'semanal', 'mensual') then p ->> 'frecuencia' else frecuencia end,
    dia_semana     = coalesce(nullif(p ->> 'dia_semana', '')::int, dia_semana),
    titulo_manual  = case when p ? 'titulo_manual' then nullif(btrim(left(translate(coalesce(p ->> 'titulo_manual', ''), '<>"''`\', ''), 40)), '') else titulo_manual end,
    tema           = case when coalesce(p ->> 'tema', '') ~ '^[a-z0-9]{1,20}$' then p ->> 'tema' else tema end,
    rebaja_min_pct = coalesce(nullif(p ->> 'rebaja_min_pct', '')::numeric, rebaja_min_pct),
    min_stock      = coalesce(nullif(p ->> 'min_stock', '')::int, min_stock),
    -- ajustes de los temas: solo colores #rrggbb, números, sí / no y nombres de forma (nada que pueda ser código)
    ajustes        = case when jsonb_typeof(p -> 'ajustes') = 'object' and length((p -> 'ajustes')::text) < 40000
                               and (p -> 'ajustes')::text ~ '^[]A-Za-z0-9_#:,.{}" [-]*$' then p -> 'ajustes' else ajustes end,
    marcas_excluidas = case when jsonb_typeof(p -> 'marcas_excluidas') = 'array'
                            then coalesce((select array_agg(upper(btrim(m))) from jsonb_array_elements_text(p -> 'marcas_excluidas') m where btrim(m) <> ''), '{}')
                            else marcas_excluidas end,
    updated_at = now()
  where id = 1;
  if jsonb_typeof(p -> 'plan') = 'array' then
    for x in select * from jsonb_array_elements(p -> 'plan') loop
      update rotacion_plan set cantidad = coalesce(nullif(x ->> 'cantidad', '')::int, cantidad),
                               ganancia_pct = coalesce(nullif(x ->> 'ganancia_pct', '')::numeric, ganancia_pct)
       where cat = x ->> 'cat';
    end loop;
  end if;

  select * into cfg from rotacion_config where id = 1;
  select id into v_camp from ofertas_campanias where slug = 'rotacion';
  if not cfg.activa then
    update rotacion_historial set hasta = now(), salio_por = 'apagado' where hasta is null;
    delete from ofertas_campania_productos where campania_id = v_camp;
    perform _rotacion_sync();
  else
    perform _rotacion_sync();
    v_ciclo := _rotacion_ciclo(cfg.frecuencia, cfg.dia_semana);
    if coalesce((p ->> 'republicar')::boolean, false)
       or not exists (select 1 from rotacion_historial h where h.ciclo = v_ciclo and h.motivo = 'ciclo' and h.hasta is null) then
      perform rotacion_rotar(false, 'panel', true);
    end if;
  end if;
  return rotacion_estado();
end;
$fn$;

revoke all on function public._rotacion_candidatos(text, numeric, bigint[], bigint[]) from public, anon, authenticated;
revoke all on function public._rotacion_elegir(bigint[], bigint[], text, int)         from public, anon, authenticated;
revoke all on function public._rotacion_sync()                                        from public, anon, authenticated;
revoke all on function public.rotacion_tick()                                         from public, anon, authenticated;
revoke all on function public.rotacion_simular(int)                  from public, anon;
revoke all on function public.rotacion_rotar(boolean, text, boolean) from public, anon;
revoke all on function public.rotacion_estado()                      from public, anon;
revoke all on function public.rotacion_parados(int)                  from public, anon;
revoke all on function public.rotacion_guardar(jsonb)                from public, anon;
grant execute on function public.rotacion_simular(int)                  to authenticated;
grant execute on function public.rotacion_rotar(boolean, text, boolean) to authenticated;
grant execute on function public.rotacion_estado()                      to authenticated;
grant execute on function public.rotacion_parados(int)                  to authenticated;
grant execute on function public.rotacion_guardar(jsonb)                to authenticated;

-- el reloj: no hace nada mientras la rotación esté apagada
select cron.unschedule('belle-rotacion-tick') where exists (select 1 from cron.job where jobname = 'belle-rotacion-tick');
select cron.schedule('belle-rotacion-tick', '*/5 * * * *', $cron$select public.rotacion_tick()$cron$);
