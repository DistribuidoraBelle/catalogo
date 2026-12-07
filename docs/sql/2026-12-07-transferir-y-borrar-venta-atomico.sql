-- Las dos operaciones que seguían en pasos sueltos, ahora en UNA transacción (2026-12-07, pedido de Ger)
--
-- 1) TRANSFERIR UN CARRITO A OTRO VENDEDOR (ventas.html › ejecutarTransfer)
--    Antes: si venía de editar un pedido lo cancelaba (1 escritura), después apartaba el stock producto por producto
--    (2 escrituras cada uno, con "deshacer" a mano si faltaba alguno) y recién al final creaba el pedido. Si se cortaba la
--    señal en el medio quedaba stock apartado sin pedido, o el pedido original cancelado sin el nuevo.
--    Ahora usa pedido_crear_atomico (la misma del alta de pedido del 2026-12-05) con tres agregados:
--      · campos de transferencia permitidos: transferida_por_id, transferida_at, con_reserva, reserva_ejecutada, origen,
--        notas_transferencia.
--      · p_pedido._reemplaza = {id, estado}: el pedido que se estaba editando se cancela en la MISMA transacción (con su
--        anotación). Si ya no está en el estado que leyó el panel (otro lo cobró, lo canceló…), no se guarda nada.
--      · ajuste con "exacto": true → si el disponible no alcanza, no se guarda nada (ajustar_stock deja en 0 sin avisar;
--        el panel lo chequeaba antes de apartar, ahora lo chequea la base adentro de la transacción).
--    Las claves que empiezan con "_" no son columnas: se usan y se sacan antes de insertar.
--
-- 2) BORRAR UNA VENTA SUELTA DESDE EL ADMIN (belle.html › adminConfirmarDelVenta)
--    Antes: marcar la venta + devolver stock + anotar el movimiento en 3 escrituras sueltas.
--    Ahora: venta_eliminar_admin(p_venta_id, p_motivo, p_accion) — SOLO admin. p_accion: 'stock' (devuelve el stock y
--    baja el vendido del vendedor de la venta), 'incidencia' (crea el reclamo para revisar) o 'no' (solo la marca).
--    Si la venta ya estaba eliminada, contesta repetida y no toca nada (un doble clic no devuelve el stock dos veces).

