-- ════════════════════════════════════════════════════════════════════
-- CAJA DIARIA · ETAPA 2 (2026-12-05) — conteo del vendedor, cierre con estado y avisos
--
-- Reglas de Ger: control sobre el TOTAL (efectivo + cuenta) · tolerancia $1.000 · si no cuenta, el día se cierra
-- solo dando por bueno el sistema y se le avisa · el saldo negativo es válido (plata a favor del vendedor).
--
-- Todo es AGREGADO. No cambia el cierre semanal ni el saldo del vendedor. Lo que hereda el día siguiente sigue
-- siendo lo que dice el SISTEMA (caja_dias.cierra): el conteo es un control, no pisa la cuenta. Si hay diferencia,
-- queda marcada y avisada; se corrige cargando lo que falte (gasto, rendición) y entra como movimiento normal.
--
-- · caja_conteos           cada conteo que hace el vendedor (se puede contar más de una vez; vale el último del día)
-- · caja_contar(...)       guarda un conteo. El vendedor solo el suyo; el admin el de cualquiera.
-- · _caja_cerrar           al cerrar un día le pega el último conteo: 'conteo_ok' / 'con_diferencia' / 'sin_conteo'
-- · caja_cerrar_auto       avisa a Ger si un vendedor con movimientos no contó
-- · caja_recordar_conteo   21:30 AR: le recuerda al vendedor que cuente (solo si tuvo movimientos y no contó)
-- · caja_ver               devuelve además los conteos del día y la tolerancia
-- ════════════════════════════════════════════════════════════════════

create table if not exists public.caja_conteos (
  id               bigint generated always as identity primary key,
  vendedor_id      integer     not null,
  fecha            date        not null,                 -- día (Argentina) en que contó
  ts               timestamptz not null default now(),
  sistema          numeric     not null,                 -- lo que decía el sistema en ese momento (abre + movimientos)
  esperado         numeric     not null,                 -- contra qué se compara: el sistema, o 0 si el saldo es a favor del vendedor
  contado_efectivo numeric     not null,
  contado_cuenta   numeric     not null,
  diferencia       numeric     not null,                 -- contado − esperado  (negativo = falta plata)
  dentro           boolean     not null,                 -- dentro de la tolerancia
  nota             text,
  usuario          text,
  por_admin        boolean     not null default false
);
create index if not exists caja_conteos_vend_fecha on public.caja_conteos (vendedor_id, fecha, ts desc);
alter table public.caja_conteos enable row level security;      -- sin políticas: se lee y escribe solo por las funciones
revoke all on public.caja_conteos from anon, authenticated;
create or replace trigger caja_conteos_inmutable before update or delete on public.caja_conteos
  for each row execute function public._caja_inmutable();

create or replace function public._caja_plata(n numeric) returns text language sql immutable as $$
  select case when n < 0 then '-' else '' end || '$' || replace(to_char(abs(round(coalesce(n,0))), 'FM999,999,999,990'), ',', '.')
$$;

