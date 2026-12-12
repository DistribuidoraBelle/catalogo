-- ════════════════════════════════════════════════════════════════════════════
-- ENVÍO SEGÚN ANDREANI (2026-12-12, regla que confirmó Ger) — APLICADO (migración envio_segun_andreani_2026_12_12)
--
-- Regla de envíos:
--   · Gratis en la ciudad de Córdoba (siempre) y a todo el país llevando 5 unidades o más.
--   · De 1 a 4 unidades fuera de Córdoba: el cliente paga lo que cobre Andreani. El vendedor va al correo, le cobra al
--     cliente ESE monto (suele ser menos de $10.000) y lo paga ahí: se equilibra. Por eso esa plata NO entra al saldo ni
--     a la caja del vendedor, y NO se suma al total del pedido.
--
-- Esto DESHACE docs/sql/2026-12-12-envio-cobrado-venta.sql (la venta 'ENV-…' que sumaba el envío al saldo): estuvo
-- aplicada unas horas el 12/12 y no llegó a anotar ninguna venta. Ese archivo queda solo como historia: no volver a correrlo.
--
-- envio_costo_real = cuánto cobró Andreani. Lo anota el vendedor desde Gestionar, si quiere. Es SOLO un dato.
-- El catálogo ya no suma tarifa: de 1 a 4 fuera de Córdoba el pedido entra con costo_envio = 0 y envio_a_confirmar = true.
-- costo_envio > 0 queda solo en pedidos viejos (20 cobrados y 5 cancelados al 12/12).
-- ════════════════════════════════════════════════════════════════════════════

drop trigger if exists trg_pedido_envio_venta on public.pedidos_catalogo;
drop trigger if exists trg_pedido_envio_venta_ins on public.pedidos_catalogo;
drop trigger if exists trg_pedido_envio_venta_del on public.pedidos_catalogo;
drop function if exists public._trg_pedido_envio_venta();
drop function if exists public._trg_pedido_envio_venta_borrar();

alter table public.pedidos_catalogo add column if not exists envio_costo_real numeric;
alter table public.pedidos_catalogo drop constraint if exists pedidos_envio_costo_real_chk;
alter table public.pedidos_catalogo add constraint pedidos_envio_costo_real_chk
  check (envio_costo_real is null or (envio_costo_real >= 0 and envio_costo_real < 10000000));
comment on column public.pedidos_catalogo.envio_costo_real is
  'Cuánto cobró Andreani por el envío (dato informativo que anota el vendedor). No suma a la deuda, al saldo ni a la caja.';

update public.config_pago set andreani_mensaje_default = 'El costo del envío lo cobra Andreani según tu zona. Tu vendedor te lo confirma antes de despachar.'
 where id = 1 and coalesce(andreani_mensaje_default, '') in ('', 'Cotización a confirmar por zona');
