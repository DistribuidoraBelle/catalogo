-- 2026-12-05 · La fecha de un pago de cuenta corriente es la de Argentina, no la UTC.
-- Las apps mandaban new Date().toISOString() (UTC): un cobro cargado entre las 21 y las 24 hs quedaba con fecha de mañana.
-- En el código: ventas.html usa hoyARG() y belle.html _hoyAR(). Acá: el valor por defecto y los 5 pagos que habían quedado corridos.
alter table public.cc_pagos alter column fecha set default ((now() at time zone 'America/Argentina/Buenos_Aires')::date);

-- valores anteriores, por si hiciera falta volver: 8→2026-06-19 · 21→2026-07-22 · 22→2026-07-22 · 81→2026-11-01 · 126→2026-11-29
update public.cc_pagos p
   set fecha = (p.created_at at time zone 'America/Argentina/Buenos_Aires')::date
 where p.id in (8,21,22,81,126)
   and p.fecha = (p.created_at at time zone 'UTC')::date
   and p.fecha <> (p.created_at at time zone 'America/Argentina/Buenos_Aires')::date;
-- (solo cambia `fecha`: el saldo del vendedor y el cierre usan `periodo`, y el trigger de período es solo de INSERT)
