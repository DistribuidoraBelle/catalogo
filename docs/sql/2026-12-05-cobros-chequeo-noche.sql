-- ═══════════════════════════════════════════════════════════════════════════
-- CONTROL DE COBROS AL FINAL DEL DÍA (2026-12-05)
-- Todas las noches (23:45 AR, cron belle-cobros-chequeo) revisa los cobros del día y le avisa a Ger
-- SOLO si encuentra algo:
--   1. cobro_rechazado   intentos de cobro que el servidor no aceptó (el panel los anota en actividad_log)
--   2. cobro_no_cierra   pedidos cobrados hoy donde lo cobrado, el total, los productos marcados como
--                        cobrados y las ventas no coinciden
--   3. lote_incompleto   un cobro que quedó registrado sin resultado (no debería pasar nunca)
--   3b. cancelado_con_restos  pedidos cancelados que quedaron con ventas, pagos aplicados o cuotas vivas
--   4. además corre el chequeo diario general (belle_chequeo_diario) y suma lo que encuentre
-- Guarda el resultado en cobros_chequeos (con un resumen del día aunque esté todo bien).
-- Es todo NUEVO y de solo lectura sobre las tablas de plata.
-- ═══════════════════════════════════════════════════════════════════════════

create table if not exists public.cobros_chequeos (
  fecha      date primary key,
  ok         boolean not null,
  resumen    jsonb,
  problemas  jsonb,
  created_at timestamptz not null default now()
);
alter table public.cobros_chequeos enable row level security;

