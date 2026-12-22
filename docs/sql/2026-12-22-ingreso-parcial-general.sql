-- 2026-12-22 · Pedidos en viaje → "📥 Ingreso parcial GENERAL" (pedido de Ger).
-- Lo mismo que el ingreso parcial de UN pedido (pedido_ingreso_parcial, 2026-12-22-pedido-ingreso-parcial.sql), pero para TODOS los
-- pedidos en camino a la vez: se dice cuántas unidades llegaron de cada PRODUCTO y la base las reparte entre sus notas, de la más vieja
-- a la más nueva (completa la primera y lo que sobra va a la siguiente). Lo que no llegó sigue en viaje, sin reclamos.
-- Todo en una transacción: o entra todo o no entra nada. Con p_token, reintentar no ingresa dos veces.
--
--   p_productos = [{producto_id, cantidad}]
--   devuelve {ok, unidades, productos: [{producto_id, nombre, cantidad, stock_antes, stock_despues, quedan, reparto:[{nro_pedido, cantidad, quedan}]}],
--             pedidos: [resultado de cada pedido_ingreso_parcial], cerrados: [nro_pedido…]}

create or replace function public.pedidos_ingreso_parcial_general(p_productos jsonb, p_usuario text default null, p_token text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  v_tok text := nullif(btrim(p_token), '');
  x jsonb; it record; v_pid bigint; v_q integer; v_resto integer; v_tot integer; v_toma integer;
  v_por_ped jsonb := '{}'::jsonb;          -- {pedido_id: [{item_id, cantidad}]}
  v_rep jsonb := '{}'::jsonb;              -- {producto_id: [{pedido_id, nro_pedido, cantidad, quedan}]}
  v_vistos bigint[] := '{}';
  k text; r jsonb; v_peds jsonb := '[]'::jsonb; v_cerr jsonb := '[]'::jsonb; v_unid integer := 0;
  v_prods jsonb := '[]'::jsonb; a jsonb; v_info jsonb := '{}'::jsonb; pr record; v_prev jsonb;
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_staff() then
    raise exception 'Solo el equipo puede ingresar mercadería';
  end if;
  if p_productos is null or jsonb_typeof(p_productos) <> 'array' or jsonb_array_length(p_productos) = 0 then
    raise exception 'No marcaste ningún producto';
  end if;

  -- reintento: si ya se hizo con este identificador, se devuelve lo de aquella vez (todo o nada: con que haya uno, se hizo todo)
  if v_tok is not null then
    select jsonb_agg(l.resultado order by l.id) into v_prev from pedidos_stock_log l
     where l.tipo = 'agregado' and l.resultado ->> 'token' like v_tok || '#%';
    if v_prev is not null then
      return jsonb_build_object('ok', true, 'repetida', true, 'pedidos', v_prev);
    end if;
  end if;

  for x in select * from jsonb_array_elements(p_productos) loop
    v_q := nullif(x ->> 'cantidad', '')::integer;
    if v_q is null or v_q <= 0 then continue; end if;
    v_pid := nullif(x ->> 'producto_id', '')::bigint;
    if v_pid is null then raise exception 'Falta el producto'; end if;
    if v_pid = any(v_vistos) then raise exception 'El producto #% vino dos veces', v_pid; end if;
    v_vistos := v_vistos || v_pid;

    select coalesce(sum(i.cantidad_pedida), 0) into v_tot
      from pedidos_proveedor_items i join pedidos_proveedor p on p.id = i.pedido_id
     where i.producto_id = v_pid and p.estado = 'pendiente'
       and i.estado_item not in ('en_stock', 'cancelado', 'recibido', 'parcial', 'faltante', 'fallado', 'controlado')
       and coalesce(i.cantidad_pedida, 0) > 0;
    if v_q > v_tot then
      select nombre into pr from productos where id = v_pid;
      raise exception 'De "%" hay % en viaje y querés ingresar %', coalesce(pr.nombre, '#' || v_pid), v_tot, v_q;
    end if;

    -- reparto: de la nota más vieja a la más nueva
    v_resto := v_q;
    for it in
      select i.id, i.pedido_id, i.cantidad_pedida, p.nro_pedido
        from pedidos_proveedor_items i join pedidos_proveedor p on p.id = i.pedido_id
       where i.producto_id = v_pid and p.estado = 'pendiente'
         and i.estado_item not in ('en_stock', 'cancelado', 'recibido', 'parcial', 'faltante', 'fallado', 'controlado')
         and coalesce(i.cantidad_pedida, 0) > 0
       order by p.created_at, p.id, i.id
    loop
      exit when v_resto <= 0;
      v_toma := least(v_resto, it.cantidad_pedida);
      v_resto := v_resto - v_toma;
      k := it.pedido_id::text;
      v_por_ped := jsonb_set(v_por_ped, array[k], coalesce(v_por_ped -> k, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('item_id', it.id, 'cantidad', v_toma)));
      v_rep := jsonb_set(v_rep, array[v_pid::text], coalesce(v_rep -> v_pid::text, '[]'::jsonb)
               || jsonb_build_array(jsonb_build_object('pedido_id', it.pedido_id, 'nro_pedido', it.nro_pedido, 'cantidad', v_toma, 'quedan', it.cantidad_pedida - v_toma)));
    end loop;
  end loop;

  if v_por_ped = '{}'::jsonb then raise exception 'No marcaste ninguna cantidad'; end if;

  -- un ingreso parcial por pedido (las mismas reglas de siempre); si uno falla, no entra nada de ninguno
  for k in select jsonb_object_keys(v_por_ped) order by 1 loop
    r := public.pedido_ingreso_parcial(k::bigint, v_por_ped -> k, p_usuario, case when v_tok is null then null else v_tok || '#' || k end);
    v_peds := v_peds || jsonb_build_array(r);
    v_unid := v_unid + coalesce((r ->> 'unidades')::integer, 0);
    if coalesce((r ->> 'cerrado')::boolean, false) then v_cerr := v_cerr || to_jsonb(r ->> 'nro_pedido'); end if;
    for a in select * from jsonb_array_elements(r -> 'agregados') loop
      k := a ->> 'producto_id';
      if v_info ? k then
        v_info := jsonb_set(v_info, array[k, 'cantidad'], to_jsonb((v_info -> k ->> 'cantidad')::integer + (a ->> 'cantidad')::integer));
        v_info := jsonb_set(v_info, array[k, 'stock_despues'], a -> 'stock_despues');
      else
        v_info := v_info || jsonb_build_object(k, jsonb_build_object('producto_id', (a ->> 'producto_id')::bigint, 'nombre', a ->> 'nombre',
                    'cantidad', (a ->> 'cantidad')::integer, 'stock_antes', a -> 'stock_antes', 'stock_despues', a -> 'stock_despues'));
      end if;
    end loop;
  end loop;

  for k in select jsonb_object_keys(v_info) loop
    select coalesce(sum(i.cantidad_pedida), 0) into v_tot
      from pedidos_proveedor_items i join pedidos_proveedor p on p.id = i.pedido_id
     where i.producto_id = k::bigint and p.estado = 'pendiente'
       and i.estado_item not in ('en_stock', 'cancelado', 'recibido', 'parcial', 'faltante', 'fallado', 'controlado');
    v_prods := v_prods || jsonb_build_array((v_info -> k) || jsonb_build_object('quedan', v_tot, 'reparto', coalesce(v_rep -> k, '[]'::jsonb)));
  end loop;

  return jsonb_build_object('ok', true, 'unidades', v_unid, 'productos', v_prods, 'pedidos', v_peds, 'cerrados', v_cerr);
end $function$;

revoke all on function public.pedidos_ingreso_parcial_general(jsonb, text, text) from public, anon;
grant execute on function public.pedidos_ingreso_parcial_general(jsonb, text, text) to authenticated, service_role;
