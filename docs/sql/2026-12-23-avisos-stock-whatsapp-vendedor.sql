-- 2026-12-23 · "Avisame cuando ingrese": campanita al cliente + WhatsApp que manda el VENDEDOR a mano (pedido de Ger).
--
-- Antes: el disparador dejaba la noti en la campanita y marcaba avisado = true en el acto. La pantalla Avisos del vendedor y el
-- barrido de WhatsApp del bot miran solo avisado = false → nadie se enteraba de mandar el WhatsApp (desde agosto, ~160 avisos).
--
-- Ahora, cuando un producto vuelve a tener stock:
--   1. el cliente con cuenta recibe la noti en su campanita (igual que antes);
--   2. el aviso queda wa_estado = 'pendiente' (si tiene WhatsApp cargado);
--   3. el vendedor del cliente (o David y Facu si no tiene) recibe "📲 WhatsApp para enviar" en su campanita + push;
--   4. el vendedor lo manda a mano desde Avisos (le abre el chat con el mensaje listo) → wa_estado = 'enviado' / 'omitido'.
-- El bot ya NO manda solo: todo aviso que entra acá queda avisado = true (también los que anotó el bot sin cuenta).
-- Si algo de las notificaciones falla, el ingreso de stock sigue igual (bloque con exception).

alter table public.avisos_stock add column if not exists wa_estado text;
alter table public.avisos_stock add column if not exists wa_at timestamptz;
alter table public.avisos_stock add column if not exists wa_por text;
do $$ begin
  alter table public.avisos_stock add constraint avisos_stock_wa_estado_chk check (wa_estado is null or wa_estado in ('pendiente','enviado','omitido'));
exception when duplicate_object then null; end $$;
create index if not exists avisos_stock_wa_pend_idx on public.avisos_stock (wa_estado) where wa_estado = 'pendiente';

create or replace function public.fn_aviso_reingreso_stock()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_av record;
  v_titulo text := '🌸 ¡Volvió lo que esperabas!';
  v_msg text;
  v_pedido int;
  v_disp int;
  v_parcial boolean;
  v_wa boolean;
  v_vend bigint[];
  v_cuenta jsonb := '{}'::jsonb;   -- vendedor -> cantidad de WhatsApp por mandar
  k text;
  v_n int;
  v_quien text;
  v_vistos text[] := '{}';         -- la misma persona pidió varias veces el mismo producto → UN aviso
begin
  -- solo cuando cruza de SIN stock (<=0/null) a CON stock (>0)
  if coalesce(old.stock_actual,0) <= 0 and coalesce(new.stock_actual,0) > 0 then
    for v_av in
      select a.*, c.vendedor_asignado_id
        from avisos_stock a left join clientes c on c.id = a.cliente_id
       where a.producto_id = new.id
         and coalesce(a.avisado,false) = false
       order by a.cantidad desc nulls last, a.created_at
    loop
      v_pedido := greatest(coalesce(v_av.cantidad,1),1);
      v_disp   := least(coalesce(new.stock_actual,0), v_pedido);
      v_parcial := (coalesce(new.stock_actual,0) < v_pedido);
      v_quien := coalesce('c'||v_av.cliente_id, 'w'||right(regexp_replace(coalesce(v_av.whatsapp,''),'\D','','g'),10));
      if v_quien = any(v_vistos) then
        -- repetido: se da por avisado junto con el primero (sin otra campanita ni otro WhatsApp)
        update avisos_stock set avisado = true, avisado_at = now() where id = v_av.id;
        continue;
      end if;
      v_vistos := v_vistos || v_quien;
      if v_av.cliente_id is not null then
        v_msg := new.nombre ||
          case when v_parcial
               then ' volvió en parte (ingresaron ' || new.stock_actual || ' de ' || v_pedido || '). Tocá para verlo.'
               else ' volvió a tener stock. Tocá para verlo.'
          end;
        insert into notificaciones_cliente
          (cliente_id, tipo, titulo, mensaje, producto_id, producto_nombre,
           cantidad, cantidad_disponible, parcial, imagen_url, icono,
           link_pagina, link_id, cta_texto, origen, leida)
        values
          (v_av.cliente_id, 'aviso_stock', v_titulo, v_msg, new.id, new.nombre,
           v_pedido, v_disp, v_parcial, nullif(new.imagen_url,''), '🌸',
           'producto', new.id, 'Ver producto', 'sistema', false);
      end if;
      v_wa := length(regexp_replace(coalesce(v_av.whatsapp,''),'\D','','g')) >= 8;
      update avisos_stock
         set avisado = true, avisado_at = now(),
             wa_estado = case when v_wa then 'pendiente' else wa_estado end
       where id = v_av.id;
      if v_wa then
        v_vend := case when v_av.vendedor_asignado_id is not null then array[v_av.vendedor_asignado_id::bigint]
                       else array(select vendedor_id::bigint from caja_vendedores where activo order by vendedor_id) end;
        foreach k in array (select array_agg(x::text) from unnest(v_vend) x) loop
          v_cuenta := jsonb_set(v_cuenta, array[k], to_jsonb(coalesce((v_cuenta->>k)::int,0) + 1));
        end loop;
      end if;
    end loop;

    -- aviso al vendedor: uno por vendedor y por producto (nunca frena el ingreso de stock)
    begin
      for k, v_n in select key, value::int from jsonb_each_text(v_cuenta) loop
        insert into notificaciones_staff (rol, vendedor_id, tipo, titulo, mensaje, link, ref_id)
        values ('vendedor', k::bigint, 'aviso_wa', '📲 WhatsApp para enviar',
                'Llegó ' || new.nombre || ': ' || v_n || case when v_n = 1 then ' cliente espera' else ' clientes esperan' end ||
                ' que le avises por WhatsApp. Entrá a Avisos para mandarlo.', 'avisos', new.id);
        perform public._staff_push(array[]::text[], array[k::bigint], '📲 WhatsApp para enviar',
                'Llegó ' || new.nombre || ': ' || v_n || case when v_n = 1 then ' cliente espera' else ' clientes esperan' end || ' tu WhatsApp.',
                './ventas.html');
      end loop;
    exception when others then
      raise warning '[aviso_reingreso] aviso al vendedor: %', sqlerrm;
    end;
  end if;
  return new;
end;
$function$;

revoke execute on function public.fn_aviso_reingreso_stock() from public, anon, authenticated;

-- Los que ya llegaron en los últimos 7 días (solo tuvieron la campanita): quedan para mandar por WhatsApp (uno por persona y producto).
update public.avisos_stock a
   set wa_estado = 'pendiente'
 where a.id in (
   select distinct on (a2.producto_id, coalesce('c'||a2.cliente_id, a2.whatsapp)) a2.id
     from avisos_stock a2 join productos_priv p on p.id = a2.producto_id
    where a2.avisado and a2.wa_estado is null and a2.avisado_at > now() - interval '7 days' and p.stock_actual > 0
      and length(regexp_replace(coalesce(a2.whatsapp,''),'\D','','g')) >= 8
    order by a2.producto_id, coalesce('c'||a2.cliente_id, a2.whatsapp), a2.cantidad desc nulls last, a2.created_at);
