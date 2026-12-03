-- 2026-12-03 · CAJA DIARIA · etapa 1 (libro de caja, solo lectura para los paneles)
--
-- Idea: una caja por día y por vendedor. Cada día abre con lo que cerró el anterior. El día cerrado NO se modifica
-- (triggers); si después se corrige algo que ya estaba en una caja cerrada, entra como 'ajuste' en el día siguiente.
-- TODO es nuevo: no se modificó ninguna tabla ni función existente; solo LEE cc_pagos, ventas, gastos_vendedor,
-- rendiciones y pedidos_catalogo. El cierre semanal (cerrar_periodo) sigue funcionando igual por debajo.
--
--   caja_vendedores   quién tiene caja (David 1 y Facu 2; Marcela no cobra), desde qué día y con cuánto abrió.
--   caja_dias         un renglón por día cerrado (abre, entró ef./transf., gastos, entregado, ajustes, cierra, estado,
--                     conteo —etapa 2—, y el cruce contra _saldo_vendedor_calc al momento de cerrar).
--   caja_movimientos  cada peso que entró o salió, ya asignado a un día cerrado (origen + origen_id = fila de origen).
--
--   _caja_actual(vid)      la plata que entró/salió de verdad según las tablas del sistema (misma base que el "control"
--                          de _saldo_vendedor_calc: pagos registrados + ventas de pedidos SIN pagos + gastos aprobados + entregas).
--   _caja_pendientes(vid)  lo que todavía no está en un día cerrado: movimientos nuevos + ajustes (algo cerrado que cambió,
--                          se anuló o se borró). La caja ABIERTA es esto, calculado en vivo.
--   _caja_cerrar(vid, fecha, estado, por)   cierra UN día (solo el que sigue en la cadena y ya terminó).
--   caja_cerrar_auto()     la corre pg_cron `belle-caja-cierre` (minuto 7 de cada hora): cierra los días terminados que falten.
--                          El corte es a las 00:00 AR por HORA DEL MOVIMIENTO, así que no importa a qué hora corra.
--   caja_ver(vendedor, fecha)   lo que leen los paneles (js/caja-admin.js). Vendedor: solo la suya, sin costos. Admin: todas.
--
-- Reglas que definió Ger: transferencias = plata que tiene el vendedor (van a su cuenta) · corte 00:00 · tolerancia del
-- conteo $1.000 · si no cuenta, el día se cierra solo dando por bueno lo que dice el sistema · el control es sobre el TOTAL
-- (efectivo + cuenta) · saldo NEGATIVO es válido = plata a favor del vendedor (puso de la suya) · Marcela sin caja.
--
-- Verificado al crearla (todo dentro de DO … raise exception, sin dejar rastro):
--   · los 3 días reconstruidos cierran en 1.936.647 / 4.204.467 / 1.686.867 y la caja abierta = saldo del sistema al peso;
--   · borrar una venta / cambiar un gasto ya cerrados genera el ajuste y la caja sigue igual al saldo;
--   · un cerrar_periodo REAL (deshecho) no rompe la cadena ni inventa ajustes: caja = saldo arrastrado nuevo;
--   · un vendedor no puede leer las tablas, ni la caja de otro, ni cerrar; UPDATE/DELETE sobre lo cerrado está bloqueado.
-- Para mantenimiento excepcional de lo cerrado:  set local caja.mantenimiento = 'si';
--
-- Arranque (ya corrido):
--   insert into caja_vendedores(vendedor_id, desde, apertura) values (1,'2026-11-30',2589399),(2,'2026-11-30',0);
--   select _caja_cerrar(v, d::date, 'reconstruida', 'reconstruccion') …  para 30/11, 1/12 y 2/12
--   select cron.schedule('belle-caja-cierre', '7 * * * *', 'select public.caja_cerrar_auto();');
--
-- Pendiente conocido: un gasto/entrega creado ANTES del 30/11 que se apruebe un domingo a la noche y quede archivado por
-- el cierre semanal antes del cierre diario no entraría (lo delataría el cruce: caja_dias.cruce_dif <> 0).

