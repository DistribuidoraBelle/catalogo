-- ═══════════════════════════════════════════════════════════════════════════
-- COBROS EN UN SOLO PASO · deshacer (2026-12-05, tercera tanda)
-- Cancelar, reactivar y eliminar un pedido, y borrar un pago de cuenta corriente, también en UNA llamada
-- a cobro_atomico (todo o nada). Reemplaza _cobro_pre y _cobro_post de 2026-12-05-cobro-atomico-extras.sql
-- (mismo contenido + estas dos secciones nuevas del lote):
--   · deshacer:    {tipo, pedido_id, nro_orden, estado, borrar_cobros}
--        tipo 'cancelar'  (staff): cuotas pendientes → canceladas; con borrar_cobros borra las ventas del
--                         pedido, sus aplicaciones de pago y el pago si queda sin aplicaciones
--        tipo 'reactivar' (SOLO admin): el pedido tiene que estar cancelado; cuotas canceladas → pendientes
--        tipo 'eliminar'  (SOLO admin): como cancelar (sin tocar cuotas, se van con el pedido) y al final
--                         borra el historial de estados y el pedido
--        estado = el estado que leyó el panel: si cambió, no se guarda nada (PEDIDO_CAMBIO)
--   · borrar_pago: {pago_id, monto, aplicaciones, ventas_de:[{pedido_id, nro_orden}]}   (SOLO admin)
--        el pago tiene que seguir igual (monto y cantidad de aplicaciones); borra las ventas de los pedidos
--        de ventas_de (los que vuelven a pendiente), las aplicaciones y el pago
-- El stock, el estado del pedido, las cuotas que se reacomodan, el saldo y las anotaciones van en el mismo
-- lote por las secciones de siempre (ajustes / movs / pedidos / cuotas / saldos / logs).
-- No da permisos nuevos: el staff ya podía borrar esas filas una por una; acá va todo junto o nada.
-- ═══════════════════════════════════════════════════════════════════════════

create or replace function public._cobro_pre(p_lote jsonb) returns void
language plpgsql security definer set search_path to 'public', 'priv' as $$
declare
  g jsonb; x jsonb; y jsonb; c financiacion_cuotas%rowtype;
  v_ped bigint; v_nro text; v_real text; v_est text; v_tipo text; v_pagos bigint[];
  v_pago cc_pagos%rowtype; v_n int; v_admin boolean;
