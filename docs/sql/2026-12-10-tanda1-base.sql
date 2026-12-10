-- 2026-12-10 · Tanda 1 de la auditoría del panel (pedido de Ger)
-- 1) Registro del reloj automático: se guardan solo 7 días (había 311.000 renglones, ~74 MB) + limpieza diaria.
delete from cron.job_run_details where end_time < now() - interval '7 days';
select cron.schedule('belle-limpiar-registro-reloj', '23 8 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '7 days'$$);

-- 2) oferta_campania_stats: ninguna pantalla la usa; la podía ejecutar cualquiera (anónimo o cliente con cuenta).
revoke execute on function public.oferta_campania_stats(uuid) from public, anon, authenticated;

-- 3) fn_campanias_mantenimiento: la llama el reloj (sin usuario) y el panel ("a mano"). Ahora, si la llama un usuario,
--    tiene que ser del equipo (is_staff). Se le agrega el control al principio, sin tocar el resto.
do $$
declare d text;
begin
  d := pg_get_functiondef('public.fn_campanias_mantenimiento(text)'::regprocedure);
  if position('control de acceso 2026-12-10' in d) = 0 then
    d := regexp_replace(d, E'\nbegin\n', E'\nbegin\n  -- control de acceso 2026-12-10: solo el reloj o alguien del equipo\n  if coalesce(auth.role(), '''') in (''anon'', ''authenticated'') and not public.is_staff() then\n    raise exception ''no autorizado'';\n  end if;\n');
    execute d;
  end if;
end $$;
revoke execute on function public.fn_campanias_mantenimiento(text) from public, anon;
