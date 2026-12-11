-- 2026-12-11 · Caja diaria: gastos esperando aprobación + revisión de un día cerrado (pedido de Ger).
-- Caso real (10/12, David): contó $1.353.325 menos que el sistema porque dos gastos suyos de esa noche ($253.000 + $1.100.000)
-- todavía no estaban aprobados. Ger los aprobó al día siguiente: la plata quedó bien (entraron en la caja del 11), pero el 10
-- quedó marcado "con diferencia" para siempre y no había forma de corregirlo.
-- Qué cambia:
--   1) Al contar, los gastos del vendedor que esperan aprobación se descuentan de lo que tiene que tener (esa plata ya salió).
--   2) caja_explicaciones(): para cada día cerrado con diferencia dice cuánto se explica por gastos aprobados después, y trae
--      la revisión del admin si la hay. También devuelve los gastos que hoy esperan aprobación.
--   3) caja_revisar(): el admin marca un día como revisado, con una nota. Lo cerrado sigue sin tocarse: la revisión va aparte.

alter table public.caja_conteos add column if not exists gastos_pendientes numeric not null default 0;

create table if not exists public.caja_revisiones (
  id bigint generated always as identity primary key,
  vendedor_id integer not null,
  fecha date not null,
  nota text not null,
  por text,
  created_at timestamptz not null default now()
);
create index if not exists caja_revisiones_vf on public.caja_revisiones (vendedor_id, fecha);
alter table public.caja_revisiones enable row level security;   -- sin políticas: solo por funciones

-- gastos del vendedor que esperan aprobación (ni aprobados ni rechazados)
create or replace function public._caja_gastos_pendientes(p_vid integer, p_hasta timestamptz default null)
returns numeric language sql stable security definer set search_path to 'public' as $$
  select coalesce(sum(g.monto), 0)::numeric from gastos_vendedor g
   where g.vendedor_id = p_vid and g.aprobado is not true and g.motivo_rechazo is null
     and coalesce(g.periodo_cerrado, false) = false and (p_hasta is null or g.created_at <= p_hasta)
$$;
revoke execute on function public._caja_gastos_pendientes(integer, timestamptz) from public, anon, authenticated;

