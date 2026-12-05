-- ═══════════════════════════════════════════════════════════════════════════
-- ALTA DE PEDIDO EN UN SOLO PASO (2026-12-05)
--
-- Antes: reservar un pedido desde el panel de ventas era crear el pedido y después, producto por producto,
-- apartar el stock y anotar el movimiento (2 escrituras por producto: un pedido de 20 renglones = 41 llamadas
-- desde el teléfono). Si se cortaba a mitad quedaba "el pedido se guardó pero NO se pudo apartar todo el stock".
--
-- Ahora: el panel arma todo (mismas reglas de siempre) y lo manda en UNA llamada a
--   pedido_crear_atomico(token, pedido, ajustes, movs, log)
-- El pedido, el stock apartado, las anotaciones y el historial van juntos o no va nada. Con identificador:
-- el mismo pedido reintentado (corte de señal, doble toque) devuelve el que ya se creó y no duplica.
--
-- Es todo NUEVO y aparte (una tabla y una función). Editar un pedido ya era así (pedido_editar_atomico).
--   pedido:  la fila de pedidos_catalogo (solo los campos de la lista c_cols)
--   ajustes: [{pid, stock_actual, reserva, vendido_david, vendido_facu, motivo}]   (cambios, no valores)
--   movs:    [{producto_id, producto_nombre, tipo, cantidad, motivo, usuario, periodo}]
--   log:     {estado, nota, usuario}   (opcional) → pedidos_estados_log del pedido nuevo
-- Devuelve {ok, id, nro_orden, stocks, repetida}.
-- ═══════════════════════════════════════════════════════════════════════════

create table if not exists public.pedidos_lotes (
  token       text primary key,
  vendedor_id bigint,
  pedido_id   bigint,
  resultado   jsonb,
  created_at  timestamptz not null default now()
);
alter table public.pedidos_lotes enable row level security;   -- sin políticas: solo la toca la función
comment on table public.pedidos_lotes is 'Identificador de cada pedido creado por pedido_crear_atomico: evita duplicar si se reintenta.';

create or replace function public.pedido_crear_atomico(p_token text, p_pedido jsonb, p_ajustes jsonb default '[]'::jsonb,
                                                       p_movs jsonb default '[]'::jsonb, p_log jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  c_cols constant text[] := array['nro_orden','items','total','estado','confirmado_cobro','vendedor_id','cliente_id',
    'dedicatoria','notas','estado_envio','es_cc','periodo','confirmado_at','cobrado_total','cobrado_parcial',
    'cobrado_at','forma_pago','items_cobrados'];
  n_ins int; v_prev jsonb; k text; a jsonb; r jsonb; v_cols text; v_vals text; v_id bigint; v_nro text;
  v_pid bigint; v_sa int; v_stocks jsonb := '[]'::jsonb; v_ad jsonb := '{}'::jsonb; v_per text; v_out jsonb;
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

  -- ¿este mismo pedido ya entró? (reintento tras un corte, doble toque) → el anterior, sin duplicar
  delete from pedidos_lotes where created_at < now() - interval '90 days';
  insert into pedidos_lotes(token, vendedor_id) values (p_token, nullif(p_pedido->>'vendedor_id','')::bigint)
  on conflict (token) do nothing;
  get diagnostics n_ins = row_count;
  if n_ins = 0 then
    select resultado into v_prev from pedidos_lotes where token = p_token;
    return coalesce(v_prev, '{}'::jsonb) || jsonb_build_object('ok', true, 'repetida', true);
  end if;

  -- 1) el pedido (solo los campos permitidos; el resto queda con el valor por defecto de la tabla)
  for k in select jsonb_object_keys(p_pedido) loop
    if not (k = any(c_cols)) then raise exception 'Campo de pedido no permitido: %', k; end if;
    v_cols := concat_ws(', ', v_cols, quote_ident(k));
    v_vals := concat_ws(', ', v_vals, 'r.' || quote_ident(k));
  end loop;
  execute format('insert into pedidos_catalogo(%s) select %s from jsonb_populate_record(null::pedidos_catalogo, $1) r returning id, nro_orden', v_cols, v_vals)
    using p_pedido into v_id, v_nro;

  -- 2) stock
  for a in select * from jsonb_array_elements(coalesce(p_ajustes, '[]'::jsonb)) loop
    v_pid := nullif(a->>'pid','')::bigint;
    if v_pid is null then continue; end if;
    select coalesce(stock_actual,0) into v_sa from productos_priv where id = v_pid for update;
    if not found then raise exception 'Producto #% no encontrado', v_pid; end if;
    r := public.ajustar_stock(v_pid,
           coalesce(nullif(a->>'stock_actual','')::numeric::int, 0), coalesce(nullif(a->>'reserva','')::numeric::int, 0),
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

  -- 3) anotaciones descriptivas de stock
  if jsonb_array_length(coalesce(p_movs, '[]'::jsonb)) > 0 then
    select valor into v_per from configuracion where clave = 'periodo_actual';
    insert into movimientos_stock(producto_id, producto_nombre, tipo, cantidad, stock_antes, stock_despues, motivo, usuario, periodo)
    select nullif(y->>'producto_id','')::bigint, y->>'producto_nombre', coalesce(nullif(y->>'tipo',''),'reserva'),
           coalesce(nullif(y->>'cantidad','')::numeric::int, 0),
           (v_ad->(y->>'producto_id')->>'a')::int, (v_ad->(y->>'producto_id')->>'d')::int,
           y->>'motivo', y->>'usuario', coalesce(nullif(v_per,''), nullif(y->>'periodo',''))
      from jsonb_array_elements(p_movs) y;
  end if;

  -- 4) historial del pedido
  if p_log is not null and jsonb_typeof(p_log) = 'object' then
    insert into pedidos_estados_log(pedido_id, pedido_tabla, estado, nota, usuario)
    values (v_id, 'pedidos_catalogo', p_log->>'estado', p_log->>'nota', p_log->>'usuario');
  end if;

  v_out := jsonb_build_object('id', v_id, 'nro_orden', v_nro, 'stocks', v_stocks);
  update pedidos_lotes set pedido_id = v_id, resultado = v_out where token = p_token;
  return v_out || jsonb_build_object('ok', true, 'repetida', false);
end;
$function$;

revoke all on function public.pedido_crear_atomico(text, jsonb, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.pedido_crear_atomico(text, jsonb, jsonb, jsonb, jsonb) to authenticated, service_role;
