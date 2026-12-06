-- ═══ NAVIDAD · lo que vive en la base (Supabase) — respaldo del 2026-12-06 ═══════════════════════════════════════════
-- Para relanzar en otro año: correr este archivo (es idempotente: si ya existe, solo actualiza fechas y llaves) y después
-- docs/sql/2026-12-06-navidad-rotacion.sql (tablas, funciones y el reloj de la rotación) si las funciones no están.
-- Cambiar el año en las DOS fechas marcadas con <<AÑO>> antes de correrlo.

-- 1) la pestaña "Navidad" (va primera: orden -1)
insert into public.pestanas_catalogo (id, slug, nombre, orden, activa, marcas_modo, marcas_lista, cant_destacar, marcas_carrusel, marcas_excluidas, mostrar_mas_vendidos, mostrar_ultimos_ingresos)
values (14, 'navidad', 'Navidad', -1, false, 'auto', '[]'::jsonb, 0, false, '[]'::jsonb, false, false)
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, orden = excluded.orden;

-- 2) la campaña (queda PAUSADA: se activa desde el panel, Ofertas → Navidad, cuando Ger diga)
insert into public.ofertas_campanias (id, slug, nombre, descripcion, activa, pestana_id, color_botones, tab_destacada, mostrar_pestana,
  tab_color_fondo, tab_color_texto, tab_color_acento, color_oferta_texto, color_oferta_etiqueta, color_oferta_recuadro, solo_efectivo_local, abrir_pestana_al_entrar)
values ('9a69bcaa-217c-4bc0-89ba-2d49ea7d9748', 'navidad', 'Navidad <<AÑO>>',
  'Navidad en Belle · árbol de ofertas (bolitas y regalos) + ofertas de cada día. Temática navideña de todo el catálogo.',
  false, 14, '#d81e2c', true, true, '#d81e2c', '#ffffff', '#f2b93b', '#1d1a3a', '#178a55', '#d81e2c', false, false)
on conflict (id) do update set activa = false, nombre = excluded.nombre;

-- 3) la oferta de la campaña: precio único (el precio de cada producto lo pone la rotación). Termina el 26/12 00:00 de Argentina.
insert into public.ofertas (id, campania_id, tipo, activa, etiqueta, color_fondo, color_acento, fecha_desde, fecha_hasta, regalo_por_multiplo)
values ('6424cbb9-9a39-49d9-a178-8798ad4fc0fa', '9a69bcaa-217c-4bc0-89ba-2d49ea7d9748', 'precio_unico', true, 'NAVIDAD', '#d81e2c', '#ffffff',
  null, '<<AÑO>>-12-26T00:00:00-03:00', false)
on conflict (id) do update set activa = true, fecha_desde = null, fecha_hasta = excluded.fecha_hasta;

-- 4) las reglas de la rotación (una fila por lugar del árbol): 1-5 bolitas, 6-9 regalos
insert into public.navidad_plan (orden, cat, ganancia_pct) values
  (1,'3',22),(2,'3',22),(3,'2',24),(4,'2',24),(5,'1',25),(6,'N',20),(7,'N',20),(8,'N',20),(9,'N',20)
on conflict (orden) do update set cat = excluded.cat, ganancia_pct = excluded.ganancia_pct;

-- 5) la llave de la rotación (con la campaña activa + esto en 'on', el reloj arma las 9 ofertas del día en menos de un minuto)
insert into public.configuracion (clave, valor) values ('navidad_rotacion', 'on')
on conflict (clave) do update set valor = 'on';

-- 6) el reloj (cada minuto; no hace nada con la campaña pausada o con la oferta vencida)
select cron.unschedule('belle-navidad-tick') where exists (select 1 from cron.job where jobname = 'belle-navidad-tick');
select cron.schedule('belle-navidad-tick', '* * * * *', $cron$select public.navidad_tick()$cron$);

-- Antes de lanzar: el registro del año anterior hace que la rotación prefiera productos "que nunca salieron". Para arrancar
-- de cero:  delete from public.navidad_rotacion where fecha < '<<AÑO>>-11-01';   (o guardarlo antes en otra tabla)
-- Vista previa sin guardar nada:  select public.navidad_simular(5);