create table public.caja_vendedores (
  vendedor_id integer primary key,
  activo      boolean not null default true,
  desde       date    not null,               -- primer día de la cadena
  apertura    numeric not null default 0,     -- con cuánto abrió ese primer día
  created_at  timestamptz not null default now()
);

create table public.caja_dias (
  id bigint generated always as identity primary key,
  vendedor_id integer not null,
  fecha date not null,
  abre numeric not null,
  entro_efectivo numeric not null default 0,
  entro_transferencia numeric not null default 0,
  enviado numeric not null default 0,
  gastos numeric not null default 0,
  entregado numeric not null default 0,
  ajustes numeric not null default 0,
  cierra numeric not null,
  n_movs integer not null default 0,
  estado text not null default 'sin_conteo',  -- sin_conteo | conteo_ok | con_diferencia | reconstruida
  contado_efectivo numeric, contado_cuenta numeric, diferencia numeric, nota text,
  saldo_sistema numeric, cruce_dif numeric,
  cerrada_at timestamptz not null default now(),
  cerrada_por text not null default 'automatico',
  unique (vendedor_id, fecha)
);

create table public.caja_movimientos (
  id bigint generated always as identity primary key,
  vendedor_id integer not null,
  fecha date not null,            -- la caja (día) en la que quedó
  ts timestamptz not null,        -- cuándo pasó de verdad
  tipo text not null,             -- cobro | gasto | entrega | envio | ajuste
  medio text,
  monto numeric not null,         -- con signo: + entra, − sale
  origen text not null,           -- cc_pago | venta | gasto | rendicion
  origen_id bigint not null,
  nro_orden text,
  detalle text,
  extra jsonb,
  tarde boolean not null default false,
  created_at timestamptz not null default now()
);
create index caja_movimientos_dia_idx on public.caja_movimientos (vendedor_id, fecha);
create index caja_movimientos_origen_idx on public.caja_movimientos (origen, origen_id);

alter table public.caja_vendedores  enable row level security;
alter table public.caja_dias        enable row level security;
alter table public.caja_movimientos enable row level security;
revoke all on public.caja_vendedores, public.caja_dias, public.caja_movimientos from anon, authenticated;

-- Una caja cerrada no se toca: ni UPDATE ni DELETE (las correcciones entran como 'ajuste' en el día siguiente).
create or replace function public._caja_inmutable() returns trigger
language plpgsql set search_path to 'public' as $$
begin
  if coalesce(current_setting('caja.mantenimiento', true), '') = 'si' then
    return coalesce(new, old);
  end if;
  raise exception 'La caja cerrada no se puede modificar (%).', tg_table_name;
end $$;
create trigger caja_dias_inmutable        before update or delete on public.caja_dias        for each row execute function public._caja_inmutable();
create trigger caja_movimientos_inmutable before update or delete on public.caja_movimientos for each row execute function public._caja_inmutable();
revoke all on function public._caja_inmutable() from public, anon, authenticated;

create or replace function public._caja_cliente(p_nombre text, p_notas text, p_cliente_id bigint)
returns text language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    nullif(trim(p_nombre), ''),
    nullif(trim(substring(coalesce(p_notas,'') from 'Cliente:\s*([^|]+)')), ''),
    (select nullif(trim(c.nombre || ' ' || coalesce(c.apellido,'')), '') from clientes c where c.id = p_cliente_id));
$$;
revoke all on function public._caja_cliente(text, text, bigint) from public, anon, authenticated;