create or replace function public.caja_contar(p_efectivo numeric, p_cuenta numeric, p_nota text DEFAULT NULL::text, p_vendedor integer DEFAULT NULL::integer)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_tol constant numeric := 1000;
  v_vid integer := p_vendedor; v_admin boolean := true; v_cfg caja_vendedores; v_ult date; v_abre numeric; v_mov numeric;
  v_sis numeric; v_esp numeric; v_pend numeric; v_ef numeric; v_cu numeric; v_dif numeric; v_dentro boolean;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_nom text; v_id bigint; v_prev caja_conteos; v_nota text := nullif(trim(coalesce(p_nota,'')), ''); v_msg text; v_nota_g text;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') then
    if not public.is_staff() then raise exception 'No autorizado'; end if;
    v_admin := public.is_admin();
    if not v_admin then
      if v_vid is null then v_vid := public.mi_vendedor_id(); end if;
      if v_vid is null or v_vid is distinct from public.mi_vendedor_id() then raise exception 'Solo podés contar tu propia caja'; end if;
    end if;
  end if;
  if v_vid is null then raise exception 'Falta indicar el vendedor'; end if;
  if p_efectivo is null or p_cuenta is null or p_efectivo < 0 or p_cuenta < 0 or p_efectivo > 100000000000 or p_cuenta > 100000000000 then
    raise exception 'Revisá los importes del conteo';
  end if;
  select * into v_cfg from caja_vendedores where vendedor_id = v_vid and activo;
  if not found then raise exception 'Este vendedor no tiene caja diaria'; end if;
  select nombre into v_nom from vendedores where id = v_vid;

  perform pg_advisory_xact_lock(hashtext('caja_cerrar'), v_vid);
  select max(fecha) into v_ult from caja_dias where vendedor_id = v_vid;
  v_abre := coalesce((select cierra from caja_dias where vendedor_id = v_vid and fecha = v_ult), v_cfg.apertura);
  select coalesce(sum(monto), 0) into v_mov from public._caja_pendientes(v_vid);
  v_sis := v_abre + v_mov;
  -- 2026-12-11: los gastos cargados que esperan aprobación ya salieron de la mano del vendedor → se descuentan de lo que tiene que tener
  v_pend := public._caja_gastos_pendientes(v_vid);
  v_esp := greatest(v_sis - v_pend, 0);
  v_ef := round(p_efectivo); v_cu := round(p_cuenta);
  v_dif := (v_ef + v_cu) - v_esp;
  v_dentro := abs(v_dif) <= v_tol;

  if not v_dentro and (v_nota is null or length(v_nota) < 3) then
    return jsonb_build_object('ok', false, 'falta_nota', true, 'sistema', v_sis, 'esperado', v_esp, 'gastos_pendientes', v_pend, 'contado', v_ef + v_cu,
                              'diferencia', v_dif, 'tolerancia', v_tol);
  end if;

  select * into v_prev from caja_conteos where vendedor_id = v_vid and fecha = v_hoy order by ts desc, id desc limit 1;
  if found and v_prev.ts > now() - interval '60 seconds' and v_prev.contado_efectivo = v_ef and v_prev.contado_cuenta = v_cu and v_prev.sistema = v_sis then
    return jsonb_build_object('ok', true, 'repetido', true, 'id', v_prev.id, 'sistema', v_sis, 'esperado', v_esp, 'gastos_pendientes', v_pend, 'contado', v_ef + v_cu,
                              'diferencia', v_dif, 'dentro', v_dentro, 'tolerancia', v_tol, 'ts', v_prev.ts);
  end if;

  v_nota_g := case when v_pend > 0 then 'Incluye ' || public._caja_plata(v_pend) || ' de gastos esperando aprobación' end;
  insert into caja_conteos (vendedor_id, fecha, sistema, esperado, gastos_pendientes, contado_efectivo, contado_cuenta, diferencia, dentro, nota, usuario, por_admin)
  values (v_vid, v_hoy, v_sis, v_esp, v_pend, v_ef, v_cu, v_dif, v_dentro, nullif(concat_ws(' · ', v_nota, v_nota_g), ''),
          coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', 'sistema'),
          v_admin and coalesce(auth.role(),'') in ('anon','authenticated'))
  returning id into v_id;

  if not v_dentro then
    begin
      v_msg := coalesce(v_nom, 'Vendedor ' || v_vid) || ' contó ' || public._caja_plata(v_ef + v_cu) || ' y tenía que tener ' || public._caja_plata(v_esp)
               || case when v_pend > 0 then ' (ya descontados ' || public._caja_plata(v_pend) || ' de gastos por aprobar)' else '' end
               || ': ' || case when v_dif < 0 then 'faltan ' else 'sobran ' end || public._caja_plata(abs(v_dif)) || '. Nota: ' || v_nota;
      insert into notificaciones_staff (rol, tipo, titulo, mensaje, link) values ('admin', 'caja', '🧾 Caja con diferencia', v_msg, 'caja');
      perform public._staff_push(array['admin'], array[]::bigint[], '🧾 Caja con diferencia', v_msg, './belle.html');
    exception when others then null;
    end;
  end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'sistema', v_sis, 'esperado', v_esp, 'gastos_pendientes', v_pend, 'contado', v_ef + v_cu, 'diferencia', v_dif,
                            'dentro', v_dentro, 'tolerancia', v_tol, 'ts', now());
end $function$;

