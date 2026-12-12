-- ════════════════════════════════════════════════════════════════════════════
-- UNIFICAR ÓRDENES DE UN MISMO CLIENTE  (2026-12-12, pedido de Ger)
--
-- El vendedor elige 2 o más pedidos ABIERTOS del mismo cliente y quedan en UNA
-- sola orden "UNI-xxxxxx". Todo en una transacción (todo o nada).
--
-- Cómo queda:
--   · La orden unificada ocupa la fila del pedido MÁS VIEJO (conserva su id y su
--     fecha: la deuda sigue teniendo la antigüedad real). Cambia el número a UNI-…
--   · Los productos se juntan uno debajo del otro, cada uno con "de_orden" (de qué
--     pedido venía). Los precios NO se recalculan: el cliente debe exactamente lo mismo.
--   · pedidos_catalogo.unificado_de = lista de los pedidos que la formaron
--     (número, total, fecha, cantidad de productos). La ven vendedor, admin y cliente.
--   · Las demás filas se BORRAN (no se cancelan: una cancelación le baja el puntaje
--     al cliente y ensucia las estadísticas). Antes se guarda la copia completa de
--     cada una en pedidos_unificaciones.
--   · La mercadería apartada no se toca: son los mismos productos, siguen apartados.
--
-- Qué NO se puede unir (lo decide _pedido_unificable, una sola regla para todos):
--   pedidos de clientes distintos · cobrados / cancelados · con plata a cuenta,
--   productos cobrados, cuotas, pagos aplicados o financiación · transferencias sin
--   mercadería apartada · con comisión especial · de cuenta corriente mezclados con
--   comunes · entregados mezclados con sin entregar · de dos vendedores distintos.
--
-- Funciones:
--   pedidos_unificables(cliente)                     → lista para la pantalla (qué se puede y por qué no)
--   pedidos_unificar(token, ids, guardas, usuario, dry) → une (dry = true: solo muestra cómo quedaría)
-- ════════════════════════════════════════════════════════════════════════════

alter table public.pedidos_catalogo add column if not exists unificado_de jsonb;

create table if not exists public.pedidos_unificaciones (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  pedido_id   bigint not null,      -- la orden unificada (fila del pedido más viejo)
  nro_orden   text   not null,      -- UNI-xxxxxx
  cliente_id  bigint not null,
  vendedor_id bigint,
  usuario     text,
  total       numeric not null,
  origenes    jsonb  not null       -- copia completa de cada pedido original (para auditar o reconstruir)
);
create index if not exists pedidos_unificaciones_pedido_idx  on public.pedidos_unificaciones(pedido_id);
create index if not exists pedidos_unificaciones_cliente_idx on public.pedidos_unificaciones(cliente_id);
alter table public.pedidos_unificaciones enable row level security;
revoke all on public.pedidos_unificaciones from public, anon, authenticated;
grant select on public.pedidos_unificaciones to authenticated;
drop policy if exists pedidos_unificaciones_staff on public.pedidos_unificaciones;
create policy pedidos_unificaciones_staff on public.pedidos_unificaciones
  for select to authenticated using ((select public.is_staff()));

-- ── items de un pedido como arreglo (se guardan como texto JSON o como arreglo) ──
create or replace function public._pedido_items_arr(p_items jsonb)
 returns jsonb language sql immutable
