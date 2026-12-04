-- 2026-12-04 · PEDIDOS EN VIAJE · "Agregar al stock" en UN paso, en el servidor (todo o nada) + registro + alertas
--
-- Qué pasaba: belle.html › _doAgregarAlStock sumaba producto por producto desde el navegador (~2 s cada uno: marcar el
-- renglón, ajustar_stock, costo, movimiento, reclamo…). Si la app pasaba a segundo plano o se cortaba la señal, el pedido
-- quedaba A MEDIAS, seguía "controlado", no ofrecía el aviso a clientes y nadie se enteraba. Pasó con PED-162896 (2/11) y
-- con PED-867758 (4/12: entraron 11 de 16 productos; 9 unidades quedaron "en viaje").
--
-- Ahora el panel llama UNA función y muestra el resultado:
--
--   pedido_agregar_al_stock(p_pedido, p_usuario, p_forzar)     ← la que llama el panel (solo staff)
--       · corre _pedido_stock_aplicar dentro de un bloque: si algo falla se deshace TODO, se anota en pedidos_stock_log
--         (tipo 'error'), se avisa al admin (notificaciones_staff + push) y devuelve {ok:false, error}.
--       · si sale bien anota tipo 'agregado' y devuelve {ok:true, agregados[], descontados[], saltados[], ya_procesados[], unidades}.
--       · {requiere_confirmacion:true, items[]} si hay renglones en el estado viejo 'controlado' (posible doble suma): el panel
--         pregunta y vuelve a llamar con p_forzar=true. · {ya_estaba:true} si el pedido ya estaba 'recibido' (no hace nada).
--   _pedido_stock_aplicar(p_pedido, p_usuario, p_forzar)        ← interna (sin permisos para la app). MISMAS reglas que tenía el panel:
--       · exige pedido en estado 'controlado' y lo bloquea (FOR UPDATE) → dos toques a la vez no duplican.
--       · renglón macheado/controlado/borrador_match con producto y recibidas > 0:
--             ok = recibidas − falladas (si da 0 se saltea) · estado → 'parcial' si pedidas − ok − falladas > 0, si no 'en_stock'
--             ajustar_stock(+ok, en_viaje −recibidas, 'Recepción pedido proveedor')  (de "en viaje" sale TODO lo que llegó, también lo fallado)
--             costo_ind = promedio ponderado con precio_usd (2 decimales) · ultimo_ingreso_at = now() · movimientos_stock tipo 'proveedor'
--             reclamo 'Faltante parcial…' (alta) si faltan · reclamo 'Producto fallado…' si hay falladas
--       · renglón faltante / pendiente_catalogo, o macheado con 0 recibidas (se re-clasifica a 'faltante'):
--             ajustar_stock(en_viaje −pedidas, 'Faltante pedido proveedor') + reclamo 'Faltante en pedido proveedor'
--       · renglón con recibidas pero SIN producto del catálogo → no se agrega y va en saltados[] (el panel lo muestra en rojo).
--       · al final pedido → 'recibido'. Si todos los renglones ya estaban en_stock/parcial (corrida vieja cortada) solo lo cierra.
--       · control interno: si ajustar_stock no devuelve ok o el stock no queda en lo esperado → excepción → no queda nada.
--   pedidos_stock_log        registro: tipo agregado | error | alerta (lo lee el staff; nadie lo escribe desde la app).
--   pedidos_stock_vigia()    cron `belle-pedidos-stock-vigia` (cada 15 min): avisa al admin, una vez cada 12 hs por pedido, si un
--                            pedido lleva más de 20 min 'controlado' sin agregarse, o quedó a medias (parte en_stock y parte no).
--   belle_chequeo_diario     controles nuevos: 16 `en_viaje_no_coincide` (el "en viaje" de cada producto vs lo que dicen los pedidos
--                            abiertos: abiertos → pedidas, salvo en_stock 0 y parcial pedidas−recibidas; recibidos → solo lo pendiente
--                            de los parciales) y 17 `pedido_sin_agregar` (pedidos 'controlado' hace más de 3 hs).
--
-- Probado antes de enchufarlo (todo dentro de DO … raise exception, sin dejar rastro), contra el pedido real PED-867758:
--   · los 5 renglones pendientes entran, "en viaje" baja lo que corresponde, costo y reingreso igual que el método viejo,
--     los movimientos salen con el mismo texto, el pedido queda 'recibido' y una segunda llamada no hace nada;
--   · con un error provocado en el ÚLTIMO producto: stock, en viaje y costos quedan idénticos, 0 movimientos, queda el log y el aviso;
--   · parcial (2 de 3), fallado (3 con 1 roto), faltante (0 recibidas) y renglón en estado viejo 'controlado' (pide confirmación);
--   · pedido sin controlar → se rechaza; vigía avisa una sola vez; el chequeo diario detecta los dos problemas nuevos.
--
-- El texto completo de las funciones quedó en el historial de migraciones del proyecto (supabase_migrations.schema_migrations,
-- `pedido_agregar_al_stock_atomico`) y se vuelca con:
--   select pg_get_functiondef('public._pedido_stock_aplicar(bigint,text,boolean)'::regprocedure);
--   select pg_get_functiondef('public.pedido_agregar_al_stock(bigint,text,boolean)'::regprocedure);
--   select pg_get_functiondef('public.pedidos_stock_vigia()'::regprocedure);
--
-- Auditoría del 4/12 (por si vuelve la duda): pedidos recibidos del 27/10 al 24/11 reconstruidos desde los respaldos → 966 unidades
-- marcadas como llegadas, 966 en el stock (913 por recepción + 53 por "Agregar faltante" el 1/12). "En viaje" = 286 u. en 97 productos,
-- igual a los pedidos abiertos. El único pedido a medias era PED-867758.

create table if not exists public.pedidos_stock_log (
  id bigint generated always as identity primary key,
  pedido_id bigint,
  nro_pedido text,
  tipo text not null,            -- agregado | error | alerta
  ok boolean not null default true,
  usuario text,
  resultado jsonb,
  error text,
  created_at timestamptz not null default now()
);
-- select cron.schedule('belle-pedidos-stock-vigia', '*/15 * * * *', 'select public.pedidos_stock_vigia();');
