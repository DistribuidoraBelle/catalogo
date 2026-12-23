-- 2026-12-23 · Ayudante de compras: confirmar un pedido a proveedor en UNA transacción (todo o nada) y con identificador.
-- Antes el panel hacía: POST cabecera → un POST por renglón → un ajustar_stock por producto. Si se cortaba la señal quedaban
-- cabeceras sin renglones, renglones "fallados" que sí habían entrado (y al reintentar con otro número se duplicaban) y el
-- "en viaje" reintentado a ciegas (sumado dos veces). Ahora el panel arma el lote y llama a esta función; con el mismo
-- identificador (reintento) devuelve el resultado anterior sin hacer nada.
--
-- p_pedido = {nro_pedido, proveedor, notas}
-- p_items  = [{key, nombre_proveedor, codigo, precio, qty, producto_id}]   (producto_id null = producto nuevo)

create table if not exists public.pedidos_proveedor_lotes(
  token text primary key,
  pedido_id bigint,
  resultado jsonb,
  created_at timestamptz not null default now()
);
alter table public.pedidos_proveedor_lotes enable row level security;
revoke all on public.pedidos_proveedor_lotes from anon, authenticated;

create or replace function public.pedido_proveedor_crear(p_token text, p_pedido jsonb, p_items jsonb, p_usuario text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  v_tok text := nullif(btrim(p_token), '');
  v_nro text := nullif(btrim(p_pedido ->> 'nro_pedido'), '');
  v_prov text := nullif(btrim(p_pedido ->> 'proveedor'), '');
  v_notas text := coalesce(nullif(btrim(p_pedido ->> 'notas'), ''), 'Creado desde el Ayudante de compras');
  v_res jsonb; v_id bigint; v_iid bigint; x jsonb; v_pid bigint; v_qty integer; v_precio numeric;
  v_total numeric := 0; v_out jsonb := '[]'::jsonb; v_viaje jsonb := '{}'::jsonb; k text;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_staff() then
    raise exception 'Solo el equipo puede confirmar pedidos a proveedor';
  end if;
  if v_tok is null then raise exception 'Falta el identificador del pedido'; end if;
  if v_nro is null then raise exception 'Falta el número de pedido'; end if;
  if v_prov is null then raise exception 'Falta el proveedor'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido está vacío';
  end if;

  perform pg_advisory_xact_lock(hashtext('pedido_proveedor_crear'));   -- dos toques a la vez no pasan juntos el control del número

  select l.resultado into v_res from pedidos_proveedor_lotes l where l.token = v_tok;
  if v_res is not null then return v_res || jsonb_build_object('repetida', true); end if;

  if exists(select 1 from pedidos_proveedor where nro_pedido = v_nro) then
    raise exception 'NRO_EXISTE: ya hay un pedido con el número %', v_nro;
  end if;

  for x in select * from jsonb_array_elements(p_items) loop
    v_qty := nullif(x ->> 'qty', '')::integer; v_precio := coalesce(nullif(x ->> 'precio', '')::numeric, 0);
    if v_qty is null or v_qty <= 0 then raise exception 'Cantidad inválida en "%"', x ->> 'nombre_proveedor'; end if;
    if v_precio < 0 then raise exception 'Precio inválido en "%"', x ->> 'nombre_proveedor'; end if;
    if nullif(btrim(x ->> 'nombre_proveedor'), '') is null then raise exception 'Un renglón no tiene nombre'; end if;
    v_total := v_total + v_qty * v_precio;
  end loop;

  insert into pedidos_proveedor(nro_pedido, proveedor, fecha_pedido, total_usd, estado, notas)
  values (v_nro, v_prov, (now() at time zone 'America/Argentina/Buenos_Aires')::date, round(v_total, 2), 'pendiente', v_notas)
  returning id into v_id;

  for x in select * from jsonb_array_elements(p_items) loop
    v_qty := (x ->> 'qty')::integer; v_precio := coalesce(nullif(x ->> 'precio', '')::numeric, 0);
    v_pid := nullif(x ->> 'producto_id', '')::bigint;
    if v_pid is not null and not exists(select 1 from productos_priv where id = v_pid) then v_pid := null; end if;
    insert into pedidos_proveedor_items(pedido_id, nombre_proveedor, marca, precio_usd, cantidad_pedida, cantidad_recibida,
                                        codigo_proveedor, producto_id, es_nuevo, estado_item, observacion)
    values (v_id, btrim(x ->> 'nombre_proveedor'), v_prov, v_precio, v_qty, 0, coalesce(x ->> 'codigo', ''), v_pid,
            v_pid is null, case when v_pid is null then 'pendiente' else 'borrador_match' end, '')
    returning id into v_iid;
    v_out := v_out || jsonb_build_object('key', x ->> 'key', 'item_id', v_iid, 'producto_id', v_pid, 'qty', v_qty,
                                         'precio', v_precio, 'nombre', btrim(x ->> 'nombre_proveedor'));
    if v_pid is not null then
      v_viaje := jsonb_set(v_viaje, array[v_pid::text], to_jsonb(coalesce((v_viaje ->> v_pid::text)::integer, 0) + v_qty));
    end if;
  end loop;

  for k in select jsonb_object_keys(v_viaje) loop
    perform public.ajustar_stock(k::bigint, 0, 0, 0, 0, (v_viaje ->> k)::integer, 'Pedido ' || v_nro || ' — en viaje (Ayudante)');
  end loop;

  v_res := jsonb_build_object('ok', true, 'token', v_tok, 'pedido_id', v_id, 'nro', v_nro, 'total', round(v_total, 2),
                              'items', v_out, 'en_viaje', v_viaje, 'usuario', coalesce(p_usuario, ''));
  insert into pedidos_proveedor_lotes(token, pedido_id, resultado) values (v_tok, v_id, v_res);
  return v_res;
end;
$function$;

revoke all on function public.pedido_proveedor_crear(text, jsonb, jsonb, text) from public, anon;
grant execute on function public.pedido_proveedor_crear(text, jsonb, jsonb, text) to authenticated, service_role;