create or replace function public._caja_actual(p_vid integer)
returns table(origen text, origen_id bigint, tipo text, medio text, monto numeric, ts timestamptz, nro_orden text, detalle text, extra jsonb)
language sql stable security definer set search_path to 'public' as $$
  with cfg as (
    select (c.desde::timestamp at time zone 'America/Argentina/Buenos_Aires') as d0,
           (select valor from configuracion where clave = 'periodo_actual') as per
      from caja_vendedores c where c.vendedor_id = p_vid),
  ya as (select distinct m.origen, m.origen_id from caja_movimientos m where m.vendedor_id = p_vid)
  -- 1) pagos (parciales, cuenta corriente, y el pago que completa un pedido)
  select 'cc_pago'::text, cp.id, 'cobro'::text, lower(coalesce(nullif(trim(cp.forma_pago),''),'efectivo')),
         (case when cp.vendedor_id = p_vid then cp.monto else 0 end)::numeric,
         cp.created_at, ap.nros, coalesce(ap.cli, cl.nom, 'Cliente'),
         jsonb_build_object('pedido_total', ap.ped_total, 'pagado', ap.pagado, 'completa', coalesce(ap.completa, false))
    from cc_pagos cp cross join cfg
    left join lateral (
      select string_agg(p.nro_orden, ', ' order by p.id) as nros,
             max(public._caja_cliente(p.cliente_nombre, p.notas, p.cliente_id)) as cli,
             sum(p.total)::numeric as ped_total,
             sum((select coalesce(sum(a2.monto_aplicado),0) from cc_pagos_aplicaciones a2 join cc_pagos c2 on c2.id = a2.pago_id
                   where a2.pedido_id = p.id and c2.created_at <= cp.created_at))::numeric as pagado,
             bool_and(coalesce(a.cubrio_pedido_completo, false)) as completa
        from cc_pagos_aplicaciones a join pedidos_catalogo p on p.id = a.pedido_id
       where a.pago_id = cp.id) ap on true
    left join lateral (select nullif(trim(c.nombre || ' ' || coalesce(c.apellido,'')), '') as nom from clientes c where c.id = cp.cliente_id) cl on true
   where (cp.vendedor_id = p_vid and (cp.created_at >= cfg.d0 or cp.periodo = cfg.per))
      or exists (select 1 from ya where ya.origen = 'cc_pago' and ya.origen_id = cp.id)
  union all
  -- 2) ventas de pedidos cobrados de una (sin pagos registrados) y ventas directas
  select 'venta', v.id, 'cobro', lower(coalesce(nullif(trim(v.forma_cobro),''),'efectivo')),
         (case when v.vendedor_id = p_vid and v.estado in ('confirmada','archivada_periodo') and not pa.tiene then v.total else 0 end)::numeric,
         v.created_at, v.nro_orden, coalesce(pe.cli, 'Venta directa'),
         jsonb_build_object('cantidad', v.cantidad)
    from ventas v cross join cfg
    left join lateral (select p.id, public._caja_cliente(p.cliente_nombre, p.notas, p.cliente_id) as cli
                         from pedidos_catalogo p where p.nro_orden = v.nro_orden limit 1) pe on true
    cross join lateral (select exists (select 1 from cc_pagos_aplicaciones a where a.pedido_id = pe.id) as tiene) pa
   where (v.vendedor_id = p_vid and v.estado in ('confirmada','archivada_periodo')
          and (v.created_at >= cfg.d0 or v.estado = 'confirmada') and not pa.tiene)
      or exists (select 1 from ya where ya.origen = 'venta' and ya.origen_id = v.id)
  union all
  -- 3) gastos aprobados
  select 'gasto', g.id, 'gasto', null,
         (case when g.vendedor_id = p_vid and g.aprobado is true then -g.monto else 0 end)::numeric,
         g.created_at, null, nullif(trim(coalesce(g.concepto,'')), ''),
         jsonb_build_object('categoria', g.categoria)
    from gastos_vendedor g cross join cfg
   where (g.vendedor_id = p_vid and g.aprobado is true and (g.created_at >= cfg.d0 or g.periodo_cerrado = false))
      or exists (select 1 from ya where ya.origen = 'gasto' and ya.origen_id = g.id)
  union all
  -- 4) entregas de plata a la empresa (−) y envíos de la empresa al vendedor (+)
  select 'rendicion', r.id, case when r.tipo = 'envio_dinero' then 'envio' else 'entrega' end, null,
         (case when r.vendedor_id = p_vid and r.estado in ('aprobada','archivada') and r.tipo in ('entrega_dinero','envio_dinero')
               then (case when r.tipo = 'envio_dinero' then r.monto else -r.monto end) else 0 end)::numeric,
         r.created_at, null, nullif(trim(coalesce(r.concepto,'')), ''),
         jsonb_build_object('aprobado_at', r.aprobado_at, 'equiv_usd', r.equiv_usd)
    from rendiciones r cross join cfg
   where (r.vendedor_id = p_vid and r.tipo in ('entrega_dinero','envio_dinero')
          and ((r.estado = 'aprobada' and r.periodo = cfg.per) or (r.estado in ('aprobada','archivada') and r.created_at >= cfg.d0)))
      or exists (select 1 from ya where ya.origen = 'rendicion' and ya.origen_id = r.id)
