-- 2026-12-22 · Pedidos en viaje → "📥 Ingreso parcial" (pedido de Ger).
-- Por Navidad Vía Cargo está muy demorado y llegan pedidos de a pedazos. Antes, para ingresar lo que llegó había que
-- controlar el pedido entero y todo lo que faltaba se iba a Reclamos. Ahora se puede ingresar SOLO lo que llegó y el resto
-- sigue "en viaje", sin reclamos.
--
-- Cómo queda guardado (no hace falta ninguna columna nueva y no cambia ninguna otra regla):
--   el renglón se PARTE en dos. Ej.: "9pm Rebel x12", llegan 11 →
--     renglón nuevo  "9pm Rebel x11"  estado en_stock (ya entró)        → no cuenta en "en viaje" (regla de siempre)
--     renglón viejo  "9pm Rebel x1"   sigue como estaba (en camino)     → cuenta 1 en "en viaje"
--   Si llega todo lo de un renglón, no se parte: el renglón pasa a en_stock.
--   Cuando llega el resto se controla como siempre: el control y "Agregar al stock" saltean lo que ya está en_stock
--   (lo cuentan como "ya procesado"), así que no se suma dos veces. El chequeo diario (control 16), Editar matches y
--   Eliminar pedido ya tratan en_stock como "0 en viaje": siguen cuadrando sin tocarlos.
--   Si después del ingreso no queda nada en camino, el pedido pasa a 'recibido'.
--
-- Por cada producto: stock +N, "en viaje" −N (ajustar_stock, queda en el historial con su motivo), costo promedio y
-- ultimo_ingreso_at igual que la recepción normal, renglón en movimientos_stock y una fila 'agregado' en pedidos_stock_log
-- (así entra solo al aviso "Llegó mercadería nueva" del panel). Una transacción: todo o nada. Con p_token, reintentar no
-- ingresa dos veces.