-- Explicación de las diferencias y revisiones. Solo lectura. Admin: cualquier vendedor; vendedor: la suya.
create or replace function public.caja_explicaciones(p_vendedor integer default null, p_desde date default null, p_hasta date default null)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  v_vid integer := p_vendedor; v_admin boolean := true; v_tol constant numeric := 1000;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_dias jsonb; v_pend jsonb;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') then
    if not public.is_staff() then raise exception 'No autorizado'; end if;
    v_admin := public.is_admin();
    if not v_admin then
      if v_vid is null then v_vid := public.mi_vendedor_id(); end if;
      if v_vid is null or v_vid is distinct from public.mi_vendedor_id() then raise exception 'Solo podés ver tu propia caja'; end if;
    end if;
  end if;
  if v_vid is null then select min(vendedor_id) into v_vid from caja_vendedores where activo; end if;

  with d as (
    select cd.fecha, cd.estado, cd.diferencia,
           coalesce((select c.ts from caja_conteos c where c.vendedor_id = v_vid and c.fecha = cd.fecha order by c.ts desc, c.id desc limit 1),
                    (cd.fecha + 1)::timestamp at time zone 'America/Argentina/Buenos_Aires') as corte
      from caja_dias cd
     where cd.vendedor_id = v_vid and cd.fecha >= coalesce(p_desde, v_hoy - 45) and cd.fecha <= coalesce(p_hasta, v_hoy)
       and (cd.estado = 'con_diferencia' or exists (select 1 from caja_revisiones r where r.vendedor_id = v_vid and r.fecha = cd.fecha))
  ), vivos as (select * from public._caja_pendientes(v_vid) p where p.tipo = 'gasto'),
  e as (
    select d.*,
      -- gastos cargados antes del conteo que entraron a la caja en un día POSTERIOR (se aprobaron después) o todavía están en la caja abierta
      coalesce((select -sum(m.monto) from caja_movimientos m where m.vendedor_id = v_vid and m.tipo = 'gasto' and m.fecha > d.fecha and m.ts <= d.corte), 0)
      + coalesce((select -sum(p.monto) from vivos p where p.ts <= d.corte), 0) as aprobados_despues,
      -- y los que siguen sin aprobar
      public._caja_gastos_pendientes(v_vid, d.corte) as sin_aprobar
    from d
  )
  select coalesce(jsonb_object_agg(e.fecha::text, jsonb_build_object(
           'estado', e.estado, 'diferencia', e.diferencia,
           'gastos_despues', e.aprobados_despues, 'gastos_sin_aprobar', e.sin_aprobar,
           'resto', e.diferencia + e.aprobados_despues + e.sin_aprobar,
           'explicada', (e.estado = 'con_diferencia' and e.diferencia is not null and (e.aprobados_despues + e.sin_aprobar) > 0
                         and abs(e.diferencia + e.aprobados_despues + e.sin_aprobar) <= v_tol),
           'revision', (select jsonb_build_object('nota', r.nota, 'por', r.por, 'at', r.created_at)
                          from caja_revisiones r where r.vendedor_id = v_vid and r.fecha = e.fecha order by r.created_at desc, r.id desc limit 1)
         )), '{}'::jsonb)
    into v_dias from e;

  select jsonb_build_object('total', coalesce(sum(g.monto), 0), 'n', count(*),
           'lista', coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'concepto', g.concepto, 'monto', g.monto, 'created_at', g.created_at) order by g.created_at), '[]'::jsonb))
    into v_pend
    from gastos_vendedor g
   where g.vendedor_id = v_vid and g.aprobado is not true and g.motivo_rechazo is null and coalesce(g.periodo_cerrado, false) = false;

  return jsonb_build_object('vendedor_id', v_vid, 'es_admin', v_admin, 'tolerancia', v_tol, 'dias', v_dias, 'pendientes', v_pend);
end $$;
revoke execute on function public.caja_explicaciones(integer, date, date) from public, anon;
grant execute on function public.caja_explicaciones(integer, date, date) to authenticated;

-- El admin deja asentado que revisó un día cerrado (no cambia la caja: queda al lado, con su nota).
create or replace function public.caja_revisar(p_vendedor integer, p_fecha date, p_nota text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_nota text := nullif(trim(coalesce(p_nota,'')), ''); v_id bigint;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_admin() then raise exception 'Solo el administrador puede revisar una caja'; end if;
  if v_nota is null or length(v_nota) < 3 then raise exception 'Escribí una nota con lo que pasó'; end if;
  if not exists (select 1 from caja_dias where vendedor_id = p_vendedor and fecha = p_fecha) then raise exception 'Ese día todavía no está cerrado'; end if;
  insert into caja_revisiones (vendedor_id, fecha, nota, por)
  values (p_vendedor, p_fecha, left(v_nota, 500), coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', 'sistema'))
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke execute on function public.caja_revisar(integer, date, text) from public, anon;
grant execute on function public.caja_revisar(integer, date, text) to authenticated;