$$;
revoke all on function public._caja_actual(integer) from public, anon, authenticated;

create or replace function public._caja_pendientes(p_vid integer)
returns table(origen text, origen_id bigint, tipo text, medio text, monto numeric, ts timestamptz, nro_orden text, detalle text, extra jsonb)
language sql stable security definer set search_path to 'public' as $$
  with act as (select * from public._caja_actual(p_vid)),
  mat as (select m.origen, m.origen_id, sum(m.monto) as neto, min(m.id) as primero
            from caja_movimientos m where m.vendedor_id = p_vid group by 1, 2)
  select a.origen, a.origen_id, a.tipo, a.medio, a.monto, a.ts, a.nro_orden, a.detalle, a.extra
    from act a left join mat on mat.origen = a.origen and mat.origen_id = a.origen_id
   where mat.origen is null and a.monto <> 0
  union all
  select mat.origen, mat.origen_id, 'ajuste', m0.medio, coalesce(a.monto, 0) - mat.neto, now(), m0.nro_orden, m0.detalle,
         jsonb_build_object('motivo', case when a.origen is null then 'se eliminó' when a.monto = 0 then 'se anuló' else 'cambió el importe' end,
                            'tipo_original', m0.tipo, 'antes', mat.neto, 'ahora', coalesce(a.monto, 0), 'fecha_original', m0.fecha)
    from mat join caja_movimientos m0 on m0.id = mat.primero
    left join act a on a.origen = mat.origen and a.origen_id = mat.origen_id
   where coalesce(a.monto, 0) <> mat.neto
$$;
revoke all on function public._caja_pendientes(integer) from public, anon, authenticated;

create or replace function public._caja_cerrar(p_vid integer, p_fecha date, p_estado text default 'sin_conteo', p_por text default 'automatico')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_cfg caja_vendedores; v_ult date; v_abre numeric; v_ini timestamptz; v_fin timestamptz;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_ef numeric; v_tr numeric; v_env numeric; v_gas numeric; v_ent numeric; v_aj numeric; v_tot numeric; v_n integer;
  v_cierra numeric; v_saldo numeric; v_resto numeric; v_dif numeric;
