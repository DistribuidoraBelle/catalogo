-- Navidad 2026 · rotación diaria de las 9 ofertas del árbol (pedido de Ger, 2026-12-06)
--
-- Reglas (tabla navidad_plan, una fila por lugar del árbol; se cambian ahí, no en el código):
--   bolitas  (orden 1 a 5): 2 de categoría 3 (22 % de ganancia), 2 de categoría 2 (24 %), 1 de categoría 1 (25 %)
--   regalos  (orden 6 a 9): 4 de categoría N (20 % de ganancia)
-- Precio = costo en pesos × (1 + ganancia), redondeado para arriba a $500. Costo = el mismo de Reportes:
--   costo_ars si está cargado, si no (costo_ind + costo_log) × configuracion.cotizacion_usd.
-- Qué se elige: dentro de cada categoría, primero lo que nunca se publicó en esta campaña y, de eso, el stock más parado
--   (unidades × días sin venderse, contados desde la última venta o el último ingreso, con tope de 120 días).
--   Sin repetir marca en el mismo día si se puede. Los kits SÍ entran. Quedan afuera: lo que no es perfume (body splash, body mist,
--   cremas, desodorantes sueltos), las marcas Tubbees y Swiss Arabian (Shirley May), productos sin foto, sin costo, con menos de
--   2 unidades o con otra oferta propia vigente.
-- Rebaja mínima (Ger): la oferta tiene que quedar al menos 20 % por debajo del precio de lista; si no, ese producto no se usa.
--   La categoría N es la excepción: entra con cualquier rebaja. Sin tope de unidades por cliente.
-- Todo es NUEVO y aparte: solo escribe en ofertas_campania_productos de la campaña 'navidad' (lo que ya lee y cobra el catálogo,
--   el panel de ventas y el admin) y en navidad_rotacion (el registro). No toca productos, precios ni stock.
-- Dos llaves: la campaña 'navidad' activa Y configuracion.navidad_rotacion = 'on' (queda en 'on': con activar la campaña alcanza).
-- Con cualquiera apagada no hace nada.

create table if not exists public.navidad_plan (
  orden        int primary key,
  cat          text    not null,
  ganancia_pct numeric not null
);
insert into public.navidad_plan (orden, cat, ganancia_pct) values
  (1,'3',22),(2,'3',22),(3,'2',24),(4,'2',24),(5,'1',25),(6,'N',20),(7,'N',20),(8,'N',20),(9,'N',20)
on conflict (orden) do nothing;

create table if not exists public.navidad_rotacion (
  id              bigint generated always as identity primary key,
  fecha           date        not null,              -- día de Argentina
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
  motivo          text        not null default 'diario',   -- diario | reemplazo
  desde           timestamptz not null default now(),
  hasta           timestamptz,                             -- null = sigue publicado
  salio_por       text                                     -- cambio_de_dia | agotado | apagado
);
create index if not exists navidad_rotacion_fecha_idx    on public.navidad_rotacion (fecha);
create index if not exists navidad_rotacion_producto_idx on public.navidad_rotacion (producto_id);
create index if not exists navidad_rotacion_abiertas_idx on public.navidad_rotacion (orden) where hasta is null;

alter table public.navidad_plan     enable row level security;
alter table public.navidad_rotacion enable row level security;
drop policy if exists staff_lee on public.navidad_plan;
drop policy if exists staff_lee on public.navidad_rotacion;
create policy staff_lee on public.navidad_plan     for select to authenticated using ((select public.is_staff()));
create policy staff_lee on public.navidad_rotacion for select to authenticated using ((select public.is_staff()));

insert into public.configuracion (clave, valor)
select 'navidad_rotacion', 'on' where not exists (select 1 from public.configuracion where clave = 'navidad_rotacion');

-- ── Candidatos de una categoría, del más conveniente al menos ─────────────────────────────────────────────────────────
create or replace function public._navidad_candidatos(p_cat text, p_ganancia numeric, p_excluir bigint[], p_usados bigint[])
returns table (producto_id bigint, empresa text, nombre text, costo numeric, cotiz numeric, precio numeric, precio_lista numeric,
               precio_may numeric, stock int, dias_parado int, veces int)
