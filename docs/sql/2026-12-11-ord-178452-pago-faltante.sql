-- 2026-12-11 · ORD-178452 (pedido 1830, cliente 298, total $325.900). APLICADO el 2026-12-11 (pago 161). No volver a correr.
-- El 02/12 el cliente dejó $140.000 en efectivo (cc_pagos 136), que quedaron aplicados a este pedido. El 11/12 David lo cobró
-- desde "Gestionar → Cobrar seleccionados": la pantalla creó las ventas por el total pero NO anotó el pago de ese día y dejó
-- cobrado_total en $465.900. David confirmó (por Ger) que ese día el cliente le dio $325.900 en efectivo, el pedido entero.
-- Entonces: (1) se anota el pago de $325.900 del 11/12 sobre este pedido; (2) los $140.000 del 02/12 ya no corresponden a este
-- pedido: pasan a cuenta del pedido reservado más viejo del cliente, ORD-371559 (pedido 1890, $205.000), que queda con cobro parcial.
-- Probado en seco: _saldo_vendedor_calc(1) → saldo $317.225 = control $317.225, "coincide": true; "cobrado hoy" $325.900.
-- La pantalla ya está corregida (ventas.html › _mgConfirmarCobro).
do $$
declare v_pago bigint; v_n1 int; v_n2 int; v_n3 int;
begin
  insert into public.cc_pagos (cliente_id, monto, forma_pago, fecha, vendedor_id, registrado_por, nota, saldo_a_favor)
  values (298, 325900, 'efectivo', '2026-12-11', 1, 'David', 'Cobro pedido ORD-178452 completo en efectivo (anotado por corrección: la pantalla no registró el pago)', 0)
  returning id into v_pago;
  insert into public.cc_pagos_aplicaciones (pago_id, pedido_id, monto_aplicado, cubrio_pedido_completo) values (v_pago, 1830, 325900, true);
  update public.cc_pagos_aplicaciones set pedido_id = 1890, cubrio_pedido_completo = false where id = 150 and pedido_id = 1830 and pago_id = 136; get diagnostics v_n1 = row_count;
  update public.cc_pagos set nota = 'Seña del 2/12. Estaba aplicada a ORD-178452; el 11/12 ese pedido se cobró entero en efectivo, así que pasó a cuenta de ORD-371559' where id = 136 and nota is null;
  update public.pedidos_catalogo set cobrado_total = 325900, cobrado_parcial = 325900 where id = 1830 and cobrado_total = 465900; get diagnostics v_n2 = row_count;
  update public.pedidos_catalogo set estado = 'cobrado_parcial', cobrado_total = 140000 where id = 1890 and estado = 'reservado' and coalesce(cobrado_total,0) = 0; get diagnostics v_n3 = row_count;
  if v_n1 <> 1 or v_n2 <> 1 or v_n3 <> 1 then raise exception 'Algo cambió (%/%/%): no se guardó nada', v_n1, v_n2, v_n3; end if;
end $$;
-- Para deshacer: borrar el pago nuevo y su aplicación, devolver la aplicación 150 al pedido 1830, y los dos pedidos a como estaban
-- (1830: cobrado_total 465900 / cobrado_parcial 465900 · 1890: estado 'reservado', cobrado_total 0).
