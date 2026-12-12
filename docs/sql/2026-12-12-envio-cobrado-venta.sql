-- ════════════════════════════════════════════════════════════════════════════
-- LA PLATA DEL ENVÍO ENTRA AL SALDO Y A LA CAJA DEL VENDEDOR  (2026-12-12, pedido de Ger)
-- ESTADO: ⛔ DESHECHO el mismo 2026-12-12 (ver 2026-12-12-envio-segun-andreani.sql). NO VOLVER A CORRERLO.
-- Ger aclaró que el vendedor le cobra al cliente lo que cobra Andreani y lo paga en el correo: no hay que sumárselo al saldo.
-- Estuvo aplicado unas horas y no anotó ninguna venta. Queda solo como historia.
--
-- Regla de Ger: si el envío lo paga el cliente (lo que vale por defecto), esa plata la cobra el vendedor y
-- "se suma a la plata que tiene encima". Hasta ahora el sistema solo registraba los productos.
--
-- Cómo: cuando un pedido con costo de envío a cargo del cliente queda COBRADO, la base anota sola una venta
--   segmento 'envio' · nro_orden 'ENV-<nro del pedido>' · "🚚 Envío — WEB-123456 (cliente)" · total = costo_envio
--   a nombre del vendedor al que se le acreditaron las ventas de ese pedido (y con su misma forma de cobro).
-- Como es una venta confirmada del vendedor, entra sola en: _saldo_vendedor_calc (y su control), la caja diaria
-- (_caja_actual la toma como una venta sin pedido), el cierre de período y Reportes (ingreso sin costo, no cuenta como unidad:
-- ver 'envio' en belle.html y js/reportes-pro.js). NO toca el total del pedido, ni los cobros, ni las cuotas:
-- los controles que comparan "ventas del pedido contra su total" no la ven (tiene otro número de orden).
--
-- Se saca sola (si la venta sigue abierta, 'confirmada') cuando: el pedido deja de estar cobrado (se anula el cobro, se
-- reactiva), el envío pasa a "lo asume la empresa", o el pedido se elimina. Si el período ya cerró, no se toca.
-- Volver a guardar el mismo estado no duplica (el disparador solo corre si cambió estado / costo_envio / envio_paga)
-- y los pedidos viejos ya cobrados NO reciben nada retroactivo.
--
-- El disparador es DIFERIDO (corre al terminar la transacción) a propósito: cobro_atomico marca el pedido como cobrado y
-- crea las ventas en la misma transacción; al final ya están las ventas y se puede ver a quién acreditar.
--
-- Prueba en seco (dentro de un DO … raise exception hay que forzarlo con: execute 'set constraints all immediate'):
--   pedido abierto con envío → 0 ventas ENV; se cobra → 1 venta ENV al vendedor que cobró, saldo +envío, coincide = true,
--   aparece en _caja_actual; repetir estado → sigue 1; empresa → 0; cliente → 1; anular → 0; eliminar pedido → 0;
--   pedido viejo cobrado tocado sin cambios → 0.
-- ════════════════════════════════════════════════════════════════════════════

create or replace function public._trg_pedido_envio_venta()
 returns trigger language plpgsql security definer set search_path to 'public', 'priv'
as $fn$
declare p public.pedidos_catalogo; v_nro text; v_monto numeric; v_ex public.ventas; v_ref record; v_cli text; v_per text;
begin
  select * into p from pedidos_catalogo where id = new.id;
  if not found then return null; end if;      -- se borró en la misma operación: lo limpia el disparador de borrado
  v_nro := 'ENV-' || coalesce(nullif(p.nro_orden, ''), '#' || p.id);
  v_monto := case when p.estado = 'cobrado' and coalesce(p.costo_envio, 0) > 0 and p.envio_paga is distinct from 'empresa'
                  then round(p.costo_envio) else 0 end;
  select * into v_ex from ventas
   where nro_orden = v_nro and segmento = 'envio' and coalesce(estado, '') not in ('eliminada_admin', 'eliminada', 'cancelada')
   order by id desc limit 1;
  if v_monto > 0 then
    if v_ex.id is null then
      -- se acredita a quien se le acreditaron las ventas del pedido
      select vendedor_id, forma_cobro, origen into v_ref from ventas
       where nro_orden = p.nro_orden and estado = 'confirmada' and segmento <> 'envio' order by id desc limit 1;
      select valor into v_per from configuracion where clave = 'periodo_actual';
      v_cli := public._caja_cliente(p.cliente_nombre, p.notas, p.cliente_id);
      insert into ventas(vendedor_id, producto_id, producto_nombre, cantidad, precio_unitario, segmento, total, periodo, estado,
                         origen, forma_cobro, nro_orden, costo_unit, costo_origen)
      values (coalesce(v_ref.vendedor_id, p.vendedor_id), null,
              left('🚚 Envío — ' || coalesce(nullif(p.nro_orden, ''), '#' || p.id) || coalesce(' (' || v_cli || ')', ''), 200),
              1, v_monto::int, 'envio', v_monto::int, coalesce(v_per, ''), 'confirmada',
              coalesce(v_ref.origen, 'catalogo'), coalesce(v_ref.forma_cobro, nullif(p.forma_pago, ''), 'efectivo'), v_nro, 0, 'envio');
    elsif v_ex.estado = 'confirmada' and v_ex.total is distinct from v_monto::int then
      update ventas set total = v_monto::int, precio_unitario = v_monto::int where id = v_ex.id;
    end if;
  elsif v_ex.id is not null and v_ex.estado = 'confirmada' then
    delete from ventas where id = v_ex.id;
  end if;
  return null;
end
$fn$;

create or replace function public._trg_pedido_envio_venta_borrar()
 returns trigger language plpgsql security definer set search_path to 'public', 'priv'
as $fn$
begin
  if coalesce(old.costo_envio, 0) > 0 then
    delete from ventas
     where nro_orden = 'ENV-' || coalesce(nullif(old.nro_orden, ''), '#' || old.id) and segmento = 'envio' and estado = 'confirmada';
  end if;
  return old;
end
$fn$;

revoke all on function public._trg_pedido_envio_venta() from public, anon, authenticated;
revoke all on function public._trg_pedido_envio_venta_borrar() from public, anon, authenticated;

drop trigger if exists trg_pedido_envio_venta on public.pedidos_catalogo;
create constraint trigger trg_pedido_envio_venta after update of estado, costo_envio, envio_paga on public.pedidos_catalogo
  deferrable initially deferred for each row
  when ((coalesce(new.costo_envio, 0) > 0 or coalesce(old.costo_envio, 0) > 0)
        and (old.estado is distinct from new.estado or old.costo_envio is distinct from new.costo_envio
             or old.envio_paga is distinct from new.envio_paga))
  execute function public._trg_pedido_envio_venta();

drop trigger if exists trg_pedido_envio_venta_ins on public.pedidos_catalogo;
create constraint trigger trg_pedido_envio_venta_ins after insert on public.pedidos_catalogo
  deferrable initially deferred for each row
  when (coalesce(new.costo_envio, 0) > 0 and new.estado = 'cobrado')
  execute function public._trg_pedido_envio_venta();

drop trigger if exists trg_pedido_envio_venta_del on public.pedidos_catalogo;
create trigger trg_pedido_envio_venta_del after delete on public.pedidos_catalogo
  for each row execute function public._trg_pedido_envio_venta_borrar();
