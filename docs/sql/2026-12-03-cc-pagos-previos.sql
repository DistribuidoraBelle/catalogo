-- 2026-12-03 · "Tengo encima" del vendedor contaba dos veces la cuenta corriente cobrada en un período anterior.
--
-- Caso real (David, Sem 06/Dic): tres pedidos en cuenta corriente se cobraron en parte la semana anterior ($915.000) y se
-- terminaron de pagar esta. Lo cobrado antes ya venía adentro del "saldo arrastrado"; al saldarse, la venta de esta semana
-- trae el pedido ENTERO → esos $915.000 quedaban sumados dos veces en las pantallas (el sistema decía $2.601.867 y lo
-- correcto era $1.686.867). El cierre de período (cerrar_periodo, v_pp) SIEMPRE lo restó bien: el error era solo de las
-- pantallas que calculan el saldo en vivo (app del vendedor: Dinero, Historial y Mi dinero; panel: inicio, rendición y
-- vista previa del cierre). La pestaña Vendedores del panel ya lo restaba.
--
-- Esta vista deja esa resta a mano para todas. Filtrar con periodo_pago=neq.<período actual>.
create or replace view public.v_cc_pagos_previos with (security_invoker = true) as
select vv.vendedor_id,
       p.id          as pedido_id,
       p.nro_orden,
       cp.id         as pago_id,
       cp.periodo    as periodo_pago,
       cp.fecha,
       a.monto_aplicado as monto
  from public.cc_pagos_aplicaciones a
  join public.cc_pagos cp on cp.id = a.pago_id
  join public.pedidos_catalogo p on p.id = a.pedido_id
  join (select distinct vendedor_id, nro_orden
          from public.ventas
         where estado = 'confirmada' and nro_orden is not null) vv on vv.nro_orden = p.nro_orden
 where coalesce(cp.periodo,'') <> '';

revoke all on public.v_cc_pagos_previos from anon;
grant select on public.v_cc_pagos_previos to authenticated, service_role;

-- Control: tiene que dar lo mismo que el cierre simulado.
--   select sum(monto) from v_cc_pagos_previos
--    where vendedor_id=1 and periodo_pago<>(select valor from configuracion where clave='periodo_actual');
--   select (cerrar_periodo('x', array[1], true))->'vendedores'->0->>'pagos_previos';
