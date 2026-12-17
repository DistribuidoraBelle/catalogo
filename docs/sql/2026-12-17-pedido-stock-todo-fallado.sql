-- 2026-12-17 · PEDIDOS EN VIAJE · un renglón al que le llegó TODO fallado ya no se pierde
--
-- Qué pasaba: en _pedido_stock_aplicar ("Agregar al stock"), si a un renglón le llegaban N unidades y las N estaban falladas
-- (recibidas = falladas → 0 buenas), el renglón se salteaba: no bajaba de "en viaje", no generaba el reclamo y, como quedaba
-- en estado 'macheado' dentro de un pedido ya 'recibido', tampoco aparecía en Reclamos. El chequeo diario lo marcaba después
-- como "en viaje no coincide", sin decir por qué.
--
-- Ahora ese renglón:
--   · pasa a estado 'fallado' (aparece en Reclamos → Fallados/Rotos),
--   · baja de "en viaje" todo lo pedido (como un faltante: en un pedido recibido no queda nada en viaje salvo los parciales),
--   · deja el reclamo "Producto fallado en pedido proveedor" (prioridad alta), aclarando si además faltaron unidades,
--   · va en la lista "descontados" del resultado con motivo 'llegó todo fallado' (el panel lo muestra aparte).
-- No suma stock (no entró nada bueno). El resto de la función queda igual, letra por letra.
--
-- Cómo se aplica: se toma el texto ACTUAL de la función y se le cambia SOLO ese tramo. Si la función no es la que se revisó
-- (otra huella) o el tramo no está, no se toca nada.
-- Probado antes en seco (DO … raise exception): renglón normal, todo fallado (3 de 3) y todo fallado con faltante (2 de 5).

do $mig$
declare
  v_src text; v_new text;
  v_pat text := $p$if v_ok <= 0 then\s+v_salt := v_salt \|\| jsonb_build_object\('item_id', it\.id, 'nombre', v_nom, 'motivo', 'llegó todo fallado'\);\s+continue;\s+end if;$p$;
  v_rep text := $r$if v_ok <= 0 then
        -- 2026-12-17: llegó TODO fallado. Antes se salteaba: no bajaba de "en viaje", no dejaba reclamo y no aparecía en Reclamos.
        update pedidos_proveedor_items set estado_item = 'fallado' where id = it.id;
        r := public.ajustar_stock(it.producto_id, 0, 0, 0, 0, -v_pedida, 'Fallado pedido proveedor');
        if not coalesce((r ->> 'ok')::boolean, false) then
          raise exception 'No se pudo bajar de "en viaje" el fallado % (#%): %', v_nom, it.producto_id, coalesce(r ->> 'error', 'sin detalle');
        end if;
        insert into reclamos (vendedor_id, vendedor_nombre, tipo_objeto, objeto_id, objeto_desc, categoria, titulo, descripcion, estado, prioridad)
        values (1, 'Admin ' || v_usr, 'pedido_proveedor', p_pedido, v_nom, 'stock', 'Producto fallado en pedido proveedor',
                'Fallado: ' || v_nom || ' — llegaron ' || v_rec || 'u y las ' || v_fall || ' con problemas: no entró ninguna al stock'
                  || case when v_pedida > v_rec then ' (además faltaron ' || (v_pedida - v_rec) || 'u de las ' || v_pedida || ' pedidas)' else '' end
                  || '. Pedido #' || p_pedido || coalesce(' (' || nullif(btrim(it.observacion), '') || ')', ''),
                'pendiente', 'alta');
        v_desc := v_desc || jsonb_build_object('item_id', it.id, 'producto_id', it.producto_id, 'nombre', v_nom, 'cantidad', v_pedida, 'motivo', 'llegó todo fallado');
        continue;
      end if;$r$;
begin
  select prosrc into v_src from pg_proc where oid = 'public._pedido_stock_aplicar(bigint,text,boolean)'::regprocedure;
  if md5(v_src) <> 'c294a004f8c80f403bccf1ea62cf90b5' then
    raise exception 'La función _pedido_stock_aplicar no es la que se revisó (cambió): no se toca nada';
  end if;
  v_new := regexp_replace(v_src, v_pat, replace(v_rep, '\', '\\'));
  if v_new = v_src or position('Fallado pedido proveedor' in v_new) = 0 then
    raise exception 'No se encontró el tramo a cambiar: no se toca nada';
  end if;
  execute 'create or replace function public._pedido_stock_aplicar(p_pedido bigint, p_usuario text, p_forzar boolean) returns jsonb'
       || ' language plpgsql security definer set search_path to ''public'', ''priv'' as $function$' || v_new || '$function$';
end $mig$;
