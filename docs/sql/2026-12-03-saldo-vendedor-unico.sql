-- 2026-12-03 · UNA sola cuenta del saldo del vendedor ("Tengo encima"), en el servidor.
--
-- Antes cada pantalla (3 de la app del vendedor, 5 del panel) hacía su propia cuenta y el cierre de período otra: al
-- cambiar una regla quedaban desparejas (ver 2026-12-03-cc-pagos-previos.sql). Ahora todas muestran lo que devuelve
-- saldo_vendedor() / saldos_vendedores(); la cuenta local de cada pantalla queda solo como respaldo si el servidor no contesta.
--
--   _saldo_vendedor_calc(vid)  interna (sin permisos para la app). Devuelve el desglose + un CONTROL hecho por otro camino:
--       saldo   = ventas abiertas − pagos de CC de períodos anteriores + cobros de CC sin venta − gastos − entregado + enviado + arrastrado
--       control = arrastrado + enviado + pagos de CC registrados en el período + ventas de pedidos SIN pagos de CC − gastos − entregado
--       coincide = |saldo − control| < 1
--   saldo_vendedor(vid)        la que llama la app del vendedor: solo el suyo (el admin, el de cualquiera).
--   saldos_vendedores()        la que llama el panel: todos, como {"1": {...}, "2": {...}}. Solo admin.
--
-- Chequeo diario, control 15 (`saldo_no_cierra`): para cada vendedor compara el saldo con el control y con lo que daría
-- cerrar_periodo(…, dry) en ese momento. Si alguien cambia una de las cuentas sin la otra, avisa a la mañana siguiente.
--
-- Probar que el control detecta un problema, sin dejar rastro:
--   do $$ declare v bigint; c jsonb; begin
--     select v.id into v from ventas v join pedidos_catalogo pc on pc.nro_orden=v.nro_orden
--      where v.vendedor_id=1 and v.estado='confirmada'
--        and exists (select 1 from cc_pagos_aplicaciones a where a.pedido_id=pc.id) limit 1;
--     update ventas set total=total-1000 where id=v;
--     raise exception 'SIN GUARDAR %', (belle_chequeo_diario(false))->'problemas';
--   end $$;

create or replace function public._saldo_vendedor_calc(p_vid integer)
returns jsonb
language plpgsql stable security definer
set search_path to 'public','priv'
as $$
declare
  v_per text;
  v_tvb numeric; v_pp numeric; v_tg numeric; v_tr numeric; v_te numeric; v_ta numeric; v_tcc numeric;
  v_efec numeric; v_transf numeric; v_nv integer; v_np integer;
  v_pagos numeric; v_vsin numeric; v_saldo numeric; v_ctrl numeric;
begin
  select valor into v_per from configuracion where clave='periodo_actual';

  select coalesce(sum(total),0), count(*), count(distinct nro_orden),
         coalesce(sum(total) filter (where lower(coalesce(forma_cobro,'efectivo'))='efectivo'),0),
         coalesce(sum(total) filter (where lower(coalesce(forma_cobro,'efectivo'))<>'efectivo'),0)
    into v_tvb, v_nv, v_np, v_efec, v_transf
    from ventas where vendedor_id=p_vid and estado='confirmada';

  select coalesce(sum(a.monto_aplicado),0) into v_pp
    from cc_pagos_aplicaciones a join cc_pagos cp on cp.id=a.pago_id
   where coalesce(cp.periodo,'')<>'' and cp.periodo<>v_per
     and a.pedido_id in (
       select p.id from pedidos_catalogo p where p.nro_orden in (
         select distinct nro_orden from ventas
          where vendedor_id=p_vid and estado='confirmada' and nro_orden is not null));

  select coalesce(sum(monto),0) into v_tg
    from gastos_vendedor
   where vendedor_id=p_vid and periodo_cerrado=false and aprobado is true
     and not (p_vid=3 and (lower(coalesce(concepto,'')) like 'comision marcela%' or lower(coalesce(concepto,'')) like 'comisión marcela%'));

  select coalesce(sum(monto) filter (where tipo<>'envio_dinero'),0),
         coalesce(sum(monto) filter (where tipo='envio_dinero'),0)
    into v_tr, v_te
    from rendiciones where vendedor_id=p_vid and estado='aprobada' and tipo not in ('saldo_arrastrado','reclamo') and periodo=v_per;

  select coalesce(sum(monto),0) into v_ta
    from rendiciones where vendedor_id=p_vid and estado='aprobada' and tipo='saldo_arrastrado' and periodo=v_per;

  select coalesce(sum(monto_neto),0) into v_tcc
    from v_cobros_cc_saldo where vendedor_id=p_vid and periodo=v_per;

  v_saldo := v_tvb - v_pp - v_tg - v_tr + v_ta + v_te + v_tcc;

  -- control por otro camino: la plata que entró de verdad
  select coalesce(sum(monto),0) into v_pagos from cc_pagos where vendedor_id=p_vid and periodo=v_per;
  select coalesce(sum(v.total),0) into v_vsin
    from ventas v left join pedidos_catalogo pc on pc.nro_orden=v.nro_orden
   where v.vendedor_id=p_vid and v.estado='confirmada'
     and (pc.id is null or not exists (select 1 from cc_pagos_aplicaciones a where a.pedido_id=pc.id));
  v_ctrl := v_ta + v_te + v_pagos + v_vsin - v_tg - v_tr;

  return jsonb_build_object(
    'vendedor_id', p_vid, 'periodo', v_per,
    'vendido', v_tvb, 'vendido_efectivo', v_efec, 'vendido_otras', v_transf, 'n_ventas', v_nv, 'n_pedidos', v_np,
    'pagos_previos', v_pp, 'cobros_cc', v_tcc, 'gastos', v_tg, 'entregado', v_tr, 'enviado', v_te, 'arrastrado', v_ta,
    'saldo', v_saldo, 'saldo_control', v_ctrl, 'coincide', abs(v_saldo - v_ctrl) < 1,
    'calculado_at', now());