begin
  select * into v_cfg from caja_vendedores where vendedor_id = p_vid and activo;
  if not found then raise exception 'El vendedor % no tiene caja', p_vid; end if;
  perform pg_advisory_xact_lock(hashtext('caja_cerrar'), p_vid);
  select max(fecha) into v_ult from caja_dias where vendedor_id = p_vid;
  if p_fecha <> coalesce(v_ult + 1, v_cfg.desde) then
    raise exception 'Hay que cerrar los días en orden: sigue el %', coalesce(v_ult + 1, v_cfg.desde);
  end if;
  if p_fecha >= v_hoy then raise exception 'El día % todavía no terminó', p_fecha; end if;
  v_ini := p_fecha::timestamp at time zone 'America/Argentina/Buenos_Aires';
  v_fin := (p_fecha + 1)::timestamp at time zone 'America/Argentina/Buenos_Aires';
  v_abre := coalesce((select cierra from caja_dias where vendedor_id = p_vid and fecha = v_ult), v_cfg.apertura);

  insert into caja_movimientos (vendedor_id, fecha, ts, tipo, medio, monto, origen, origen_id, nro_orden, detalle, extra, tarde)
  select p_vid, p_fecha,
         case when p.tipo = 'ajuste' then least(p.ts, v_fin - interval '1 second') else p.ts end,
         p.tipo, p.medio, p.monto, p.origen, p.origen_id, p.nro_orden, p.detalle, p.extra,
         (p.tipo <> 'ajuste' and p.ts < v_ini)
    from public._caja_pendientes(p_vid) p
   where p.tipo = 'ajuste' or p.ts < v_fin;

  select coalesce(sum(monto) filter (where tipo = 'cobro' and medio = 'efectivo'), 0),
         coalesce(sum(monto) filter (where tipo = 'cobro' and coalesce(medio,'') <> 'efectivo'), 0),
         coalesce(sum(monto) filter (where tipo = 'envio'), 0),
         coalesce(-sum(monto) filter (where tipo = 'gasto'), 0),
         coalesce(-sum(monto) filter (where tipo = 'entrega'), 0),
         coalesce(sum(monto) filter (where tipo = 'ajuste'), 0),
         coalesce(sum(monto), 0), count(*)
    into v_ef, v_tr, v_env, v_gas, v_ent, v_aj, v_tot, v_n
    from caja_movimientos where vendedor_id = p_vid and fecha = p_fecha;
  v_cierra := v_abre + v_tot;

  if p_fecha = v_hoy - 1 then   -- día recién terminado: se cruza con el saldo que calcula el sistema
    begin
      v_saldo := (public._saldo_vendedor_calc(p_vid) ->> 'saldo')::numeric;
      select coalesce(sum(monto), 0) into v_resto from public._caja_pendientes(p_vid);
      v_dif := v_cierra + v_resto - v_saldo;
    exception when others then v_saldo := null; v_dif := null;
    end;
  end if;

  insert into caja_dias (vendedor_id, fecha, abre, entro_efectivo, entro_transferencia, enviado, gastos, entregado, ajustes, cierra, n_movs, estado, saldo_sistema, cruce_dif, cerrada_por)
  values (p_vid, p_fecha, v_abre, v_ef, v_tr, v_env, v_gas, v_ent, v_aj, v_cierra, v_n, p_estado, v_saldo, v_dif, p_por);

  return jsonb_build_object('vendedor_id', p_vid, 'fecha', p_fecha, 'abre', v_abre, 'cierra', v_cierra, 'movs', v_n, 'cruce_dif', v_dif);
end $$;
revoke all on function public._caja_cerrar(integer, date, text, text) from public, anon, authenticated;

create or replace function public.caja_cerrar_auto()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  r record; v_sig date; v_n integer; v_out jsonb := '[]'::jsonb;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  for r in select vendedor_id, desde from caja_vendedores where activo order by vendedor_id loop
    begin
      v_n := 0;
      loop
        select coalesce(max(fecha) + 1, r.desde) into v_sig from caja_dias where vendedor_id = r.vendedor_id;
        exit when v_sig >= v_hoy or v_n >= 60;
        v_out := v_out || public._caja_cerrar(r.vendedor_id, v_sig, 'sin_conteo', 'automatico');
        v_n := v_n + 1;
      end loop;
    exception when others then
      v_out := v_out || jsonb_build_object('vendedor_id', r.vendedor_id, 'error', sqlerrm);
    end;
  end loop;
  return v_out;
end $$;
revoke all on function public.caja_cerrar_auto() from public, anon, authenticated;

-- caja_ver(p_vendedor, p_fecha): es larga (arma todo el JSON del panel). El texto completo quedó en el historial de
-- migraciones del proyecto (supabase_migrations.schema_migrations, versión `caja_diaria_2_ver`) y se puede volcar con:
--   select pg_get_functiondef('public.caja_ver(integer,date)'::regprocedure);
-- Devuelve: vendedor, vendedores (solo admin), es_admin, hoy, fecha, desde, abierta, estado, abre, entro_efectivo,
-- entro_transferencia, enviado, gastos, entregado, ajustes, cierra, n_movs, conteo, cerrada_at/por,
-- cruce {saldo_sistema, caja, dif, ok}, movimientos[] (ventas agrupadas por pedido, con saldo corrido), stats
-- (ordenes, unidades, vendido, productos, clientes; costo y sin_costo SOLO admin), top[], ordenes[], parciales[], dias[].
--   revoke all on function public.caja_ver(integer, date) from public, anon;
--   grant execute on function public.caja_ver(integer, date) to authenticated, service_role;
