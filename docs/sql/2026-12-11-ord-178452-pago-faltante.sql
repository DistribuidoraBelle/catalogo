-- 2026-12-11 · ORD-178452 (pedido 1830, cliente 298, total $325.900). PENDIENTE DE QUE GER CONFIRME CUÁNTO SE COBRÓ.
-- El 02/12 el cliente dejó $140.000 a cuenta (cc_pagos 136). Hoy David lo cobró desde "Gestionar → Cobrar seleccionados":
-- esa pantalla sumó el pedido entero otra vez (cobrado_total quedó en $465.900) y los $185.900 que entraron hoy no quedaron
-- anotados como pago. Efecto: la caja diaria de David da $185.900 de MENOS (saldo del sistema $177.225, caja −$8.675).
-- La pantalla ya está corregida (ventas.html › _mgConfirmarCobro). Esto arregla el dato, SI lo cobrado hoy fueron $185.900:
with pago as (
  insert into public.cc_pagos (cliente_id, monto, forma_pago, fecha, vendedor_id, registrado_por, nota, saldo_a_favor)
  values (298, 185900, 'efectivo', '2026-12-11', 1, 'David', 'Cobro final pedido ORD-178452 (anotado por corrección: la pantalla no lo registró)', 0)
  returning id
)
insert into public.cc_pagos_aplicaciones (pago_id, pedido_id, monto_aplicado, cubrio_pedido_completo)
select id, 1830, 185900, true from pago;
update public.pedidos_catalogo set cobrado_total = 325900, cobrado_parcial = 325900 where id = 1830 and cobrado_total = 465900;
-- control: select public._saldo_vendedor_calc(1);  → "coincide": true