end;
$$;
revoke all on function public._saldo_vendedor_calc(integer) from public, anon, authenticated;

create or replace function public.saldo_vendedor(p_vendedor integer default null)
returns jsonb
language plpgsql stable security definer
set search_path to 'public','priv'
as $$
declare v_vid integer := p_vendedor;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') then
    if not public.is_staff() then raise exception 'No autorizado'; end if;
    if not public.is_admin() then
      if v_vid is null then v_vid := public.mi_vendedor_id(); end if;
      if v_vid is null or v_vid is distinct from public.mi_vendedor_id() then raise exception 'Solo podés ver tu propio saldo'; end if;
    end if;
  end if;
  if v_vid is null then raise exception 'Falta el vendedor'; end if;
  return public._saldo_vendedor_calc(v_vid);
end;
$$;
revoke all on function public.saldo_vendedor(integer) from public, anon;
grant execute on function public.saldo_vendedor(integer) to authenticated, service_role;

create or replace function public.saldos_vendedores()
returns jsonb
language plpgsql stable security definer
set search_path to 'public','priv'
as $$
declare v_out jsonb := '{}'::jsonb; r record;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_admin() then
    raise exception 'Solo el admin puede ver los saldos de todos';
  end if;
  for r in select id::integer as id from vendedores order by id loop
    v_out := v_out || jsonb_build_object(r.id::text, public._saldo_vendedor_calc(r.id));
  end loop;
  return v_out;
end;
$$;
revoke all on function public.saldos_vendedores() from public, anon;
grant execute on function public.saldos_vendedores() to authenticated, service_role;

-- El control 15 se agregó a belle_chequeo_diario insertando este bloque antes de "-- 14) respaldo diario":
--
--   declare r15 record; c15 jsonb; s15 numeric; e15 text := ''; n15 integer := 0;
--   begin
--     for r15 in select id::integer as id, nombre from vendedores order by id loop
--       c15 := public._saldo_vendedor_calc(r15.id);
--       begin s15 := ((public.cerrar_periodo('x', array[r15.id], true))->'vendedores'->0->>'saldo')::numeric;
--       exception when others then s15 := null; end;
--       if not coalesce((c15->>'coincide')::boolean, false)
--          or (s15 is not null and abs(s15 - (c15->>'saldo')::numeric) >= 1) then
--         n15 := n15 + 1;
--         e15 := e15 || r15.nombre || ': saldo $' || round((c15->>'saldo')::numeric) || ' · por plata que entró $'
--                    || round((c15->>'saldo_control')::numeric) || coalesce(' · cierre $' || round(s15), '') || '; ';
--       end if;
--     end loop;
--     if n15 > 0 then
--       v_prob := v_prob || jsonb_build_object('clave','saldo_no_cierra',
--         'titulo','El saldo de un vendedor no coincide con la plata que entró','n',n15,'ejemplos',left(e15,200));
--     end if;
--   exception when others then null; end;
