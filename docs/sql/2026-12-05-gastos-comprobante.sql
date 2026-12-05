-- 2026-12-05 · Foto del comprobante de un gasto (opcional). Migración `gastos_comprobante_foto`.
-- · gastos_vendedor.comprobante (text, puede ser nulo): ruta de la foto dentro del bucket.
-- · bucket PRIVADO "comprobantes" (8 MB, jpg/png/webp). Políticas: el staff sube (insert) y el staff ve (select).
--   Se muestran con enlaces firmados de 1 hora (ventas.html › _gfVer, belle.html › _gfVer).
-- · Ruta: <vendedor_id>/<AAAA-MM>/gasto_<marca de tiempo>_<azar>.jpg  (la foto se achica en el celular a 1600 px).
alter table public.gastos_vendedor add column if not exists comprobante text;