language sql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
  with c as (select coalesce(nullif((select valor from configuracion where clave = 'cotizacion_usd'), '')::numeric, 0) as cotiz),
  b as (
    select p.id, p.empresa, p.nombre, c.cotiz, p.precio_min_ars, p.precio_may_ars, p.stock_actual,
           case when coalesce(p.costo_ars, 0) > 0 then p.costo_ars else (coalesce(p.costo_ind, 0) + coalesce(p.costo_log, 0)) * c.cotiz end as costo,
           greatest(0, extract(day from now() - greatest(
             coalesce((select max(v.created_at) from ventas v where v.producto_id = p.id and coalesce(v.estado, '') <> 'eliminada'), p.created_at),
             coalesce(p.ultimo_ingreso_at, p.created_at), coalesce(p.reingreso_at, p.created_at), p.created_at)))::int as dias,
           (select count(*) from navidad_rotacion r where r.producto_id = p.id)::int
             + (case when p.id = any(coalesce(p_usados, '{}')) then 1 else 0 end) as veces
      from productos_priv p cross join c
     where p.activo is not false and coalesce(p.oculto, false) = false
       and p.tipo = 'perfume' and p.pestana_id in (1, 2)
       and p.cat = p_cat
       and coalesce(p.stock_actual, 0) >= 2
       and p.imagen_url like 'http%'
       and (p.nombre ~* 'kit' or p.nombre !~* '(body|splash|mist|crema|loci[oó]n|desodorante)')
       and upper(coalesce(p.empresa, '')) not in ('TUBBEES', 'SWISS ARABIAN')
       and p.nombre !~* '(tubbees|shirley may)'
       and not (p.id = any(coalesce(p_excluir, '{}')))
       and not exists (select 1 from ofertas o where o.producto_id = p.id and o.activa is not false
                          and (o.fecha_hasta is null or o.fecha_hasta > now()))
  ),
  x as (select b.*, ceil(b.costo * (1 + p_ganancia / 100.0) / 500.0) * 500 as precio from b where b.costo > 0)
  select x.id, x.empresa, x.nombre, round(x.costo, 2), x.cotiz, x.precio, x.precio_min_ars::numeric, x.precio_may_ars::numeric,
         x.stock_actual, x.dias, x.veces
    from x
   where x.precio < x.precio_min_ars
     and (p_cat = 'N' or x.precio <= x.precio_min_ars * 0.80)     -- rebaja mínima del 20 % sobre la lista, salvo categoría N
   order by x.veces asc, (x.stock_actual * least(x.dias, 120)) desc, x.stock_actual desc, x.id;
$$;

-- ── Arma el día: las 9 (o las que haya) según el plan ──────────────────────────────────────────────────────────────────
create or replace function public._navidad_elegir(p_excluir bigint[], p_usados bigint[], p_solo_orden int default null)
returns table (orden int, cat text, ganancia_pct numeric, producto_id bigint, empresa text, nombre text, costo numeric, cotiz numeric,
               precio numeric, precio_lista numeric, precio_may numeric, stock int, dias_parado int, veces int)
language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
declare
  pl record; cand record; v_ids bigint[] := coalesce(p_excluir, '{}'); v_marcas text[] := '{}'; v_ok boolean;
begin
  for pl in select * from navidad_plan np where p_solo_orden is null or np.orden = p_solo_orden order by np.orden loop
    v_ok := false;
    -- primera pasada: sin repetir marca en el día; segunda: lo que haya
    for cand in select * from _navidad_candidatos(pl.cat, pl.ganancia_pct, v_ids, p_usados) loop
      if not (upper(coalesce(cand.empresa, '')) = any(v_marcas)) then v_ok := true; exit; end if;
    end loop;
    if not v_ok then
      select * into cand from _navidad_candidatos(pl.cat, pl.ganancia_pct, v_ids, p_usados) limit 1;
      v_ok := found;
    end if;
    if not v_ok then continue; end if;
    v_ids := v_ids || cand.producto_id; v_marcas := v_marcas || upper(coalesce(cand.empresa, ''));
    orden := pl.orden; cat := pl.cat; ganancia_pct := pl.ganancia_pct; producto_id := cand.producto_id; empresa := cand.empresa;
    nombre := cand.nombre; costo := cand.costo; cotiz := cand.cotiz; precio := cand.precio; precio_lista := cand.precio_lista;
    precio_may := cand.precio_may; stock := cand.stock; dias_parado := cand.dias_parado; veces := cand.veces;
    return next;
  end loop;
end;
$$;

-- ── Vista previa de varios días (no guarda nada) ───────────────────────────────────────────────────────────────────────
create or replace function public.navidad_simular(p_dias int default 3)
returns jsonb
language plpgsql stable security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
declare v_usados bigint[] := '{}'; v_out jsonb := '[]'::jsonb; d int; v_dia jsonb; v_ids bigint[];
begin
  if auth.uid() is not null and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  for d in 1 .. greatest(1, least(coalesce(p_dias, 3), 30)) loop
    select coalesce(jsonb_agg(to_jsonb(e) order by e.orden), '[]'::jsonb), coalesce(array_agg(e.producto_id), '{}')
      into v_dia, v_ids from _navidad_elegir('{}'::bigint[], v_usados) e;
    v_usados := v_usados || v_ids;
    v_out := v_out || jsonb_build_object('dia', d, 'ofertas', v_dia);
  end loop;
  return v_out;
