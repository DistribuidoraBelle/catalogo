-- ESTADO: APLICADO el 2026-12-05 (migración cobro_atomico_2026_12_05) y probado en seco como David
--   (cobro completo, reintento sin duplicar, pedido que cambió, campo no permitido, falla a mitad, cuotas y saldo).
-- AGREGADOS del mismo día (anular cobro, cuotas de financiación, encargo con seña): ver
--   2026-12-05-cobro-atomico-extras.sql. En la base, cobro_atomico llama además a _cobro_pre(p_lote) después de
--   las guardas y a _cobro_post(p_lote) antes de devolver el resultado (ese archivo hace el enganche).
-- ═══════════════════════════════════════════════════════════════════════════
-- COBROS EN UN SOLO PASO (2026-12-05)
--
-- Antes: cobrar un pedido eran 5 a 15 escrituras sueltas desde el teléfono (pago, aplicación,
-- cuotas, ventas, stock, estado del pedido). Si se cortaba la señal o la app pasaba a segundo
-- plano a mitad de camino, quedaba un cobro a medias (pedido "cobrado" sin ventas, reservas sin
-- soltar, ventas duplicadas al reintentar).
--
-- Ahora: la app arma el lote completo (mismas reglas de siempre, las calcula el panel) y lo manda
-- en UNA llamada a cobro_atomico(token, lote). Todo o nada, y con identificador: el mismo cobro
-- reintentado devuelve el resultado anterior y no duplica.
--
-- Es todo NUEVO y aparte: una tabla y dos funciones. No cambia nada de lo existente.
--
-- Lote (todas las claves son opcionales):
--   guardas:      [{pedido_id, items_cobrados?, cobrado?, total?}]  lo que la app leyó; si el pedido
--                 cambió desde entonces (otro dispositivo cobró, se editó, se canceló) NO se guarda nada
--   pago:         {cliente_id, monto, forma_pago, fecha, vendedor_id, registrado_por, nota, saldo_a_favor}
--   aplicaciones: [{pedido_id, monto_aplicado, cubrio_pedido_completo}]   → se cuelgan del pago
--   ventas / ajustes / movs: igual que venta_directa_atomica
--   cuotas:       [{id, patch}]      cc_cuotas (monto_pagado, estado, fecha_pago, updated_at)
--   pedidos:      [{id, patch}]      pedidos_catalogo (solo los campos de cobro / entrega)
--   saldos:       [{cliente_id, delta}]   saldo a favor del cliente
--   logs:         [{pedido_id, estado, nota, usuario}]   pedidos_estados_log
-- ═══════════════════════════════════════════════════════════════════════════

create table if not exists public.cobros_lotes (
  token       text primary key,
  vendedor_id bigint,
  pedido_id   bigint,
  resultado   jsonb,
  created_at  timestamptz not null default now()
);
alter table public.cobros_lotes enable row level security;   -- sin políticas: solo la toca la función
comment on table public.cobros_lotes is 'Identificador de cada cobro mandado por cobro_atomico: evita duplicar si se reintenta.';