as $fn$
  select case when jsonb_typeof(p_items) = 'array'  then p_items
              when jsonb_typeof(p_items) = 'string' then
                case when left(btrim(p_items #>> '{}'), 1) = '[' then (p_items #>> '{}')::jsonb else '[]'::jsonb end
              else '[]'::jsonb end
$fn$;

-- ── ¿este pedido se puede unir? null = sí; si no, el motivo (texto para mostrar) ──
create or replace function public._pedido_unificable(p public.pedidos_catalogo)
 returns text language plpgsql stable security definer
 set search_path to 'public', 'priv'
as $fn$
begin
  if p.cliente_id is null then return 'no tiene un cliente cargado'; end if;
  if p.estado = 'cobrado' then return 'ya está cobrado'; end if;
  if p.estado = 'cancelado' then return 'está cancelado'; end if;
  if p.estado = 'cobrado_parcial' then return 'ya tiene plata a cuenta'; end if;
  if p.estado not in ('pendiente', 'reservado') then return 'está en estado ' || coalesce(p.estado, '(vacío)'); end if;
  if coalesce(p.confirmado_cobro, false) then return 'ya figura cobrado'; end if;
  if coalesce(p.cobrado_total, 0) > 0 or coalesce(p.cobrado_parcial, 0) > 0 or coalesce(p.sena, 0) > 0 then
    return 'ya tiene plata a cuenta';
  end if;
  if jsonb_array_length(public._pedido_items_arr(p.items_cobrados)) > 0 then return 'ya tiene productos cobrados'; end if;
  if jsonb_array_length(public._pedido_items_arr(p.items)) = 0 then return 'no tiene productos'; end if;
  if exists (select 1 from cc_cuotas c where c.pedido_id = p.id) then return 'tiene cuotas de cuenta corriente'; end if;
  if exists (select 1 from cc_pagos_aplicaciones a where a.pedido_id = p.id) then return 'tiene pagos aplicados'; end if;
  if exists (select 1 from financiaciones f where f.pedido_id = p.id) then return 'está financiado en cuotas'; end if;
  if exists (select 1 from cobros_parciales c where c.pedido_id = p.id) then return 'tiene cobros parciales'; end if;
  if exists (select 1 from cuenta_corriente_movimientos m where m.pedido_id = p.id) then return 'tiene movimientos de cuenta corriente'; end if;
  if coalesce(p.nro_orden, '') <> '' and exists (select 1 from ventas v where v.nro_orden = p.nro_orden) then
    return 'ya tiene ventas registradas';
  end if;
  if p.cc_plan_id is not null or coalesce(p.cc_nro_cuotas, 1) > 1 or coalesce(p.cc_recargo_pct, 0) <> 0
     or p.total_sin_recargo is not null or coalesce(p.cc_recargo_mora, 0) <> 0 or coalesce(p.cc_descuento_aplicado, 0) <> 0 then
    return 'tiene un plan de cuotas';
  end if;
  if p.origen = 'transferencia' and coalesce(p.con_reserva, false) = false then
    return 'es una transferencia sin mercadería apartada';
  end if;
  if coalesce(p.comision_especial, false) or p.comision_modo is not null or p.comision_monto is not null then
    return 'tiene una comisión especial';
  end if;
  return null;
end
$fn$;

-- ── lista para la pantalla: pedidos abiertos del cliente, cuáles se pueden unir y por qué no ──
create or replace function public.pedidos_unificables(p_cliente bigint)
 returns jsonb language plpgsql stable security definer
 set search_path to 'public', 'priv'
as $fn$
declare
  v_admin boolean := true; v_mio integer; r public.pedidos_catalogo; v_m text; v_arr jsonb; v_out jsonb := '[]'::jsonb;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') then
    if not public.is_staff() then raise exception 'No autorizado'; end if;
    v_admin := public.is_admin();
    v_mio   := public.mi_vendedor_id();
  end if;
  if p_cliente is null then raise exception 'Falta el cliente'; end if;
  for r in select * from pedidos_catalogo
            where cliente_id = p_cliente and estado in ('pendiente', 'reservado', 'cobrado_parcial')
            order by created_at, id loop
    v_m := public._pedido_unificable(r);
    if v_m is null and not v_admin and r.vendedor_id is not null and r.vendedor_id is distinct from v_mio then
      v_m := 'es de otro vendedor';
    end if;
    v_arr := public._pedido_items_arr(r.items);
    v_out := v_out || jsonb_build_object(
      'id', r.id, 'nro_orden', r.nro_orden, 'estado', r.estado, 'total', r.total, 'created_at', r.created_at,
      'vendedor_id', r.vendedor_id, 'es_cc', coalesce(r.es_cc, false), 'estado_envio', r.estado_envio,
      'productos', jsonb_array_length(v_arr),
      'unidades', (select coalesce(sum(coalesce(nullif(e->>'qty','')::numeric, 1)), 0) from jsonb_array_elements(v_arr) e),
      'unificado', r.unificado_de is not null,
      'puede', v_m is null, 'motivo', v_m);
  end loop;
  return jsonb_build_object('cliente_id', p_cliente, 'pedidos', v_out);
end
$fn$;

-- ── unir ──
create or replace function public.pedidos_unificar(
  p_token text, p_ids bigint[], p_guardas jsonb default '[]'::jsonb, p_usuario text default null, p_dry boolean default false)
 returns jsonb language plpgsql security definer
 set search_path to 'public', 'priv'
as $fn$
declare
  v_admin boolean := true; v_mio integer;
  v_ids bigint[]; v_n int; r public.pedidos_catalogo; v_m text; g jsonb;
  v_rows public.pedidos_catalogo[] := '{}';
  v_base public.pedidos_catalogo; v_don public.pedidos_catalogo;
  v_otros bigint[] := '{}';
  v_cli bigint; v_vend integer; v_n_vend int; v_n_cc int; v_n_transf int; v_n_ent int;
  v_items jsonb := '[]'::jsonb; v_de jsonb := '[]'::jsonb; v_snap jsonb := '[]'::jsonb; v_arr jsonb;
  v_total numeric := 0; v_desc numeric := 0; v_envio numeric := 0; v_envio_cli numeric := 0; v_tce boolean := false;
  v_notas text; v_dedic text; v_ndesc text; v_nros text[] := '{}'; v_vistas text[] := '{}';
  v_estado text; v_envio_est text; v_forma text; v_n_forma int; v_camp uuid; v_n_camp int; v_venc date;
  v_nro text; v_prev jsonb; v_out jsonb; v_par bigint; v_i int;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') then
    if not public.is_staff() then raise exception 'solo staff'; end if;
    v_admin := public.is_admin();
    v_mio   := public.mi_vendedor_id();
  end if;
  if not coalesce(p_dry, false) and (p_token is null or length(btrim(p_token)) < 8) then
    raise exception 'Falta el identificador de la unificación';
  end if;

  -- la misma unificación mandada dos veces (se cortó la señal y se reintentó): devuelve lo de la primera
  if not coalesce(p_dry, false) then
    select resultado into v_prev from pedidos_lotes where token = p_token;
    if found then return coalesce(v_prev, '{}'::jsonb) || jsonb_build_object('ok', true, 'repetida', true); end if;
  end if;

  select array_agg(distinct x order by x) into v_ids from unnest(coalesce(p_ids, '{}'::bigint[])) x where x is not null;
  v_n := coalesce(array_length(v_ids, 1), 0);
  if v_n < 2 then raise exception 'Elegí al menos dos pedidos para unir'; end if;
  if v_n > 25 then raise exception 'Son demasiados pedidos juntos (máximo 25)'; end if;

  -- se traban las filas (en orden de id: dos unificaciones cruzadas no se bloquean entre sí)
  for r in select * from pedidos_catalogo where id = any(v_ids) order by id for update loop
    v_rows := array_append(v_rows, r);
  end loop;

  -- otro teléfono pudo haberla hecho mientras esperábamos la traba
  if not coalesce(p_dry, false) then
    select resultado into v_prev from pedidos_lotes where token = p_token;
    if found then return coalesce(v_prev, '{}'::jsonb) || jsonb_build_object('ok', true, 'repetida', true); end if;
  end if;

  if coalesce(array_length(v_rows, 1), 0) <> v_n then
    raise exception 'PEDIDO_CAMBIO: alguno de los pedidos ya no existe. No se guardó nada: volvé a abrir la lista.';
  end if;

  -- lo que el panel vio tiene que seguir igual
  for g in select * from jsonb_array_elements(coalesce(p_guardas, '[]'::jsonb)) loop
    select * into r from unnest(v_rows) x where x.id = nullif(g->>'id', '')::bigint;
    if not found then continue; end if;
    if (g ? 'estado' and r.estado is distinct from g->>'estado')
       or (g ? 'total' and coalesce(r.total, 0) <> coalesce(nullif(g->>'total', '')::numeric, 0)) then
      raise exception 'PEDIDO_CAMBIO: el pedido % cambió desde que abriste la lista. No se guardó nada: volvé a abrirla.',
        coalesce(nullif(r.nro_orden, ''), '#' || r.id);
    end if;
  end loop;

  -- cada pedido por separado
  foreach r in array v_rows loop
    v_m := public._pedido_unificable(r);
    if v_m is not null then
      raise exception 'El pedido % no se puede unir: %.', coalesce(nullif(r.nro_orden, ''), '#' || r.id), v_m;
    end if;
    if not v_admin and r.vendedor_id is not null and r.vendedor_id is distinct from v_mio then
      raise exception 'El pedido % es de otro vendedor.', coalesce(nullif(r.nro_orden, ''), '#' || r.id);
    end if;
  end loop;

  -- el conjunto
  select count(distinct x.cliente_id), min(x.cliente_id),
         count(distinct x.vendedor_id) filter (where x.vendedor_id is not null), min(x.vendedor_id),
         count(distinct coalesce(x.es_cc, false)),
         count(distinct coalesce(x.transferida_por_id, 0)),
         count(distinct (x.estado_envio is not distinct from 'entregado')),
         count(distinct coalesce(x.forma_pago, '')), min(x.forma_pago),
         count(distinct coalesce(x.campania_id::text, '')), min(x.campania_id::text)::uuid,
         min(x.cc_fecha_vencimiento)
    into v_i, v_cli, v_n_vend, v_vend, v_n_cc, v_n_transf, v_n_ent, v_n_forma, v_forma, v_n_camp, v_camp, v_venc
    from unnest(v_rows) x;
  if v_i <> 1 then raise exception 'Solo se pueden unir pedidos del MISMO cliente.'; end if;
  if v_n_vend > 1 then raise exception 'Los pedidos son de vendedores distintos: no se pueden unir.'; end if;
  if v_n_cc > 1 then raise exception 'No se pueden unir pedidos de cuenta corriente con pedidos comunes.'; end if;
  if v_n_transf > 1 then raise exception 'No se pueden unir pedidos transferidos por otro vendedor con pedidos propios.'; end if;
  if v_n_ent > 1 then raise exception 'No se puede unir un pedido ya entregado con uno sin entregar.'; end if;
  if v_n_forma > 1 then v_forma := null; end if;
  if v_n_camp > 1 then v_camp := null; end if;
  if v_vend is null and not v_admin then v_vend := v_mio; end if;

  -- base = el más viejo (conserva id y fecha)
  select * into v_base from unnest(v_rows) x order by x.created_at, x.id limit 1;
  -- datos de entrega: los del pedido más nuevo que tenga dirección o entrega a domicilio
  select * into v_don from unnest(v_rows) x
   where x.direccion_entrega_texto is not null or x.direccion_id is not null or x.direccion_entrega_id is not null
      or coalesce(x.modo_entrega, 'vendedor') <> 'vendedor'
   order by x.created_at desc, x.id desc limit 1;
  if not found then v_don := v_base; end if;

  -- se arma la orden nueva, del pedido más viejo al más nuevo
  for r in select * from unnest(v_rows) x order by x.created_at, x.id loop
    v_arr := public._pedido_items_arr(r.items);
    select coalesce(jsonb_agg(case when e ? 'de_orden' then e
                                   else e || jsonb_build_object('de_orden', coalesce(nullif(r.nro_orden, ''), '#' || r.id)) end
                              order by ord), '[]'::jsonb)
      into v_arr from jsonb_array_elements(v_arr) with ordinality as t(e, ord);
    v_items := v_items || v_arr;
    v_total := v_total + coalesce(r.total, 0);
    v_desc  := v_desc  + coalesce(r.descuento, 0);
    v_envio := v_envio + coalesce(r.costo_envio, 0);
    -- el envío que asume la empresa (envio_paga = 'empresa') no entra en lo que debe el cliente
    if r.envio_paga is distinct from 'empresa' then v_envio_cli := v_envio_cli + coalesce(r.costo_envio, 0); end if;
    v_tce   := v_tce or r.total_con_envio is not null;
    v_nros  := v_nros || coalesce(nullif(r.nro_orden, ''), '#' || r.id);
    -- las notas se juntan sin repetir (casi siempre son todas "Cliente: … | Tel: …")
    if nullif(btrim(coalesce(r.notas, '')), '') is not null and not (btrim(r.notas) = any(v_vistas)) then
      v_vistas := v_vistas || btrim(r.notas);
      v_notas := concat_ws(' · ', v_notas, btrim(r.notas));
    end if;
    if nullif(btrim(coalesce(r.dedicatoria, '')), '') is not null then
      v_dedic := concat_ws(' · ', v_dedic, btrim(r.dedicatoria));
    end if;
    if nullif(btrim(coalesce(r.notas_descuento, '')), '') is not null then
      v_ndesc := concat_ws(' · ', v_ndesc, btrim(r.notas_descuento));
    end if;
    -- si uno de los que se unen ya era una orden unificada, se listan sus pedidos de origen (no ella)
    if r.unificado_de is not null and jsonb_typeof(r.unificado_de) = 'array' and jsonb_array_length(r.unificado_de) > 0 then
      v_de := v_de || r.unificado_de;
    else
      v_de := v_de || jsonb_build_object(
        'id', r.id, 'nro_orden', coalesce(nullif(r.nro_orden, ''), '#' || r.id), 'total', coalesce(r.total, 0),
        'fecha', r.created_at, 'productos', jsonb_array_length(v_arr),
        'unidades', (select coalesce(sum(coalesce(nullif(e->>'qty','')::numeric, 1)), 0) from jsonb_array_elements(v_arr) e));
    end if;
    v_snap := v_snap || to_jsonb(r);
    if r.id <> v_base.id then v_otros := v_otros || r.id; end if;
  end loop;

  v_estado := case when exists (select 1 from unnest(v_rows) x where x.estado = 'reservado') then 'reservado' else 'pendiente' end;
  -- estado de la entrega: el menos avanzado (si todos estaban entregados, queda entregado)
  select case min(case coalesce(x.estado_envio, 'pendiente') when 'entregado' then 2 when 'en_preparacion' then 1 else 0 end)
           when 2 then 'entregado' when 1 then 'en_preparacion' else 'pendiente' end
    into v_envio_est from unnest(v_rows) x;

  v_out := jsonb_build_object(
    'ok', true, 'cliente_id', v_cli, 'pedido_id', v_base.id, 'total', v_total, 'cantidad', v_n,
    'productos', jsonb_array_length(v_items), 'origenes', to_jsonb(v_nros), 'estado', v_estado, 'vendedor_id', v_vend);
  if coalesce(p_dry, false) then return v_out || jsonb_build_object('dry', true); end if;

  -- número UNI-xxxxxx que no exista
  for v_i in 1..40 loop
    v_nro := 'UNI-' || (100000 + floor(random() * 900000))::int::text;
    exit when not exists (select 1 from pedidos_catalogo where nro_orden = v_nro)
          and not exists (select 1 from pedidos_unificaciones where nro_orden = v_nro);
    v_nro := null;
  end loop;
  if v_nro is null then raise exception 'No se pudo generar el número de la orden unificada. Probá de nuevo.'; end if;

  insert into pedidos_lotes(token, vendedor_id, pedido_id) values (p_token, v_vend, v_base.id);

  -- copia completa de los originales
  insert into pedidos_unificaciones(pedido_id, nro_orden, cliente_id, vendedor_id, usuario, total, origenes)
  values (v_base.id, v_nro, v_cli, v_vend, coalesce(nullif(btrim(p_usuario), ''), 'sistema'), v_total, v_snap);

  -- lo que colgaba de los pedidos que se van, pasa a la orden unificada
  update pedidos_estados_log l
     set pedido_id = v_base.id,
         nota = left('[' || coalesce((select nullif(x.nro_orden, '') from unnest(v_rows) x where x.id = l.pedido_id), '#' || l.pedido_id) || '] ' || coalesce(l.nota, ''), 2000)
   where l.pedido_tabla = 'pedidos_catalogo' and l.pedido_id = any(v_otros);
  update agenda_eventos set pedido_id = v_base.id where pedido_id = any(v_otros);
  update cobranza_comunicaciones set pedido_id = v_base.id where pedido_id = any(v_otros);
  update resenas_productos set pedido_id = v_base.id where pedido_id = any(v_otros);
  -- rutas: una sola parada por ruta para la orden unificada
  delete from rutas_paradas rp
   where rp.pedido_tabla = 'pedidos_catalogo' and rp.pedido_id = any(v_otros)
     and exists (select 1 from rutas_paradas b where b.ruta_id = rp.ruta_id and b.pedido_tabla = 'pedidos_catalogo'
                    and (b.pedido_id = v_base.id or (b.pedido_id = any(v_otros) and b.id < rp.id)));
  update rutas_paradas set pedido_id = v_base.id
   where pedido_tabla = 'pedidos_catalogo' and pedido_id = any(v_otros);
  select rp.id into v_par from rutas_paradas rp
   where rp.pedido_tabla = 'pedidos_catalogo' and rp.pedido_id = v_base.id and rp.estado = 'pendiente'
   order by rp.id desc limit 1;
  update rutas_borradores b
     set pedidos_ids = (select coalesce(array_agg(distinct y), '{}'::int[])
                          from (select case when x = any(v_otros) then v_base.id::int else x end as y from unnest(b.pedidos_ids) x) q)
   where b.pedidos_ids && (select array_agg(o::int) from unnest(v_otros) o);

  -- la orden unificada (fila del pedido más viejo)
  update pedidos_catalogo set
    nro_orden = v_nro,
    items = v_items,
    total = v_total::int,
    descuento = v_desc,
    notas_descuento = v_ndesc,
    costo_envio = case when v_envio_cli > 0 then v_envio_cli else v_envio end,
    envio_paga = case when v_envio > 0 and v_envio_cli = 0 then 'empresa' else null end,
    total_con_envio = case when v_tce then v_total + v_envio_cli else null end,
    estado = v_estado,
    estado_envio = v_envio_est,
    vendedor_id = v_vend,
    notas = coalesce(v_notas, ''),
    dedicatoria = v_dedic,
    forma_pago = v_forma,
    campania_id = v_camp,
    cc_fecha_vencimiento = v_venc,
    items_cobrados = '[]'::jsonb, cobrado_parcial = 0, cobrado_total = 0,
    modo_entrega = v_don.modo_entrega,
    direccion_entrega_id = v_don.direccion_entrega_id,
    direccion_entrega_texto = v_don.direccion_entrega_texto,
    direccion_entrega_lat = v_don.direccion_entrega_lat,
    direccion_entrega_lng = v_don.direccion_entrega_lng,
    direccion_entrega_referencias = v_don.direccion_entrega_referencias,
    direccion_id = v_don.direccion_id,
    envio_zona_id = v_don.envio_zona_id,
    distancia_km = v_don.distancia_km,
    envio_a_confirmar = (select bool_or(coalesce(x.envio_a_confirmar, false)) from unnest(v_rows) x),
    ruta_parada_id = coalesce(v_par, v_base.ruta_parada_id),
    entregado_at = case when v_envio_est = 'entregado' then (select max(x.entregado_at) from unnest(v_rows) x) else null end,
    unificado_de = v_de
  where id = v_base.id;

  delete from pedidos_catalogo where id = any(v_otros);

  insert into pedidos_estados_log(pedido_id, pedido_tabla, estado, nota, usuario)
  values (v_base.id, 'pedidos_catalogo', 'unificado',
          left('Se unieron ' || v_n || ' pedidos (' || array_to_string(v_nros, ' + ') || ') en ' || v_nro, 2000),
          coalesce(nullif(btrim(p_usuario), ''), 'sistema'));

  v_out := v_out || jsonb_build_object('nro_orden', v_nro);
  update pedidos_lotes set resultado = v_out where token = p_token;
  return v_out;
end
$fn$;

revoke all on function public._pedido_items_arr(jsonb) from public, anon;
revoke all on function public._pedido_unificable(public.pedidos_catalogo) from public, anon, authenticated;
revoke all on function public.pedidos_unificables(bigint) from public, anon;
revoke all on function public.pedidos_unificar(text, bigint[], jsonb, text, boolean) from public, anon;
grant execute on function public._pedido_items_arr(jsonb) to authenticated, service_role;
grant execute on function public.pedidos_unificables(bigint) to authenticated, service_role;
grant execute on function public.pedidos_unificar(text, bigint[], jsonb, text, boolean) to authenticated, service_role;