end;
$$;

-- ── Cambio del día ─────────────────────────────────────────────────────────────────────────────────────────────────────
create or replace function public.navidad_rotar(p_dry boolean default true, p_origen text default 'manual', p_forzar boolean default false)
returns jsonb
language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
declare
  v_camp uuid; v_activa boolean; v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_dia jsonb; e record; v_n int := 0; v_txt text := '';
begin
  if auth.uid() is not null and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  select id, activa into v_camp, v_activa from ofertas_campanias where slug = 'navidad';
  if v_camp is null then return jsonb_build_object('ok', false, 'motivo', 'no existe la campaña navidad'); end if;

  if p_dry then
    select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]'::jsonb) into v_dia from _navidad_elegir('{}'::bigint[], '{}'::bigint[]) x;
    return jsonb_build_object('ok', true, 'simulado', true, 'fecha', v_hoy, 'ofertas', v_dia);
  end if;

  if not p_forzar then
    if coalesce(v_activa, false) is not true then return jsonb_build_object('ok', false, 'motivo', 'campaña pausada'); end if;
    if coalesce((select valor from configuracion where clave = 'navidad_rotacion'), 'off') <> 'on' then
      return jsonb_build_object('ok', false, 'motivo', 'rotación apagada'); end if;
    if exists (select 1 from navidad_rotacion where fecha = v_hoy and motivo = 'diario') then
      return jsonb_build_object('ok', false, 'motivo', 'el día ya está armado'); end if;
  end if;

  -- se elige ANTES de sacar lo de ayer: los de ayer cuentan como ya publicados y no vuelven a salir
  drop table if exists _nv_dia;
  create temp table _nv_dia on commit drop as select * from _navidad_elegir('{}'::bigint[], '{}'::bigint[]);
  if (select count(*) from _nv_dia) = 0 then
    return jsonb_build_object('ok', false, 'motivo', 'no hay productos que cumplan las condiciones');
  end if;

  update navidad_rotacion set hasta = now(), salio_por = 'cambio_de_dia' where hasta is null;
  delete from ofertas_campania_productos where campania_id = v_camp;

  for e in select * from _nv_dia order by orden loop
    insert into ofertas_campania_productos (campania_id, producto_id, precio_unico, orden) values (v_camp, e.producto_id, e.precio, e.orden);
    insert into navidad_rotacion (fecha, orden, producto_id, cat, ganancia_pct, costo, cotiz, precio, precio_lista, precio_may, stock_al_entrar, dias_parado, motivo)
    values (v_hoy, e.orden, e.producto_id, e.cat, e.ganancia_pct, e.costo, e.cotiz, e.precio, e.precio_lista, e.precio_may, e.stock, e.dias_parado, 'diario');
    v_n := v_n + 1;
    v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || regexp_replace(e.nombre, '\s*\|.*$', '') || ' $' || to_char(e.precio, 'FM999G999G999');
  end loop;

  begin
    perform _staff_push(array['admin']::text[], null::bigint[], '🎄 Ofertas de Navidad de hoy (' || v_n || ')', left(v_txt, 900), '/belle.html#ofertas');
  exception when others then null;
  end;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.orden), '[]'::jsonb) into v_dia from _nv_dia x;
  return jsonb_build_object('ok', true, 'fecha', v_hoy, 'publicadas', v_n, 'origen', p_origen, 'ofertas', v_dia);
end;
$$;

-- ── Cada minuto: arma el día si falta, saca lo que se agotó y completa los lugares vacíos ─────────────────────────────
create or replace function public.navidad_tick()
returns jsonb
language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
declare
  v_camp uuid; v_activa boolean; v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  r record; e record; pl record; v_cambios int := 0; v_txt text := ''; v_ids bigint[];
