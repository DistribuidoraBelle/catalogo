-- 2026-12-10 · "Para hacer hoy" del dashboard del admin: en UNA consulta, lo que no se puede leer directo desde el panel
-- (las tablas de caja y de controles no tienen permisos de lectura para la app). Solo lectura, solo admin.
create or replace function public.dashboard_hoy()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_catalog'
as $$
declare
  v_ayer date := (now() at time zone 'America/Argentina/Buenos_Aires')::date - 1;
begin
  if not public.is_admin() then raise exception 'no autorizado'; end if;
  return jsonb_build_object(
    'ayer', v_ayer,
    'cajas', coalesce((select jsonb_agg(jsonb_build_object('vendedor_id', d.vendedor_id, 'estado', d.estado,
                 'diferencia', d.diferencia, 'n_movs', d.n_movs, 'cruce_dif', d.cruce_dif) order by d.vendedor_id)
               from caja_dias d where d.fecha = v_ayer), '[]'::jsonb),
    'chequeo', (select jsonb_build_object('fecha', c.fecha, 'ok', c.ok,
                 'n', case when jsonb_typeof(c.problemas) = 'array' then jsonb_array_length(c.problemas) else 0 end)
               from chequeos_diarios c order by c.fecha desc limit 1),
    'cobros', (select jsonb_build_object('fecha', c.fecha, 'ok', c.ok,
                 'n', case when jsonb_typeof(c.problemas) = 'array' then jsonb_array_length(c.problemas) else 0 end)
               from cobros_chequeos c order by c.fecha desc, c.created_at desc limit 1)
  );
end $$;
revoke execute on function public.dashboard_hoy() from public, anon;
grant execute on function public.dashboard_hoy() to authenticated;