-- ── guardar un conteo ──
create or replace function public.caja_contar(p_efectivo numeric, p_cuenta numeric, p_nota text default null, p_vendedor integer default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_tol constant numeric := 1000;
  v_vid integer := p_vendedor; v_admin boolean := true; v_cfg caja_vendedores; v_ult date; v_abre numeric; v_mov numeric;
  v_sis numeric; v_esp numeric; v_ef numeric; v_cu numeric; v_dif numeric; v_dentro boolean;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_nom text; v_id bigint; v_prev caja_conteos; v_nota text := nullif(trim(coalesce(p_nota,'')), ''); v_msg text;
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

  perform pg_advisory_xact_lock(hashtext('caja_cerrar'), v_vid);     -- no se cuenta en el mismo instante en que se cierra un día
  select max(fecha) into v_ult from caja_dias where vendedor_id = v_vid;
  v_abre := coalesce((select cierra from caja_dias where vendedor_id = v_vid and fecha = v_ult), v_cfg.apertura);
  select coalesce(sum(monto), 0) into v_mov from public._caja_pendientes(v_vid);
  v_sis := v_abre + v_mov;
  v_esp := greatest(v_sis, 0);                 -- saldo negativo = plata a favor del vendedor: de la del negocio tiene que tener $0
  v_ef := round(p_efectivo); v_cu := round(p_cuenta);
  v_dif := (v_ef + v_cu) - v_esp;
  v_dentro := abs(v_dif) <= v_tol;

  if not v_dentro and (v_nota is null or length(v_nota) < 3) then
    return jsonb_build_object('ok', false, 'falta_nota', true, 'sistema', v_sis, 'esperado', v_esp, 'contado', v_ef + v_cu,
                              'diferencia', v_dif, 'tolerancia', v_tol);
  end if;

  -- doble toque: el mismo conteo en el último minuto no se guarda dos veces
  select * into v_prev from caja_conteos where vendedor_id = v_vid and fecha = v_hoy order by ts desc, id desc limit 1;
  if found and v_prev.ts > now() - interval '60 seconds' and v_prev.contado_efectivo = v_ef and v_prev.contado_cuenta = v_cu and v_prev.sistema = v_sis then
    return jsonb_build_object('ok', true, 'repetido', true, 'id', v_prev.id, 'sistema', v_sis, 'esperado', v_esp, 'contado', v_ef + v_cu,
                              'diferencia', v_dif, 'dentro', v_dentro, 'tolerancia', v_tol, 'ts', v_prev.ts);
  end if;

  insert into caja_conteos (vendedor_id, fecha, sistema, esperado, contado_efectivo, contado_cuenta, diferencia, dentro, nota, usuario, por_admin)
  values (v_vid, v_hoy, v_sis, v_esp, v_ef, v_cu, v_dif, v_dentro, v_nota,
          coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', 'sistema'),
          v_admin and coalesce(auth.role(),'') in ('anon','authenticated'))
  returning id into v_id;

  if not v_dentro then        -- aviso a Ger: solo cuando la diferencia pasa la tolerancia
    begin
      v_msg := coalesce(v_nom, 'Vendedor ' || v_vid) || ' contó ' || public._caja_plata(v_ef + v_cu) || ' y el sistema dice ' || public._caja_plata(v_esp)
               || ': ' || case when v_dif < 0 then 'faltan ' else 'sobran ' end || public._caja_plata(abs(v_dif)) || '. Nota: ' || v_nota;
      insert into notificaciones_staff (rol, tipo, titulo, mensaje, link) values ('admin', 'caja', '🧾 Caja con diferencia', v_msg, 'caja');
      perform public._staff_push(array['admin'], array[]::bigint[], '🧾 Caja con diferencia', v_msg, './belle.html');
    exception when others then null;
    end;
  end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'sistema', v_sis, 'esperado', v_esp, 'contado', v_ef + v_cu, 'diferencia', v_dif,
                            'dentro', v_dentro, 'tolerancia', v_tol, 'ts', now());
end $$;
revoke all on function public.caja_contar(numeric, numeric, text, integer) from public, anon;
grant execute on function public.caja_contar(numeric, numeric, text, integer) to authenticated;