begin
  if auth.uid() is not null and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  select id, activa into v_camp, v_activa from ofertas_campanias where slug = 'navidad';
  if v_camp is null or coalesce(v_activa, false) is not true then return jsonb_build_object('ok', false, 'motivo', 'campaña pausada'); end if;
  if coalesce((select valor from configuracion where clave = 'navidad_rotacion'), 'off') <> 'on' then
    return jsonb_build_object('ok', false, 'motivo', 'rotación apagada'); end if;
  -- la oferta de la campaña ya no está vigente (terminó o todavía no empezó): no se arma nada; lo publicado queda cerrado en el registro
  -- (sin esto, el 26/12 entre las 00:00 y las 00:10 —hasta que el mantenimiento apaga la campaña— armaba un "día 26" y avisaba)
  if not exists (select 1 from ofertas o where o.campania_id = v_camp and o.activa is not false
                   and (o.fecha_desde is null or o.fecha_desde <= now()) and (o.fecha_hasta is null or o.fecha_hasta > now())) then
    update navidad_rotacion set hasta = now(), salio_por = 'fin_campania' where hasta is null;
    return jsonb_build_object('ok', false, 'motivo', 'la oferta de la campaña no está vigente');
  end if;

  if not exists (select 1 from navidad_rotacion where fecha = v_hoy and motivo = 'diario') then
    return navidad_rotar(false, 'cron');
  end if;

  -- 1) lo publicado que se quedó sin stock (o se desactivó) sale
  for r in
    select nr.id, nr.producto_id, p.nombre
      from navidad_rotacion nr join productos_priv p on p.id = nr.producto_id
     where nr.hasta is null
       and (coalesce(p.stock_actual, 0) <= 0 or p.activo is false or coalesce(p.oculto, false))
     order by nr.orden
  loop
    update navidad_rotacion set hasta = now(), salio_por = 'agotado' where id = r.id;
    delete from ofertas_campania_productos where campania_id = v_camp and producto_id = r.producto_id;
    v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || 'Se agotó ' || regexp_replace(r.nombre, '\s*\|.*$', '');
    v_cambios := v_cambios + 1;
  end loop;

  -- 2) todo lugar del árbol que quedó vacío se completa con otro de su misma categoría
  for pl in
    select np.orden from navidad_plan np
     where not exists (select 1 from navidad_rotacion nr where nr.hasta is null and nr.orden = np.orden)
     order by np.orden
  loop
    select coalesce(array_agg(nr.producto_id), '{}') into v_ids from navidad_rotacion nr where nr.fecha = v_hoy;
    select * into e from _navidad_elegir(v_ids, '{}'::bigint[], pl.orden) limit 1;
    if found then
      insert into ofertas_campania_productos (campania_id, producto_id, precio_unico, orden) values (v_camp, e.producto_id, e.precio, e.orden)
        on conflict (campania_id, producto_id) do update set precio_unico = excluded.precio_unico, orden = excluded.orden;
      insert into navidad_rotacion (fecha, orden, producto_id, cat, ganancia_pct, costo, cotiz, precio, precio_lista, precio_may, stock_al_entrar, dias_parado, motivo)
      values (v_hoy, e.orden, e.producto_id, e.cat, e.ganancia_pct, e.costo, e.cotiz, e.precio, e.precio_lista, e.precio_may, e.stock, e.dias_parado, 'reemplazo');
      v_txt := v_txt || case when v_txt = '' then '' else ' · ' end || 'Entró ' || regexp_replace(e.nombre, '\s*\|.*$', '') || ' $' || to_char(e.precio, 'FM999G999G999');
      v_cambios := v_cambios + 1;
    end if;
  end loop;

  if v_cambios > 0 then
    begin
      perform _staff_push(array['admin']::text[], null::bigint[], '🎄 Navidad: cambio de oferta', left(v_txt, 900), '/belle.html#ofertas');
    exception when others then null;
    end;
  end if;
  return jsonb_build_object('ok', true, 'cambios', v_cambios, 'detalle', v_txt);
end;
$$;

revoke all on function public._navidad_candidatos(text, numeric, bigint[], bigint[]) from public, anon, authenticated;
revoke all on function public._navidad_elegir(bigint[], bigint[], int)               from public, anon, authenticated;
revoke all on function public.navidad_tick()                                         from public, anon, authenticated;
revoke all on function public.navidad_simular(int)                                   from public, anon;
revoke all on function public.navidad_rotar(boolean, text, boolean)                  from public, anon;
grant execute on function public.navidad_simular(int)                  to authenticated;
grant execute on function public.navidad_rotar(boolean, text, boolean) to authenticated;

-- El reloj: no hace nada mientras la campaña esté pausada.
select cron.unschedule('belle-navidad-tick') where exists (select 1 from cron.job where jobname = 'belle-navidad-tick');
select cron.schedule('belle-navidad-tick', '* * * * *', $cron$select public.navidad_tick()$cron$);
-- Para ver qué saldría sin guardar nada:   select public.navidad_simular(5);
-- Para apagar la rotación sin pausar la campaña:   update configuracion set valor = 'off' where clave = 'navidad_rotacion';