begin
  v_admin := coalesce(auth.role(),'') not in ('anon','authenticated') or public.es_admin_base();

  for g in select * from jsonb_array_elements(coalesce(p_lote->'guardas_fin', '[]'::jsonb)) loop
    select * into c from financiacion_cuotas where id = nullif(g->>'cuota_id','')::bigint for update;
    if not found then raise exception 'PEDIDO_CAMBIO: esa cuota ya no existe. Abrí el plan de nuevo.'; end if;
    if coalesce(c.pagada, false) then
      raise exception 'PEDIDO_CAMBIO: la cuota % ya figura pagada. Abrí el plan de nuevo.', c.nro;
    end if;
    if g ? 'monto' and abs(coalesce(c.monto,0) - coalesce(nullif(g->>'monto','')::numeric, 0)) > 0.5 then
      raise exception 'PEDIDO_CAMBIO: la cuota % cambió de monto. Abrí el plan de nuevo.', c.nro;
    end if;
  end loop;

  x := p_lote->'anular';
  if x is not null and jsonb_typeof(x) = 'object' then
    if not v_admin then raise exception 'Solo el administrador puede anular un cobro'; end if;
    v_ped := nullif(x->>'pedido_id','')::bigint;
    v_nro := x->>'nro_orden';
    select coalesce(nullif(btrim(nro_orden), ''), 'WEB-'||id) into v_real from pedidos_catalogo where id = v_ped for update;
    if not found then raise exception 'El pedido #% no existe', x->>'pedido_id'; end if;
    if coalesce(v_real,'') = '' or v_nro is distinct from v_real then
      raise exception 'El número de orden no coincide con el pedido';
    end if;
    delete from ventas where nro_orden = v_real;
    select array_agg(distinct pago_id) into v_pagos from cc_pagos_aplicaciones where pedido_id = v_ped and pago_id is not null;
    delete from cc_pagos_aplicaciones where pedido_id = v_ped;
    delete from cc_pagos p
     where p.id = any(coalesce(v_pagos, '{}'::bigint[]))
       and not exists (select 1 from cc_pagos_aplicaciones a where a.pago_id = p.id);
    update cc_cuotas set monto_pagado = 0, estado = 'pendiente', fecha_pago = null, updated_at = now()
     where pedido_id = v_ped and estado <> 'cancelada';
  end if;

  -- ── deshacer un pedido: cancelar (staff) · reactivar / eliminar (solo admin) ──
  x := p_lote->'deshacer';
  if x is not null and jsonb_typeof(x) = 'object' then
    v_tipo := coalesce(x->>'tipo', '');
    if v_tipo not in ('cancelar','reactivar','eliminar') then raise exception 'No sé qué hacer con el pedido (%)', v_tipo; end if;
    if v_tipo in ('reactivar','eliminar') and not v_admin then
      raise exception 'Solo el administrador puede % un pedido', v_tipo;
    end if;
    v_ped := nullif(x->>'pedido_id','')::bigint;
    v_nro := nullif(btrim(coalesce(x->>'nro_orden','')), '');
    select nullif(btrim(nro_orden), ''), estado into v_real, v_est from pedidos_catalogo where id = v_ped for update;
    if not found then raise exception 'PEDIDO_CAMBIO: el pedido #% ya no existe', x->>'pedido_id'; end if;
    if v_nro is null or (v_real is not null and v_nro <> v_real)
       or (v_real is null and v_nro not in ('WEB-'||v_ped, '#'||v_ped)) then
      raise exception 'El número de orden no coincide con el pedido';
    end if;
    if v_tipo = 'cancelar' and v_est = 'cancelado' then
      raise exception 'PEDIDO_CAMBIO: el pedido % ya estaba cancelado', v_nro;
    end if;
    if v_tipo = 'reactivar' and v_est is distinct from 'cancelado' then
      raise exception 'PEDIDO_CAMBIO: el pedido % ya no está cancelado', v_nro;
    end if;
    if x ? 'estado' and coalesce(v_est,'') <> coalesce(x->>'estado','') then
      raise exception 'PEDIDO_CAMBIO: el pedido % cambió mientras lo tenías abierto (ahora está %). Abrilo de nuevo.', v_nro, coalesce(v_est, 'sin estado');
    end if;

    if v_tipo in ('cancelar','eliminar') and coalesce((x->>'borrar_cobros')::boolean, false) then
      delete from ventas where nro_orden = v_nro;
      select array_agg(distinct pago_id) into v_pagos from cc_pagos_aplicaciones where pedido_id = v_ped and pago_id is not null;
      delete from cc_pagos_aplicaciones where pedido_id = v_ped;
      delete from cc_pagos p
       where p.id = any(coalesce(v_pagos, '{}'::bigint[]))
         and not exists (select 1 from cc_pagos_aplicaciones a where a.pago_id = p.id);
    end if;
    if v_tipo = 'cancelar' then
      update cc_cuotas set estado = 'cancelada', updated_at = now()
       where pedido_id = v_ped and estado in ('pendiente','parcial','vencida');
    elsif v_tipo = 'reactivar' then
      update cc_cuotas set estado = 'pendiente', monto_pagado = 0, fecha_pago = null, updated_at = now()
       where pedido_id = v_ped and estado = 'cancelada';
    end if;
  end if;

  -- ── borrar un pago de cuenta corriente (solo admin) ──
  x := p_lote->'borrar_pago';
  if x is not null and jsonb_typeof(x) = 'object' then
    if not v_admin then raise exception 'Solo el administrador puede borrar un pago'; end if;
    select * into v_pago from cc_pagos where id = nullif(x->>'pago_id','')::bigint for update;
    if not found then raise exception 'PEDIDO_CAMBIO: ese pago ya no existe. Abrí la cuenta de nuevo.'; end if;
    if x ? 'monto' and abs(coalesce(v_pago.monto,0) - coalesce(nullif(x->>'monto','')::numeric, 0)) > 0.5 then
      raise exception 'PEDIDO_CAMBIO: ese pago cambió de monto. Abrí la cuenta de nuevo.';
    end if;
    if x ? 'aplicaciones' then
      select count(*) into v_n from cc_pagos_aplicaciones where pago_id = v_pago.id;
      if v_n <> coalesce(nullif(x->>'aplicaciones','')::int, 0) then
        raise exception 'PEDIDO_CAMBIO: ese pago ahora está aplicado a otros pedidos. Abrí la cuenta de nuevo.';
      end if;
    end if;
    for y in select * from jsonb_array_elements(coalesce(x->'ventas_de', '[]'::jsonb)) loop
      v_ped := nullif(y->>'pedido_id','')::bigint;
      v_nro := nullif(btrim(coalesce(y->>'nro_orden','')), '');
      if not exists (select 1 from cc_pagos_aplicaciones where pago_id = v_pago.id and pedido_id = v_ped) then
        raise exception 'El pedido #% no tiene nada de ese pago', y->>'pedido_id';
      end if;
      select nullif(btrim(nro_orden), '') into v_real from pedidos_catalogo where id = v_ped for update;
      if not found then raise exception 'PEDIDO_CAMBIO: el pedido #% ya no existe', y->>'pedido_id'; end if;
      if v_nro is null or (v_real is not null and v_nro <> v_real)
         or (v_real is null and v_nro not in ('WEB-'||v_ped, '#'||v_ped)) then
        raise exception 'El número de orden no coincide con el pedido';
      end if;
      delete from ventas where nro_orden = v_nro;
    end loop;
    delete from cc_pagos_aplicaciones where pago_id = v_pago.id;
    delete from cc_pagos where id = v_pago.id;
  end if;
