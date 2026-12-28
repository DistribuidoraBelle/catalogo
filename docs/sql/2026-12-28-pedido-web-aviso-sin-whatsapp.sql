-- ══════════════════════════════════════════════════════════════════════════
--  2026-12-28 · El aviso de "pedido nuevo por la web" deja de ir por WhatsApp
--
--  Pedido de Ger: "Meta me dice que debo como 18k y casi no hablo con el bot".
--  No era el bot. Era este disparador: por cada pedido web sin vendedor llamaba
--  a _wa_equipo_pedido_web → función avisar-equipo → una PLANTILLA de WhatsApp
--  a Facu y otra a David. Diciembre: 235 pedidos × 2 = ~470 mensajes pagos.
--  Quedó afuera el 07/11/2026, cuando los avisos del bot pasaron a las apps,
--  porque este no lo manda el bot sino la base.
--
--  Ahora:
--    · Facu: nada cambia, ya lo recibía en la campanita de admin (feed que
--      comparte con Ger).
--    · David: le llega a la campanita de la app de ventas (vendedor 1) + el
--      aviso al celular, con los productos, como le llegaba por WhatsApp.
--    · No sale ningún WhatsApp. _wa_equipo_pedido_web y la función
--      avisar-equipo quedan instaladas, sin uso.
--
--  Es el mismo cuerpo de antes; solo cambia el bloque del final.
-- ══════════════════════════════════════════════════════════════════════════

create or replace function public._trg_notif_pedido_nuevo()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare _cli text; _tit text; _msg text; _arr jsonb; _res text; _n int; _msgd text;
begin
  _cli := public._quien_pedido(NEW);
  _tit := case when NEW.origen = 'transferencia' then '🔁 Pedido transferido' else '🛒 Nuevo pedido' end;
  _msg := _cli||' · '||coalesce(NEW.nro_orden,'#'||NEW.id::text)||' · '||public._fmt_ars(NEW.total)||(case when coalesce(NEW.es_cc,false) then ' · cuenta corriente' else '' end);
  insert into notificaciones_staff(rol,tipo,titulo,mensaje,link,ref_id) values('admin','pedido',_tit,_msg,'pedidos-web',NEW.id);
  if NEW.vendedor_id is not null then
    insert into notificaciones_staff(rol,vendedor_id,tipo,titulo,mensaje,link,ref_id) values('vendedor',NEW.vendedor_id,'pedido',_tit,_msg,'pedidos-web',NEW.id);
    perform public._staff_push(array[]::text[], array[NEW.vendedor_id], _tit, _msg, './ventas.html');
  end if;
  perform public._staff_push(array['admin'], array[]::bigint[], _tit, _msg, './belle.html');

  -- Pedido web sin vendedor: antes iba por WhatsApp a Facu y David (pago).
  -- Ahora va a la app de David (vendedor 1). Facu ya lo tiene en admin.
  if NEW.vendedor_id is null and coalesce(NEW.nro_orden,'') like 'WEB-%' then
    begin
      _arr := case when jsonb_typeof(NEW.items)='array' then NEW.items
                   when jsonb_typeof(NEW.items)='string' then (NEW.items #>> '{}')::jsonb
                   else '[]'::jsonb end;
      select string_agg(coalesce(it->>'qty','1')||'x '||coalesce(it->>'nombre',''), ', ') into _res
        from (select it from jsonb_array_elements(_arr) with ordinality as e(it, ord) order by ord limit 3) s;
      _n := jsonb_array_length(_arr);
      if _n > 3 then _res := coalesce(_res,'')||' y '||(_n-3)||' más'; end if;
    exception when others then _res := null;
    end;
    _msgd := _msg || case when coalesce(_res,'') <> '' then ' · ' || _res else '' end;
    insert into notificaciones_staff(rol,vendedor_id,tipo,titulo,mensaje,link,ref_id)
      values('vendedor',1,'pedido','🛒 Pedido nuevo por la web',_msgd,'pedidos-web',NEW.id);
    perform public._staff_push(array[]::text[], array[1::bigint], '🛒 Pedido nuevo por la web', _msgd, './ventas.html');
  end if;
  return NEW;
exception when others then return NEW;
end $function$;