-- items_cobrados puede estar guardado como arreglo o como texto con el arreglo adentro: lo deja en arreglo
create or replace function public._cobro_arr(x jsonb) returns jsonb
language plpgsql immutable as $$
declare v jsonb := x; i int := 0;
begin
  while v is not null and jsonb_typeof(v) = 'string' and i < 3 loop
    begin
      v := nullif(v #>> '{}', '')::jsonb;
    exception when others then
      return '[]'::jsonb;
    end;
    i := i + 1;
  end loop;
  if v is null or jsonb_typeof(v) <> 'array' then return '[]'::jsonb; end if;
  return v;
end $$;

create or replace function public.cobro_atomico(p_token text, p_lote jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  c_ped constant text[] := array['estado','cobrado_parcial','cobrado_total','cobrado_at','items_cobrados',
    'confirmado_cobro','confirmado_at','periodo','vendedor_id','transferida_por_id','transferida_at',
    'forma_pago','estado_envio','entregado_at'];
  c_cuo constant text[] := array['monto_pagado','estado','fecha_pago','updated_at'];
  n_ins int; v_prev jsonb; g jsonb; a jsonb; x jsonb; r jsonb; k text;
  v_ped pedidos_catalogo%rowtype; v_pago_id bigint; v_ids bigint[]; v_sets text;
  v_pid bigint; v_sa int; v_res int; v_ds int; v_dr int; v_vd int; v_vf int; v_dv int; v_q int;
  v_stocks jsonb := '[]'::jsonb; v_ad jsonb := '{}'::jsonb; v_per text; v_out jsonb;
  v_ref text; v_cob numeric; v_n int;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_staff() then
    raise exception 'solo staff';
  end if;
  if p_token is null or length(btrim(p_token)) < 8 then raise exception 'Falta el identificador del cobro'; end if;
  if p_lote is null or jsonb_typeof(p_lote) <> 'object' then raise exception 'El cobro vino vacío'; end if;

  -- ¿este mismo cobro ya entró? (reintento tras un corte, doble toque) → resultado anterior, sin duplicar
  delete from cobros_lotes where created_at < now() - interval '90 days';
  insert into cobros_lotes(token, vendedor_id, pedido_id)
  values (p_token, nullif(p_lote->>'vendedor_id','')::bigint, nullif(p_lote->>'pedido_id','')::bigint)
  on conflict (token) do nothing;
  get diagnostics n_ins = row_count;
  if n_ins = 0 then
    select resultado into v_prev from cobros_lotes where token = p_token;
    return coalesce(v_prev, '{}'::jsonb) || jsonb_build_object('ok', true, 'repetida', true);
  end if;

  -- 0) el pedido tiene que estar como lo leyó la app (se bloquea la fila hasta terminar)
  for g in select * from jsonb_array_elements(coalesce(p_lote->'guardas', '[]'::jsonb)) loop
    select * into v_ped from pedidos_catalogo where id = nullif(g->>'pedido_id','')::bigint for update;
    if not found then raise exception 'PEDIDO_CAMBIO: el pedido #% ya no existe', g->>'pedido_id'; end if;
    v_ref := coalesce(v_ped.nro_orden, '#'||v_ped.id);
    if v_ped.estado = 'cancelado' then
      raise exception 'PEDIDO_CAMBIO: el pedido % está cancelado', v_ref;
    end if;
    if g ? 'items_cobrados' and public._cobro_arr(v_ped.items_cobrados) <> public._cobro_arr(g->'items_cobrados') then
      raise exception 'PEDIDO_CAMBIO: el pedido % cambió mientras lo cobrabas (ya tiene otros productos cobrados). Abrilo de nuevo.', v_ref;
    end if;
    if g ? 'cobrado' then
      v_cob := greatest(coalesce(v_ped.cobrado_parcial,0), coalesce(v_ped.cobrado_total,0));
      if abs(v_cob - coalesce(nullif(g->>'cobrado','')::numeric, 0)) > 0.5 then
        raise exception 'PEDIDO_CAMBIO: el pedido % ya tiene otro cobro registrado. Abrilo de nuevo.', v_ref;
      end if;
    end if;
    if g ? 'total' and abs(coalesce(v_ped.total,0) - coalesce(nullif(g->>'total','')::numeric, 0)) > 0.5 then
      raise exception 'PEDIDO_CAMBIO: el pedido % fue editado (cambió el total). Abrilo de nuevo.', v_ref;
    end if;
  end loop;

  -- 1) el pago
  x := p_lote->'pago';
  if x is not null and jsonb_typeof(x) = 'object' then
    insert into cc_pagos(cliente_id, monto, forma_pago, fecha, vendedor_id, registrado_por, nota, saldo_a_favor)
    values (nullif(x->>'cliente_id','')::bigint, coalesce(nullif(x->>'monto','')::numeric, 0),
            coalesce(nullif(x->>'forma_pago',''), 'efectivo'),
            coalesce(nullif(x->>'fecha','')::date, (now() at time zone 'America/Argentina/Buenos_Aires')::date),
            nullif(x->>'vendedor_id','')::int, x->>'registrado_por', x->>'nota',
            coalesce(nullif(x->>'saldo_a_favor','')::numeric, 0))
    returning id into v_pago_id;
  end if;

  -- 2) a qué pedidos se aplica
  if jsonb_array_length(coalesce(p_lote->'aplicaciones', '[]'::jsonb)) > 0 then
    if v_pago_id is null then raise exception 'Hay aplicaciones pero falta el pago'; end if;
    insert into cc_pagos_aplicaciones(pago_id, pedido_id, monto_aplicado, cubrio_pedido_completo)
    select v_pago_id, nullif(y->>'pedido_id','')::bigint, coalesce(nullif(y->>'monto_aplicado','')::numeric, 0),
           coalesce((y->>'cubrio_pedido_completo')::boolean, false)
      from jsonb_array_elements(p_lote->'aplicaciones') y;
  end if;

  -- 3) ventas (el período y el costo los completan los triggers de ventas)
  if jsonb_array_length(coalesce(p_lote->'ventas', '[]'::jsonb)) > 0 then
    with ins as (
      insert into ventas(vendedor_id, producto_id, combo_id, producto_nombre, cantidad, precio_unitario, segmento, total,
                         periodo, estado, forma_cobro, origen, descuento, descuento_motivo, nro_orden)
      select nullif(y->>'vendedor_id','')::bigint, nullif(y->>'producto_id','')::bigint, nullif(y->>'combo_id','')::bigint,
             coalesce(y->>'producto_nombre',''), coalesce(nullif(y->>'cantidad','')::numeric::int, 1),
             coalesce(round(nullif(y->>'precio_unitario','')::numeric)::int, 0), coalesce(y->>'segmento',''),
             coalesce(round(nullif(y->>'total','')::numeric)::int, 0), coalesce(y->>'periodo',''),
             coalesce(nullif(y->>'estado',''),'confirmada'), coalesce(nullif(y->>'forma_cobro',''),'efectivo'),
             coalesce(nullif(y->>'origen',''),'vendedor'), coalesce(round(nullif(y->>'descuento','')::numeric)::int, 0),
             coalesce(y->>'descuento_motivo',''), coalesce(y->>'nro_orden','')
        from jsonb_array_elements(p_lote->'ventas') y
      returning id)
    select array_agg(id) into v_ids from ins;
  end if;

  -- 4) stock: {pid, stock_actual, reserva, vendido_david, vendido_facu, en_viaje, motivo} o {pid, desde_reserva:N}
  for a in select * from jsonb_array_elements(coalesce(p_lote->'ajustes', '[]'::jsonb)) loop
    v_pid := nullif(a->>'pid','')::bigint;
    if v_pid is null then continue; end if;
    select coalesce(stock_actual,0), coalesce(reserva,0) into v_sa, v_res from productos_priv where id = v_pid for update;
    if not found then raise exception 'Producto #% no encontrado', v_pid; end if;
    v_ds := coalesce(nullif(a->>'stock_actual','')::numeric::int, 0);
    v_dr := coalesce(nullif(a->>'reserva','')::numeric::int, 0);
    v_vd := coalesce(nullif(a->>'vendido_david','')::numeric::int, 0);
    v_vf := coalesce(nullif(a->>'vendido_facu','')::numeric::int, 0);
    v_dv := coalesce(nullif(a->>'en_viaje','')::numeric::int, 0);
    v_q  := coalesce(nullif(a->>'desde_reserva','')::numeric::int, 0);
    if v_q > 0 then
      v_dr := -least(v_q, v_res);
      v_ds := -(v_q - least(v_q, v_res));
    end if;
    r := public.ajustar_stock(v_pid, v_ds, v_dr, v_vd, v_vf, v_dv, nullif(a->>'motivo',''));
    if coalesce((r->>'ok')::boolean, false) is not true then
      raise exception 'No se pudo ajustar el stock del producto #%: %', v_pid, coalesce(r->>'error','?');
    end if;
    v_stocks := v_stocks || (r || jsonb_build_object('pid', v_pid));
    if v_ad ? v_pid::text then
      v_ad := jsonb_set(v_ad, array[v_pid::text,'d'], to_jsonb((r->>'stock_actual')::int));
    else
      v_ad := v_ad || jsonb_build_object(v_pid::text, jsonb_build_object('a', v_sa, 'd', (r->>'stock_actual')::int));
    end if;
  end loop;

  -- 5) anotaciones descriptivas de stock
  if jsonb_array_length(coalesce(p_lote->'movs', '[]'::jsonb)) > 0 then
    select valor into v_per from configuracion where clave = 'periodo_actual';
    insert into movimientos_stock(producto_id, producto_nombre, tipo, cantidad, stock_antes, stock_despues, motivo, usuario, periodo)
    select nullif(y->>'producto_id','')::bigint, y->>'producto_nombre', coalesce(nullif(y->>'tipo',''),'venta'),
           coalesce(nullif(y->>'cantidad','')::numeric::int, 0),
           (v_ad->(y->>'producto_id')->>'a')::int, (v_ad->(y->>'producto_id')->>'d')::int,
           y->>'motivo', y->>'usuario', coalesce(nullif(v_per,''), nullif(y->>'periodo',''))
      from jsonb_array_elements(p_lote->'movs') y;
  end if;

  -- 6) cuotas
  for x in select * from jsonb_array_elements(coalesce(p_lote->'cuotas', '[]'::jsonb)) loop
    v_sets := null;
    for k in select jsonb_object_keys(coalesce(x->'patch', '{}'::jsonb)) loop
      if not (k = any(c_cuo)) then raise exception 'Campo de cuota no permitido: %', k; end if;
      v_sets := concat_ws(', ', v_sets, format('%I = r.%I', k, k));
    end loop;
    if v_sets is not null then
      execute format('update cc_cuotas c set %s from jsonb_populate_record(null::cc_cuotas, $1) r where c.id = $2', v_sets)
        using x->'patch', nullif(x->>'id','')::bigint;
      get diagnostics v_n = row_count;
      if v_n = 0 then raise exception 'La cuota #% no existe', x->>'id'; end if;
    end if;
  end loop;

  -- 7) pedidos (en el orden en que vienen)
  for x in select * from jsonb_array_elements(coalesce(p_lote->'pedidos', '[]'::jsonb)) loop
    v_sets := null;
    for k in select jsonb_object_keys(coalesce(x->'patch', '{}'::jsonb)) loop
      if not (k = any(c_ped)) then raise exception 'Campo de pedido no permitido: %', k; end if;
      v_sets := concat_ws(', ', v_sets, format('%I = r.%I', k, k));
    end loop;
    if v_sets is not null then
      execute format('update pedidos_catalogo p set %s from jsonb_populate_record(null::pedidos_catalogo, $1) r where p.id = $2', v_sets)
        using x->'patch', nullif(x->>'id','')::bigint;
      get diagnostics v_n = row_count;
      if v_n = 0 then raise exception 'El pedido #% no existe', x->>'id'; end if;
    end if;
  end loop;

  -- 8) saldo a favor del cliente
  for x in select * from jsonb_array_elements(coalesce(p_lote->'saldos', '[]'::jsonb)) loop
    r := public.sumar_saldo_cc(nullif(x->>'cliente_id','')::bigint, coalesce(nullif(x->>'delta','')::numeric, 0));
    if coalesce((r->>'ok')::boolean, false) is not true then
      raise exception 'No se pudo actualizar el saldo del cliente #%', x->>'cliente_id';
    end if;
  end loop;

  -- 9) historial del pedido
  if jsonb_array_length(coalesce(p_lote->'logs', '[]'::jsonb)) > 0 then
    insert into pedidos_estados_log(pedido_id, pedido_tabla, estado, nota, usuario)
    select nullif(y->>'pedido_id','')::bigint, coalesce(nullif(y->>'pedido_tabla',''), 'pedidos_catalogo'),
           y->>'estado', y->>'nota', y->>'usuario'
      from jsonb_array_elements(p_lote->'logs') y;
  end if;

  v_out := jsonb_build_object('pago_id', v_pago_id, 'ventas_ids', to_jsonb(coalesce(v_ids, '{}'::bigint[])), 'stocks', v_stocks);
  update cobros_lotes set resultado = v_out where token = p_token;
  return v_out || jsonb_build_object('ok', true, 'repetida', false);
end;
$function$;

revoke all on function public.cobro_atomico(text, jsonb) from public, anon;
grant execute on function public.cobro_atomico(text, jsonb) to authenticated, service_role;
revoke all on function public._cobro_arr(jsonb) from public, anon;
grant execute on function public._cobro_arr(jsonb) to authenticated, service_role;