end $$;


create or replace function public._cobro_post(p_lote jsonb) returns void
language plpgsql security definer set search_path to 'public', 'priv' as $$
declare
  c_fc constant text[] := array['pagada','pagada_at','pagada_monto','forma_cobro','recargo_aplicado','monto'];
  c_fi constant text[] := array['estado','entregado'];
  x jsonb; k text; v_sets text; v_n int;
begin
  for x in select * from jsonb_array_elements(coalesce(p_lote->'fin_cuotas', '[]'::jsonb)) loop
    v_sets := null;
    for k in select jsonb_object_keys(coalesce(x->'patch', '{}'::jsonb)) loop
      if not (k = any(c_fc)) then raise exception 'Campo de cuota de financiación no permitido: %', k; end if;
      v_sets := concat_ws(', ', v_sets, format('%I = r.%I', k, k));
    end loop;
    if v_sets is not null then
      execute format('update financiacion_cuotas c set %s from jsonb_populate_record(null::financiacion_cuotas, $1) r where c.id = $2', v_sets)
        using x->'patch', nullif(x->>'id','')::bigint;
      get diagnostics v_n = row_count;
      if v_n = 0 then raise exception 'La cuota de financiación #% no existe', x->>'id'; end if;
    end if;
  end loop;

  for x in select * from jsonb_array_elements(coalesce(p_lote->'financiaciones', '[]'::jsonb)) loop
    v_sets := null;
    for k in select jsonb_object_keys(coalesce(x->'patch', '{}'::jsonb)) loop
      if not (k = any(c_fi)) then raise exception 'Campo de financiación no permitido: %', k; end if;
      v_sets := concat_ws(', ', v_sets, format('%I = r.%I', k, k));
    end loop;
    if v_sets is not null then
      execute format('update financiaciones f set %s from jsonb_populate_record(null::financiaciones, $1) r where f.id = $2', v_sets)
        using x->'patch', nullif(x->>'id','')::bigint;
      get diagnostics v_n = row_count;
      if v_n = 0 then raise exception 'La financiación #% no existe', x->>'id'; end if;
    end if;
  end loop;

  if jsonb_array_length(coalesce(p_lote->'encargos', '[]'::jsonb)) > 0 then
    insert into encargos(vendedor_id, cliente_nombre, cliente_tel, producto_nombre, marca, cantidad, precio_unitario,
                         tipo_precio, sena, total, saldo, estado, notas, periodo)
    select r.vendedor_id, r.cliente_nombre, r.cliente_tel, r.producto_nombre, r.marca, coalesce(r.cantidad, 1),
           coalesce(r.precio_unitario, 0), coalesce(r.tipo_precio, 'fijo'), coalesce(r.sena, 0), coalesce(r.total, 0),
           coalesce(r.saldo, 0), coalesce(r.estado, 'pendiente'), r.notas, r.periodo
      from jsonb_array_elements(p_lote->'encargos') y, jsonb_populate_record(null::encargos, y) r;
  end if;

  -- eliminar un pedido (el permiso y el número de orden ya los revisó _cobro_pre): va al final de todo
  x := p_lote->'deshacer';
  if x is not null and jsonb_typeof(x) = 'object' and x->>'tipo' = 'eliminar' then
    delete from pedidos_estados_log where pedido_id = nullif(x->>'pedido_id','')::bigint;
    delete from pedidos_catalogo where id = nullif(x->>'pedido_id','')::bigint;
    get diagnostics v_n = row_count;
    if v_n = 0 then raise exception 'PEDIDO_CAMBIO: el pedido #% ya no existe', x->>'pedido_id'; end if;
  end if;
end $$;


revoke all on function public._cobro_pre(jsonb) from public, anon, authenticated;
revoke all on function public._cobro_post(jsonb) from public, anon, authenticated;