create or replace function public.pedido_ingreso_parcial(p_pedido bigint, p_items jsonb, p_usuario text default null, p_token text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  v_ped pedidos_proveedor; it pedidos_proveedor_items; x jsonb; pr record; r jsonb;
  v_usr text := coalesce(nullif(btrim(p_usuario), ''), 'admin'); v_tok text := nullif(btrim(p_token), '');
  v_per text; v_fecha text; v_nom text;
  v_q integer; v_pedida integer; v_ns integer; v_precio numeric; v_ncosto numeric; v_id bigint;
  v_agr jsonb := '[]'::jsonb; v_unid integer := 0; v_cerrado boolean := false; v_res jsonb; v_vistos bigint[] := '{}';
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_staff() then
    raise exception 'Solo el equipo puede ingresar mercadería';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'No marcaste ningún producto';
  end if;

  select * into v_ped from pedidos_proveedor where id = p_pedido for update;   -- serializa dos toques a la vez
  if not found then raise exception 'No existe el pedido %', p_pedido; end if;

  if v_tok is not null then
    select l.resultado into v_res from pedidos_stock_log l
     where l.pedido_id = p_pedido and l.tipo = 'agregado' and l.resultado ->> 'token' = v_tok limit 1;
    if v_res is not null then return v_res || jsonb_build_object('repetida', true); end if;
  end if;

  if v_ped.estado <> 'pendiente' then
    raise exception 'El pedido % está "%": el ingreso parcial es solo para pedidos en camino', v_ped.nro_pedido, v_ped.estado;
  end if;

  select valor into v_per from configuracion where clave = 'periodo_actual';
  v_fecha := to_char(now() at time zone 'America/Argentina/Cordoba', 'DD/MM');

  for x in select * from jsonb_array_elements(p_items) loop
    v_q := nullif(x ->> 'cantidad', '')::integer;
    if v_q is null or v_q <= 0 then continue; end if;
    v_id := nullif(x ->> 'item_id', '')::bigint;
    if v_id = any(v_vistos) then raise exception 'El renglón % vino dos veces', v_id; end if;
    v_vistos := v_vistos || v_id;

    select * into it from pedidos_proveedor_items where id = v_id and pedido_id = p_pedido for update;
    if not found then raise exception 'El renglón % no es de este pedido', v_id; end if;
    v_nom := coalesce(nullif(btrim(it.nombre_proveedor), ''), 'Producto');
    if it.producto_id is null then
      raise exception '"%" no tiene producto del catálogo asignado: macheálo antes de ingresarlo', v_nom;
    end if;
    if it.estado_item in ('en_stock', 'cancelado', 'recibido', 'parcial', 'faltante', 'fallado', 'controlado') then
      raise exception '"%" ya está procesado (%): no se puede ingresar de nuevo', v_nom, it.estado_item;
    end if;
    v_pedida := coalesce(it.cantidad_pedida, 0);
    if v_q > v_pedida then
      raise exception 'De "%" quedan % en viaje y querés ingresar %', v_nom, v_pedida, v_q;
    end if;

    select p.id, p.nombre, coalesce(p.stock_actual, 0) as s, coalesce(p.en_viaje, 0) as v, coalesce(p.costo_ind, 0) as c
      into pr from productos p where p.id = it.producto_id;
    if not found then raise exception 'El producto #% (%) no existe en el catálogo', it.producto_id, v_nom; end if;

    v_ns := pr.s + v_q;
    r := public.ajustar_stock(it.producto_id, v_q, 0, 0, 0, -least(v_q, pr.v), 'Ingreso parcial ' || coalesce(v_ped.nro_pedido, '#' || p_pedido));
    if not coalesce((r ->> 'ok')::boolean, false) then
      raise exception 'No se pudo sumar el stock de % (#%): %', pr.nombre, it.producto_id, coalesce(r ->> 'error', 'sin detalle');
    end if;
    if (r ->> 'stock_actual')::integer <> v_ns then
      raise exception 'El stock de % no quedó como se esperaba (% en vez de %)', pr.nombre, r ->> 'stock_actual', v_ns;
    end if;

    -- costo promedio y última entrada: igual que la recepción normal (_pedido_stock_aplicar)
    v_precio := coalesce(it.precio_usd, 0); v_ncosto := pr.c;
    if v_precio > 0 and v_ns > 0 then v_ncosto := round(((pr.s * pr.c) + (v_q * v_precio)) / v_ns, 2); end if;
    update productos set ultimo_ingreso_at = now(),
                         costo_ind = case when v_ncosto > 0 and v_ncosto <> pr.c then v_ncosto else costo_ind end
     where id = it.producto_id;

    insert into movimientos_stock (producto_id, producto_nombre, tipo, cantidad, stock_antes, stock_despues, motivo, usuario, periodo)
    values (it.producto_id, coalesce(nullif(btrim(it.nombre_proveedor), ''), pr.nombre, ''), 'proveedor', v_q, pr.s, v_ns,
            'Ingreso parcial pedido proveedor ' || coalesce(v_ped.nro_pedido, '') || ' — ' || coalesce(nullif(btrim(it.codigo_proveedor), ''), pr.nombre, ''),
            v_usr, coalesce(v_per, ''));

    if v_q = v_pedida then
      update pedidos_proveedor_items
         set estado_item = 'en_stock', cantidad_recibida = v_q, cantidad_fallada = 0,
             observacion = btrim(coalesce(observacion, '') || ' [Ingresó todo el ' || v_fecha || ', antes que el resto del pedido]')
       where id = it.id;
      v_id := it.id;
    else
      insert into pedidos_proveedor_items (pedido_id, codigo_proveedor, nombre_proveedor, marca, precio_usd, cantidad_pedida,
                                           cantidad_recibida, cantidad_fallada, producto_id, es_nuevo, estado_item, observacion)
      values (p_pedido, it.codigo_proveedor, it.nombre_proveedor, it.marca, it.precio_usd, v_q,
              v_q, 0, it.producto_id, false, 'en_stock',
              'Ingreso parcial del ' || v_fecha || ': llegaron ' || v_q || ' de ' || v_pedida || ' (el resto sigue en el renglón #' || it.id || ')')
      returning id into v_id;
      update pedidos_proveedor_items
         set cantidad_pedida = v_pedida - v_q,
             cantidad_recibida = case when coalesce(cantidad_recibida, 0) > 0 then greatest(cantidad_recibida - v_q, 0) else cantidad_recibida end,
             observacion = btrim(coalesce(observacion, '') || ' [' || v_fecha || ': ingresaron ' || v_q || ' de ' || v_pedida || ', renglón #' || v_id || ']')
       where id = it.id;
    end if;

    v_unid := v_unid + v_q;
    v_agr := v_agr || jsonb_build_object('item_id', v_id, 'producto_id', it.producto_id, 'nombre', pr.nombre, 'cantidad', v_q,
                                         'stock_antes', pr.s, 'stock_despues', v_ns, 'estado', 'en_stock', 'quedan', v_pedida - v_q);
  end loop;

  if v_unid = 0 then raise exception 'No marcaste ninguna cantidad'; end if;

  -- si ya no queda nada en camino, el pedido queda recibido
  if not exists (select 1 from pedidos_proveedor_items
                  where pedido_id = p_pedido and estado_item not in ('en_stock', 'cancelado', 'recibido')) then
    update pedidos_proveedor set estado = 'recibido' where id = p_pedido;
    v_cerrado := true;
  end if;

  v_res := jsonb_build_object('ok', true, 'parcial', true, 'token', v_tok, 'pedido_id', p_pedido, 'nro_pedido', v_ped.nro_pedido,
                              'proveedor', v_ped.proveedor, 'agregados', v_agr, 'unidades', v_unid, 'cerrado', v_cerrado);
  insert into pedidos_stock_log (pedido_id, nro_pedido, tipo, ok, usuario, resultado)
  values (p_pedido, v_ped.nro_pedido, 'agregado', true, v_usr, v_res);
  return v_res;
end $function$;

revoke all on function public.pedido_ingreso_parcial(bigint, jsonb, text, text) from public, anon;
grant execute on function public.pedido_ingreso_parcial(bigint, jsonb, text, text) to authenticated, service_role;
