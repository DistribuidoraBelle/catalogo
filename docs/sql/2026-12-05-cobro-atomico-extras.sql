-- OJO: _cobro_pre y _cobro_post se volvieron a definir (mismo contenido + cancelar / reactivar / eliminar / borrar pago)
--   en 2026-12-05-cobro-atomico-deshacer.sql. La versión vigente es la de ese archivo.
-- ═══════════════════════════════════════════════════════════════════════════
-- COBROS EN UN SOLO PASO · agregados (2026-12-05)
-- Tres cosas más que cobro_atomico puede llevar en el mismo lote (todo o nada):
--   · anular:          {pedido_id, nro_orden}  → anular el cobro de un pedido (SOLO el administrador):
--                      borra sus ventas, sus aplicaciones de pago (y el pago si queda sin aplicaciones)
--                      y deja sus cuotas en pendiente. El stock y el estado del pedido van en el mismo
--                      lote por las secciones de siempre (ajustes / pedidos / logs).
--   · guardas_fin:     [{cuota_id, monto}]     → la cuota de financiación tiene que seguir impaga y con
--                      el mismo monto que leyó la app (si no, no se guarda nada)
--     fin_cuotas:      [{id, patch}]           → financiacion_cuotas (pagada, pagada_at, pagada_monto,
--                      forma_cobro, recargo_aplicado, monto)
--     financiaciones:  [{id, patch}]           → financiaciones (estado, entregado)
--   · encargos:        [fila]                  → alta de un encargo (junto con la venta de su seña)
-- Se enganchan a cobro_atomico con dos llamadas: _cobro_pre (después de las guardas, antes de escribir)
-- y _cobro_post (al final). Nadie más puede ejecutarlas.
-- ═══════════════════════════════════════════════════════════════════════════

create or replace function public._cobro_pre(p_lote jsonb) returns void
language plpgsql security definer set search_path to 'public', 'priv' as $$
declare
  g jsonb; x jsonb; c financiacion_cuotas%rowtype;
  v_ped bigint; v_nro text; v_real text; v_pagos bigint[];
begin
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
    if coalesce(auth.role(),'') in ('anon','authenticated') and not public.es_admin_base() then
      raise exception 'Solo el administrador puede anular un cobro';
    end if;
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
end $$;

revoke all on function public._cobro_pre(jsonb) from public, anon, authenticated;
revoke all on function public._cobro_post(jsonb) from public, anon, authenticated;

-- enganche en cobro_atomico (se hace una sola vez; si ya está, no toca nada)
do $$
declare d text; n text;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace s on s.oid = p.pronamespace
   where s.nspname = 'public' and p.proname = 'cobro_atomico';
  if position('_cobro_pre' in d) > 0 then return; end if;
  n := replace(d, E'  x := p_lote->''pago'';', E'  perform public._cobro_pre(p_lote);\n\n  x := p_lote->''pago'';');
  n := replace(n, E'  v_out := jsonb_build_object(''pago_id''', E'  perform public._cobro_post(p_lote);\n\n  v_out := jsonb_build_object(''pago_id''');
  if position('_cobro_pre(p_lote)' in n) = 0 or position('_cobro_post(p_lote)' in n) = 0 then
    raise exception 'No se encontraron los puntos de enganche en cobro_atomico';
  end if;
  execute n;
end $$;