create or replace function public.pedido_crear_atomico(p_token text, p_pedido jsonb, p_ajustes jsonb DEFAULT '[]'::jsonb, p_movs jsonb DEFAULT '[]'::jsonb, p_log jsonb DEFAULT NULL::jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'priv'
as $function$
declare
  c_cols constant text[] := array['nro_orden','items','total','estado','confirmado_cobro','vendedor_id','cliente_id',
    'dedicatoria','notas','estado_envio','es_cc','periodo','confirmado_at','cobrado_total','cobrado_parcial',
    'cobrado_at','forma_pago','items_cobrados',
    'transferida_por_id','transferida_at','con_reserva','reserva_ejecutada','origen','notas_transferencia'];
  n_ins int; v_prev jsonb; k text; a jsonb; r jsonb; v_cols text; v_vals text; v_id bigint; v_nro text;
  v_pid bigint; v_sa int; v_stocks jsonb := '[]'::jsonb; v_ad jsonb := '{}'::jsonb; v_per text; v_out jsonb;
  v_rem jsonb; v_rem_id bigint; v_rem_est text; v_d int;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_staff() then
    raise exception 'solo staff';
  end if;
  if p_token is null or length(btrim(p_token)) < 8 then raise exception 'Falta el identificador del pedido'; end if;
  if p_pedido is null or jsonb_typeof(p_pedido) <> 'object' then raise exception 'El pedido vino vacío'; end if;
  if coalesce(p_pedido->>'estado','') not in ('reservado','pendiente','cobrado') then
    raise exception 'Estado de pedido no permitido: %', coalesce(p_pedido->>'estado','(vacío)');
  end if;
  if nullif(btrim(coalesce(p_pedido->>'nro_orden','')), '') is null then raise exception 'Falta el número de orden'; end if;

  delete from pedidos_lotes where created_at < now() - interval '90 days';
  insert into pedidos_lotes(token, vendedor_id) values (p_token, nullif(p_pedido->>'vendedor_id','')::bigint)
  on conflict (token) do nothing;
  get diagnostics n_ins = row_count;
  if n_ins = 0 then
    select resultado into v_prev from pedidos_lotes where token = p_token;
    return coalesce(v_prev, '{}'::jsonb) || jsonb_build_object('ok', true, 'repetida', true);
  end if;

  -- pedido que este reemplaza (transferencia de un pedido que se estaba editando): se cancela acá mismo
  v_rem := p_pedido->'_reemplaza';
  if v_rem is not null and jsonb_typeof(v_rem) = 'object' then
    v_rem_id := nullif(v_rem->>'id','')::bigint;
    if v_rem_id is null then raise exception 'Falta el pedido a reemplazar'; end if;
    select estado into v_rem_est from pedidos_catalogo where id = v_rem_id for update;
    if not found then raise exception 'El pedido original ya no existe'; end if;
    if v_rem_est not in ('reservado','pendiente')
       or (nullif(v_rem->>'estado','') is not null and v_rem_est is distinct from v_rem->>'estado') then
      raise exception 'PEDIDO_CAMBIO: el pedido original cambió (ahora está "%"). No se guardó nada: volvé a abrirlo.', v_rem_est;
    end if;
    update pedidos_catalogo set estado = 'cancelado' where id = v_rem_id;
    insert into pedidos_estados_log(pedido_id, pedido_tabla, estado, nota, usuario)
    values (v_rem_id, 'pedidos_catalogo', 'cancelado',
            coalesce(nullif(v_rem->>'nota',''), 'Reemplazado por transferencia — la reserva pasó al pedido nuevo'),
            coalesce(p_log->>'usuario', 'sistema'));
  end if;

  for k in select jsonb_object_keys(p_pedido) loop
    if left(k, 1) = '_' then continue; end if;
    if not (k = any(c_cols)) then raise exception 'Campo de pedido no permitido: %', k; end if;
    v_cols := concat_ws(', ', v_cols, quote_ident(k));
    v_vals := concat_ws(', ', v_vals, 'r.' || quote_ident(k));
  end loop;
  execute format('insert into pedidos_catalogo(%s) select %s from jsonb_populate_record(null::pedidos_catalogo, $1) r returning id, nro_orden', v_cols, v_vals)
    using p_pedido into v_id, v_nro;

  for a in select * from jsonb_array_elements(coalesce(p_ajustes, '[]'::jsonb)) loop
    v_pid := nullif(a->>'pid','')::bigint;
    if v_pid is null then continue; end if;
    select coalesce(stock_actual,0) into v_sa from productos_priv where id = v_pid for update;
    if not found then raise exception 'Producto #% no encontrado', v_pid; end if;
    v_d := coalesce(nullif(a->>'stock_actual','')::numeric::int, 0);
    if coalesce((a->>'exacto')::boolean, false) and v_d < 0 and v_sa + v_d < 0 then
      raise exception 'Stock insuficiente: % (hay %, se piden %). No se guardó nada.',
        coalesce(nullif(a->>'nombre',''), 'producto #' || v_pid), v_sa, -v_d;
    end if;
    r := public.ajustar_stock(v_pid,
           v_d, coalesce(nullif(a->>'reserva','')::numeric::int, 0),
           coalesce(nullif(a->>'vendido_david','')::numeric::int, 0), coalesce(nullif(a->>'vendido_facu','')::numeric::int, 0),
           0, nullif(a->>'motivo',''));
    if coalesce((r->>'ok')::boolean, false) is not true then
      raise exception 'No se pudo apartar el stock del producto #%: %', v_pid, coalesce(r->>'error','?');
    end if;
    v_stocks := v_stocks || (r || jsonb_build_object('pid', v_pid));
    if v_ad ? v_pid::text then
      v_ad := jsonb_set(v_ad, array[v_pid::text,'d'], to_jsonb((r->>'stock_actual')::int));
    else
      v_ad := v_ad || jsonb_build_object(v_pid::text, jsonb_build_object('a', v_sa, 'd', (r->>'stock_actual')::int));
    end if;
  end loop;

  if jsonb_array_length(coalesce(p_movs, '[]'::jsonb)) > 0 then
    select valor into v_per from configuracion where clave = 'periodo_actual';
    insert into movimientos_stock(producto_id, producto_nombre, tipo, cantidad, stock_antes, stock_despues, motivo, usuario, periodo)
    select nullif(y->>'producto_id','')::bigint, y->>'producto_nombre', coalesce(nullif(y->>'tipo',''),'reserva'),
           coalesce(nullif(y->>'cantidad','')::numeric::int, 0),
           (v_ad->(y->>'producto_id')->>'a')::int, (v_ad->(y->>'producto_id')->>'d')::int,
           y->>'motivo', y->>'usuario', coalesce(nullif(v_per,''), nullif(y->>'periodo',''))
      from jsonb_array_elements(p_movs) y;
  end if;

  if p_log is not null and jsonb_typeof(p_log) = 'object' then
    insert into pedidos_estados_log(pedido_id, pedido_tabla, estado, nota, usuario)
    values (v_id, 'pedidos_catalogo', p_log->>'estado', p_log->>'nota', p_log->>'usuario');
  end if;

  v_out := jsonb_build_object('id', v_id, 'nro_orden', v_nro, 'stocks', v_stocks, 'reemplazado', v_rem_id);
  update pedidos_lotes set pedido_id = v_id, resultado = v_out where token = p_token;
  return v_out || jsonb_build_object('ok', true, 'repetida', false);
end;
$function$;

create or replace function public.venta_eliminar_admin(p_venta_id bigint, p_motivo text default 'Admin', p_accion text default 'no')
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'priv'
as $function$
declare
  v record; v_cant int; v_col text; v_vd int; v_vf int; v_sa int; r jsonb; v_per text; v_mot text; v_rec bigint;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_admin() then
    raise exception 'Solo el administrador puede eliminar ventas';
  end if;
  if coalesce(p_accion,'no') not in ('stock','incidencia','no') then raise exception 'Acción no válida: %', p_accion; end if;
  v_mot := coalesce(nullif(btrim(p_motivo),''), 'Admin');

  select * into v from ventas where id = p_venta_id for update;
  if not found then raise exception 'Venta #% no encontrada', p_venta_id; end if;
  if v.estado in ('eliminada_admin','eliminada','cancelada') then
    return jsonb_build_object('ok', true, 'repetida', true, 'estado', v.estado);
  end if;

  v_cant := greatest(coalesce(v.cantidad,0)::int, 0);
  if p_accion = 'stock' and v.producto_id is not null and v_cant > 0 then
    select coalesce(stock_actual,0), coalesce(vendido_david,0), coalesce(vendido_facu,0) into v_sa, v_vd, v_vf
      from productos_priv where id = v.producto_id for update;
    if not found then raise exception 'Producto #% no encontrado', v.producto_id; end if;
    v_col := case when coalesce(v.vendedor_id,0) = 2 then 'facu' else 'david' end;   -- el vendido de quien hizo la venta
    r := public.ajustar_stock(v.producto_id, v_cant, 0,
           case when v_col = 'david' then -least(v_cant, v_vd) else 0 end,
           case when v_col = 'facu'  then -least(v_cant, v_vf) else 0 end,
           0, 'Venta eliminada admin: ' || v_mot);
    if coalesce((r->>'ok')::boolean, false) is not true then
      raise exception 'No se pudo devolver el stock: %', coalesce(r->>'error','?');
    end if;
    select valor into v_per from configuracion where clave = 'periodo_actual';
    insert into movimientos_stock(producto_id, producto_nombre, tipo, cantidad, stock_antes, stock_despues, motivo, usuario, periodo)
    values (v.producto_id, v.producto_nombre, 'entrada', v_cant, v_sa, (r->>'stock_actual')::int,
            'Venta eliminada admin: ' || v_mot, 'admin', v_per);
  elsif p_accion = 'incidencia' then
    insert into reclamos(vendedor_id, vendedor_nombre, tipo_objeto, objeto_id, objeto_desc, categoria, clase, titulo, descripcion, estado, prioridad)
    values (coalesce(v.vendedor_id, 1), 'Admin', 'venta', v.id,
            coalesce(v.nro_orden || ' · ', '') || coalesce(v.producto_nombre, 'Producto') || ' ×' || coalesce(v.cantidad, 1),
            'stock', 'reclamo', 'Venta eliminada — a revisar', 'Eliminada-incidencia: ' || v_mot, 'pendiente', 'normal')
    returning id into v_rec;
  end if;

  update ventas set estado = 'eliminada_admin', descuento_motivo = v_mot where id = p_venta_id;
  return jsonb_build_object('ok', true, 'repetida', false, 'accion', p_accion,
                            'stock', r, 'reclamo_id', v_rec, 'producto_id', v.producto_id, 'cantidad', v_cant);
end;
$function$;

revoke all on function public.venta_eliminar_admin(bigint, text, text) from public, anon;
grant execute on function public.venta_eliminar_admin(bigint, text, text) to authenticated;