create or replace function public.cobros_chequeo(p_avisar boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'priv'
as $function$
declare
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_ini timestamptz := (v_hoy::timestamp) at time zone 'America/Argentina/Buenos_Aires';
  v_prob jsonb := '[]'::jsonb; v_res jsonb; v_n int; v_ej text; v_gen jsonb; v_tit text; v_msg text;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.es_admin_base() then
    raise exception 'solo admin';
  end if;

  -- 1) intentos de cobro rechazados hoy
  select count(*), string_agg(coalesce(nro_orden, '#'||pedido_id::text, 'sin pedido')||': '||left(coalesce(error_msg,'?'),70), ' · ' order by created_at desc)
    into v_n, v_ej
    from (select * from actividad_log
           where created_at >= v_ini and exito is false
             and accion in ('cobro_lote','cobro_gestion','pago_fifo')
           order by created_at desc limit 8) t;
  select count(*) into v_n from actividad_log
   where created_at >= v_ini and exito is false and accion in ('cobro_lote','cobro_gestion','pago_fifo');
  if v_n > 0 then
    v_prob := v_prob || jsonb_build_object('control','cobro_rechazado','titulo','Cobros o cancelaciones que no se pudieron guardar','n',v_n,'ejemplos',left(v_ej,500));
  end if;

  -- 2) pedidos cobrados hoy que no cierran
  with ped as (
    select p.id, coalesce(p.nro_orden,'#'||p.id) nro, p.total, greatest(coalesce(p.cobrado_total,0),coalesce(p.cobrado_parcial,0)) cobrado,
           jsonb_array_length(public._cobro_arr(p.items_cobrados)) n_cob,
           jsonb_array_length(public._cobro_arr(p.items)) n_items,
           (select coalesce(sum(v.total),0) from ventas v where v.nro_orden = p.nro_orden and v.estado not in ('cancelada','eliminada_admin')) ventas_total,
           exists(select 1 from financiaciones f where f.pedido_id = p.id) financiado
      from pedidos_catalogo p
     where p.estado = 'cobrado'
       and (p.cobrado_at >= v_ini or p.confirmado_at >= v_ini
            or exists(select 1 from cobros_lotes l where l.pedido_id = p.id and l.created_at >= v_ini))
  ), mal as (
    select nro,
           case when abs(cobrado - coalesce(total,0)) > 1 then 'cobrado '||cobrado::bigint||' de '||coalesce(total,0)
                when n_cob < n_items then n_cob||' de '||n_items||' productos marcados'
                else 'ventas '||ventas_total::bigint||' de '||coalesce(total,0) end motivo
      from ped
     where abs(cobrado - coalesce(total,0)) > 1
        or n_cob < n_items
        or (not financiado and abs(ventas_total - coalesce(total,0)) > 1)
  )
  select count(*), string_agg(nro||' ('||motivo||')', ' · ') into v_n, v_ej from mal;
  if v_n > 0 then
    v_prob := v_prob || jsonb_build_object('control','cobro_no_cierra','titulo','Pedidos cobrados hoy que no cierran','n',v_n,'ejemplos',left(v_ej,500));
  end if;

  -- 3) cobros registrados sin resultado
  select count(*) into v_n from cobros_lotes where resultado is null and created_at < now() - interval '2 minutes';
  if v_n > 0 then
    v_prob := v_prob || jsonb_build_object('control','lote_incompleto','titulo','Cobros registrados sin resultado','n',v_n,'ejemplos',null);
  end if;

  -- 3b) pedidos cancelados que quedaron con ventas, pagos aplicados o cuotas vivas (no debería pasar nunca)
  with mal as (
    select p.id, coalesce(p.nro_orden, '#'||p.id) nro
      from pedidos_catalogo p
     where p.estado = 'cancelado'
       and (exists(select 1 from ventas v where nullif(btrim(p.nro_orden),'') is not null and v.nro_orden = p.nro_orden
                      and v.estado not in ('cancelada','eliminada_admin'))
         or exists(select 1 from cc_pagos_aplicaciones a where a.pedido_id = p.id)
         or exists(select 1 from cc_cuotas c where c.pedido_id = p.id and c.estado in ('pendiente','parcial','vencida')))
  )
  select count(*), (select string_agg(nro, ' · ') from (select nro from mal order by id desc limit 8) z) into v_n, v_ej from mal;
  if v_n > 0 then
    v_prob := v_prob || jsonb_build_object('control','cancelado_con_restos','titulo','Pedidos cancelados que quedaron con ventas, pagos o cuotas','n',v_n,'ejemplos',left(v_ej,500));
  end if;

  -- 4) el chequeo general del día (sin avisar por separado: se suma a este aviso)
  begin
    v_gen := public.belle_chequeo_diario(false);
    select coalesce(problemas,'[]'::jsonb) into v_gen from chequeos_diarios where fecha = v_hoy;
    if jsonb_array_length(coalesce(v_gen,'[]'::jsonb)) > 0 then v_prob := v_prob || v_gen; end if;
  exception when others then
    v_prob := v_prob || jsonb_build_object('control','chequeo_general','titulo','No se pudo correr el chequeo general','n',1,'ejemplos',left(sqlerrm,200));
  end;

  -- resumen del día (queda guardado aunque esté todo bien)
  select jsonb_build_object(
    'pedidos_cobrados', (select count(*) from pedidos_catalogo p where p.estado='cobrado' and (p.cobrado_at >= v_ini or p.confirmado_at >= v_ini)),
    'plata_pedidos',    (select coalesce(sum(p.total),0) from pedidos_catalogo p where p.estado='cobrado' and (p.cobrado_at >= v_ini or p.confirmado_at >= v_ini)),
    'ventas',           (select count(*) from ventas v where v.created_at >= v_ini and v.estado not in ('cancelada','eliminada_admin')),
    'plata_ventas',     (select coalesce(sum(v.total),0) from ventas v where v.created_at >= v_ini and v.estado not in ('cancelada','eliminada_admin')),
    'pagos_cc',         (select count(*) from cc_pagos c where c.created_at >= v_ini),
    'cobros_un_paso',   (select count(*) from cobros_lotes l where l.created_at >= v_ini),
    'ventas_directas',  (select count(*) from ventas_lotes l where l.created_at >= v_ini),
    'rechazados',       (select count(*) from actividad_log a where a.created_at >= v_ini and a.exito is false and a.accion in ('cobro_lote','cobro_gestion','pago_fifo'))
  ) into v_res;

  insert into cobros_chequeos(fecha, ok, resumen, problemas) values (v_hoy, jsonb_array_length(v_prob)=0, v_res, v_prob)
  on conflict (fecha) do update set ok=excluded.ok, resumen=excluded.resumen, problemas=excluded.problemas, created_at=now();

  if p_avisar and jsonb_array_length(v_prob) > 0 then
    v_tit := '🧾 Control de cobros del día: '||jsonb_array_length(v_prob)||' cosa'||case when jsonb_array_length(v_prob)=1 then '' else 's' end||' para revisar';
    select string_agg('• '||(x->>'titulo')||': '||(x->>'n')||coalesce(' — '||nullif(x->>'ejemplos',''),''), E'\n') into v_msg from jsonb_array_elements(v_prob) x;
    begin
      insert into notificaciones_staff(rol,tipo,titulo,mensaje,link) values('admin','chequeo',v_tit,left(v_msg,1500),'chequeo');
      perform public._staff_push(array['admin'], array[]::bigint[], v_tit, left(v_msg,300), './belle.html');
    exception when others then null; end;
  end if;

  return jsonb_build_object('fecha', v_hoy, 'ok', jsonb_array_length(v_prob)=0, 'resumen', v_res, 'problemas', v_prob);
end;
$function$;

revoke all on function public.cobros_chequeo(boolean) from public, anon;
grant execute on function public.cobros_chequeo(boolean) to authenticated, service_role;

-- todas las noches a las 23:45 de Argentina (02:45 UTC)
select cron.schedule('belle-cobros-chequeo', '45 2 * * *', $$select public.cobros_chequeo(true);$$);