-- ── _caja_cerrar: al cerrar un día le pega el último conteo de ese día ──
do $$
declare d text := pg_get_functiondef('public._caja_cerrar(integer, date, text, text)'::regprocedure); n text;
begin
  if position('v_estado' in d) > 0 then return; end if;          -- ya aplicado
  n := d;
  n := replace(n, 'v_cierra numeric; v_saldo numeric; v_resto numeric; v_dif numeric;',
                  E'v_cierra numeric; v_saldo numeric; v_resto numeric; v_dif numeric;\n  v_c caja_conteos; v_estado text := p_estado; v_nota text;');
  n := replace(n, E'  insert into caja_dias (vendedor_id',
       E'  -- etapa 2: el último conteo del día (si lo hubo) define el estado; lo que hereda el día siguiente sigue siendo el sistema\n'
    || E'  if p_estado = ''sin_conteo'' then\n'
    || E'    select * into v_c from caja_conteos where vendedor_id = p_vid and fecha = p_fecha order by ts desc, id desc limit 1;\n'
    || E'    if found then\n'
    || E'      v_estado := case when v_c.dentro then ''conteo_ok'' else ''con_diferencia'' end;\n'
    || E'      v_nota := v_c.nota;\n'
    || E'      if abs(v_cierra - v_c.sistema) >= 1 then\n'
    || E'        v_nota := concat_ws('' · '', v_nota, ''Contó a las '' || to_char(v_c.ts at time zone ''America/Argentina/Buenos_Aires'', ''HH24:MI'')\n'
    || E'                  || ''; después hubo movimientos por '' || public._caja_plata(v_cierra - v_c.sistema));\n'
    || E'      end if;\n'
    || E'    end if;\n'
    || E'  end if;\n\n'
    || E'  insert into caja_dias (vendedor_id');
  n := replace(n, 'n_movs, estado, saldo_sistema, cruce_dif, cerrada_por)', 'n_movs, estado, saldo_sistema, cruce_dif, cerrada_por, contado_efectivo, contado_cuenta, diferencia, nota)');
  n := replace(n, 'v_n, p_estado, v_saldo, v_dif, p_por);', 'v_n, v_estado, v_saldo, v_dif, p_por, v_c.contado_efectivo, v_c.contado_cuenta, v_c.diferencia, v_nota);');
  n := replace(n, '''movs'', v_n, ''cruce_dif'', v_dif);', '''movs'', v_n, ''cruce_dif'', v_dif, ''estado'', v_estado, ''diferencia'', v_c.diferencia);');
  if (length(n) - length(d)) < 600 or position('v_estado, v_saldo' in n) = 0 or position('''estado'', v_estado' in n) = 0 or position('contado_cuenta, diferencia, nota)' in n) = 0 then
    raise exception 'No se pudo actualizar _caja_cerrar: cambió el texto de la función';
  end if;
  execute n;
end $$;

-- ── cierre automático: además avisa a Ger si alguien con movimientos no contó ──
create or replace function public.caja_cerrar_auto()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r record; v_sig date; v_n integer; v_out jsonb := '[]'::jsonb; v_res jsonb; v_avisos text[] := '{}'; v_msg text;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  for r in select c.vendedor_id, c.desde, coalesce(v.nombre, 'Vendedor ' || c.vendedor_id) as nombre
             from caja_vendedores c left join vendedores v on v.id = c.vendedor_id where c.activo order by c.vendedor_id loop
    begin
      v_n := 0;
      loop
        select coalesce(max(fecha) + 1, r.desde) into v_sig from caja_dias where vendedor_id = r.vendedor_id;
        exit when v_sig >= v_hoy or v_n >= 60;
        v_res := public._caja_cerrar(r.vendedor_id, v_sig, 'sin_conteo', 'automatico');
        v_out := v_out || v_res;
        if v_sig = v_hoy - 1 and coalesce(v_res ->> 'estado', '') = 'sin_conteo' and coalesce((v_res ->> 'movs')::integer, 0) > 0 then
          v_avisos := v_avisos || (r.nombre || ' no contó la caja del ' || to_char(v_sig, 'DD/MM') || ': se cerró sola con '
                                   || public._caja_plata((v_res ->> 'cierra')::numeric) || ' (lo que dice el sistema).');
        end if;
        v_n := v_n + 1;
      end loop;
    exception when others then
      v_out := v_out || jsonb_build_object('vendedor_id', r.vendedor_id, 'error', sqlerrm);
    end;
  end loop;
  if coalesce(array_length(v_avisos, 1), 0) > 0 then
    begin
      v_msg := array_to_string(v_avisos, ' ');
      insert into notificaciones_staff (rol, tipo, titulo, mensaje, link) values ('admin', 'caja', '🧾 Caja sin contar', v_msg, 'caja');
      perform public._staff_push(array['admin'], array[]::bigint[], '🧾 Caja sin contar', v_msg, './belle.html');
    exception when others then null;
    end;
  end if;
  return v_out;
end $$;
revoke all on function public.caja_cerrar_auto() from public, anon, authenticated;

-- ── recordatorio al vendedor (21:30 AR): solo si tuvo movimientos hoy y todavía no contó ──
create or replace function public.caja_recordar_conteo()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r record; v_out jsonb := '[]'::jsonb; v_n integer;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_ini timestamptz := ((now() at time zone 'America/Argentina/Buenos_Aires')::date)::timestamp at time zone 'America/Argentina/Buenos_Aires';
begin
  for r in select vendedor_id from caja_vendedores where activo order by vendedor_id loop
    begin
      if exists (select 1 from caja_conteos where vendedor_id = r.vendedor_id and fecha = v_hoy) then continue; end if;
      select count(*) into v_n from public._caja_pendientes(r.vendedor_id) p where p.tipo <> 'ajuste' and p.ts >= v_ini;
      if v_n = 0 then continue; end if;
      insert into notificaciones_staff (rol, vendedor_id, tipo, titulo, mensaje, link)
      values ('vendedor', r.vendedor_id, 'caja', '🧾 Contá tu caja', 'Antes de las 00:00 contá la plata y cerrá tu caja de hoy. Si no, se cierra sola con lo que dice el sistema.', 'caja');
      perform public._staff_push(array[]::text[], array[r.vendedor_id]::bigint[], '🧾 Contá tu caja', 'Antes de las 00:00 contá la plata y cerrá tu caja de hoy.', './ventas.html');
      v_out := v_out || jsonb_build_object('vendedor_id', r.vendedor_id, 'movs', v_n);
    exception when others then
      v_out := v_out || jsonb_build_object('vendedor_id', r.vendedor_id, 'error', sqlerrm);
    end;
  end loop;
  return v_out;
end $$;
revoke all on function public.caja_recordar_conteo() from public, anon, authenticated;

-- ── caja_ver: suma los conteos del día que se está mirando y la tolerancia ──
do $$
declare d text := pg_get_functiondef('public.caja_ver(integer, date)'::regprocedure); n text;
begin
  if position('''conteos''' in d) > 0 then return; end if;
  n := replace(d, '''calculado_at'', now());',
       '''conteos'', (select coalesce(jsonb_agg(jsonb_build_object(''id'', c.id, ''ts'', c.ts, ''fecha'', c.fecha, ''sistema'', c.sistema, ''esperado'', c.esperado, '
    || '''efectivo'', c.contado_efectivo, ''cuenta'', c.contado_cuenta, ''diferencia'', c.diferencia, ''dentro'', c.dentro, ''nota'', c.nota, ''por_admin'', c.por_admin) order by c.ts desc, c.id desc), ''[]''::jsonb) '
    || 'from caja_conteos c where c.vendedor_id = v_vid and case when v_abierta then c.fecha > coalesce(v_ult, v_cfg.desde - 1) else c.fecha = v_fecha end), '
    || '''tolerancia'', 1000, ''calculado_at'', now());');
  if n = d then raise exception 'No se pudo actualizar caja_ver: cambió el texto de la función'; end if;
  execute n;
end $$;

-- cron del recordatorio: 00:30 UTC = 21:30 de Argentina
select cron.unschedule(jobid) from cron.job where jobname = 'belle-caja-recordatorio';
select cron.schedule('belle-caja-recordatorio', '30 0 * * *', $c$select public.caja_recordar_conteo();$c$);
