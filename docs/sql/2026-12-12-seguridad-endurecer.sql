-- 2026-12-12 · Seguridad: endurecer la base (pedido de Ger: "seguridad al máximo").
-- Qué cierra (todo encontrado en la auditoría, nada estaba siendo usado para mal: no hay ni una fila con HTML metido):
--   1) Ficha del cliente: un cliente (o un anónimo, sin cuenta) podía ponerse precio mayorista, cuenta corriente, crédito, etc.
--   2) Texto que escribe alguien de afuera (nombre, dirección, avisos, registro de actividad, pedido): sin < > ni comillas
--      "de programa", y con tope de tamaño. Evita que alguien meta código que después se ejecute en el panel del equipo.
--   3) Pedidos: el cliente ya no puede insertar un pedido directo en la tabla; y crear_pedido_web solo acepta del navegador
--      los campos que manda el catálogo (antes aceptaba cualquiera: se podía crear un pedido ya "cobrado"), sin importes
--      negativos, con el envío sumado por la base y la cuenta corriente solo para quien la tiene habilitada.
--   4) Anónimos: ya no pueden crear fichas de cliente ni colgarle direcciones / teléfonos / favoritos a un cliente ajeno.
--   5) Solo el admin escribe: datos de pago, configuración (incluida la llave de dispositivos), ofertas y campañas, lo que se
--      ve en el sitio (pestañas, portada, cartel, banners, combos, marcas, contacto, envíos) y los saldos / cierres de período.
--      Los vendedores siguen leyendo todo eso; sus paneles nunca lo escribían.
--   6) Permisos sobrantes: anónimos sin permiso de escritura salvo "avisame cuando haya stock" y el registro de actividad;
--      nadie de afuera con TRUNCATE / REFERENCES / TRIGGER. Vale también para las tablas que se creen de acá en más.
-- Re-ejecutable. Probado en seco (DO … raise exception) como anónimo, cliente, vendedor y admin. APLICADO el 2026-12-11.

-- ── 1) candado de la ficha del cliente ─────────────────────────────────────────────────────────────────
create or replace function public._trg_clientes_candado() returns trigger
language plpgsql set search_path to 'public' as $fn$
begin
  -- funciones del sistema (corren como dueño), reloj y service_role: sin límite. El equipo: sin límite.
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if (select public.is_staff()) then return new; end if;

  if tg_op = 'UPDATE' then
    new.precio_mayorista := old.precio_mayorista; new.cuenta_corriente_habilitada := old.cuenta_corriente_habilitada;
    new.limite_credito := old.limite_credito; new.saldo_cc := old.saldo_cc; new.descuento_especial := old.descuento_especial;
    new.lista_precios := old.lista_precios; new.bloqueado := old.bloqueado; new.bloqueado_motivo := old.bloqueado_motivo;
    new.bloqueado_at := old.bloqueado_at; new.estado := old.estado; new.notas_internas := old.notas_internas;
    new.vendedor_asignado_id := old.vendedor_asignado_id; new.puede_crear_catalogos := old.puede_crear_catalogos;
    new.email := old.email; new.created_at := old.created_at;
    new.cc_modalidad := old.cc_modalidad; new.cc_plazo_dias := old.cc_plazo_dias; new.cc_dia_cierre := old.cc_dia_cierre;
    new.cc_dia_vencimiento := old.cc_dia_vencimiento; new.cc_tasa_mora_pct := old.cc_tasa_mora_pct;
    new.cc_descuento_pronto_pct := old.cc_descuento_pronto_pct; new.cc_descuento_pronto_dias := old.cc_descuento_pronto_dias;
    new.cc_score := old.cc_score; new.cc_frecuencia := old.cc_frecuencia; new.cc_dia_semana := old.cc_dia_semana;
    new.cc_dia_mes := old.cc_dia_mes; new.cc_modo_cuotas := old.cc_modo_cuotas; new.cc_entrega_inicial_pct := old.cc_entrega_inicial_pct;
    new.cc_mora_modo := old.cc_mora_modo; new.cc_descuento_cuota_pct := old.cc_descuento_cuota_pct; new.cc_bloqueo_atraso := old.cc_bloqueo_atraso;
    new.cuota_proxima_monto := old.cuota_proxima_monto; new.cuota_proxima_fecha := old.cuota_proxima_fecha;
    new.cuota_proxima_dias_gracia := old.cuota_proxima_dias_gracia; new.cuota_proxima_nota := old.cuota_proxima_nota;
    -- la cuenta solo se puede enganchar a una ficha que no tenía cuenta, y solo a la propia
    if new.auth_user_id is distinct from old.auth_user_id
       and not (old.auth_user_id is null and new.auth_user_id = auth.uid()) then
      new.auth_user_id := old.auth_user_id;
    end if;
  else
    -- alta desde el catálogo: arranca sin beneficios y enganchada a quien la crea
    new.precio_mayorista := false; new.cuenta_corriente_habilitada := false; new.limite_credito := 0; new.saldo_cc := 0;
    new.descuento_especial := 0; new.lista_precios := 'minorista'; new.estado := 'activo';
    new.bloqueado := false; new.bloqueado_motivo := null; new.bloqueado_at := null; new.notas_internas := null;
    new.vendedor_asignado_id := null; new.puede_crear_catalogos := false; new.created_at := now();
    new.cc_modalidad := 'cuotas'; new.cc_plazo_dias := 30; new.cc_dia_cierre := 25; new.cc_dia_vencimiento := 10;
    new.cc_tasa_mora_pct := 0; new.cc_descuento_pronto_pct := 0; new.cc_descuento_pronto_dias := 0; new.cc_score := 100;
    new.cc_frecuencia := null; new.cc_dia_semana := null; new.cc_dia_mes := null; new.cc_modo_cuotas := 'iguales';
    new.cc_entrega_inicial_pct := 0; new.cc_mora_modo := 'cuota'; new.cc_descuento_cuota_pct := 0; new.cc_bloqueo_atraso := 'ninguno';
    new.cuota_proxima_monto := null; new.cuota_proxima_fecha := null; new.cuota_proxima_dias_gracia := 0; new.cuota_proxima_nota := null;
    new.auth_user_id := auth.uid();
    if nullif(auth.jwt() ->> 'email', '') is not null then new.email := lower(auth.jwt() ->> 'email'); end if;
  end if;
  return new;
end $fn$;
drop trigger if exists trg_clientes_candado on public.clientes;
create trigger trg_clientes_candado before insert or update on public.clientes
  for each row execute function public._trg_clientes_candado();

-- ── 2) texto de afuera, limpio ─────────────────────────────────────────────────────────────────────────
-- < > " ' ` \  →  ‹ › ” ’ ’ /   (se leen igual, pero no sirven para meter código)
create or replace function public._txt_limpio(t text) returns text
language sql immutable set search_path to 'public' as $fn$
  select left(translate(t, '<>"''`\', '‹›”’’/'), 4000)
$fn$;

create or replace function public._trg_texto_limpio() returns trigger
language plpgsql set search_path to 'public' as $fn$
declare j jsonb; k text; v jsonb; t text; cambios jsonb := '{}'::jsonb;
begin
  -- solo lo que escribe alguien de afuera (cliente o anónimo), directo o por una función del catálogo. El equipo, no.
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if (select public.es_staff_base()) then return new; end if;
  j := to_jsonb(new);
  for k, v in select * from jsonb_each(j) loop
    if jsonb_typeof(v) = 'string' then
      t := v #>> '{}';
      if t ~ '[<>"''`\\]' or length(t) > 4000 then
        cambios := cambios || jsonb_build_object(k, public._txt_limpio(t));
      end if;
    elsif jsonb_typeof(v) in ('object', 'array') then
      t := v::text;
      if length(t) > 300000 then raise exception 'Datos demasiado grandes'; end if;
      -- en los datos con estructura (productos del pedido, preferencias) solo se sacan < >: los nombres quedan como son
      if position('<' in t) > 0 or position('>' in t) > 0 then
        cambios := cambios || jsonb_build_object(k, replace(replace(t, '<', '‹'), '>', '›')::jsonb);
      end if;
    end if;
  end loop;
  if cambios <> '{}'::jsonb then new := jsonb_populate_record(new, cambios); end if;
  return new;
end $fn$;
revoke execute on function public._trg_texto_limpio() from public, anon, authenticated;
revoke execute on function public._trg_clientes_candado() from public, anon, authenticated;

do $do$
declare t text;
begin
  foreach t in array array['clientes','clientes_direcciones','clientes_telefonos','avisos_stock','actividad_log','catalogos_cliente',
                           'catalogos_cliente_productos','clientes_listas_compra','clientes_carrito','clientes_archivos',
                           'clientes_notificaciones','pedidos_catalogo'] loop
    execute format('drop trigger if exists trg_texto_limpio on public.%I', t);
    execute format('create trigger trg_texto_limpio before insert or update on public.%I for each row execute function public._trg_texto_limpio()', t);
  end loop;
end $do$;

-- ── 3) pedidos ─────────────────────────────────────────────────────────────────────────────────────────
-- el cliente no inserta directo: el catálogo usa crear_pedido_web (que valida)
alter policy pedidos_catalogo_insert_policy on public.pedidos_catalogo
  with check ((select auth.role()) = 'service_role');

do $do$
declare v_def text;
  v_old text := E'  v_nro := p_pedido->>''nro_orden'';\n';
  v_new text := $nuevo$  if v_cli is not null then
    -- candado 2026-12-12: del navegador solo se aceptan los campos que manda el catálogo; lo demás lo pone la base
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into p_pedido from jsonb_each(p_pedido) e
     where e.key = any (array['items','total','nro_orden','campania_id','cliente_id','direccion_entrega_id','direccion_id','modo_entrega',
                              'distancia_km','costo_envio','forma_pago','envio_a_confirmar','envio_zona_id','total_con_envio','es_cc']);
    p_pedido := p_pedido || jsonb_build_object('estado', 'pendiente', 'confirmado_cobro', false);
    if jsonb_typeof(p_pedido->'items') is distinct from 'array' or jsonb_array_length(p_pedido->'items') = 0 then
      return jsonb_build_object('ok', false, 'motivo', 'datos', 'error', 'El pedido llegó vacío. Actualizá la página y volvé a intentar.');
    end if;
    if exists (select 1 from jsonb_array_elements(p_pedido->'items') x
                where coalesce(nullif(x->>'total','')::numeric, 0) < 0 or coalesce(nullif(x->>'precio','')::numeric, 0) < 0
                   or coalesce(nullif(x->>'qty','')::numeric, 1) <= 0) then
      insert into actividad_log(accion, detalle, exito, error_msg, cliente_id, nro_orden) values ('pedido_web_importe_rechazado',
        jsonb_build_object('items', p_pedido->'items'), false, 'importe o cantidad negativa', v_cli_ped, left(p_pedido->>'nro_orden', 40));
      return jsonb_build_object('ok', false, 'motivo', 'precios', 'error', 'Los precios del carrito no coinciden con el catálogo. Actualizá la página y volvé a intentar.');
    end if;
    if coalesce((p_pedido->>'es_cc')::boolean, false) or p_pedido->>'forma_pago' = 'cuenta_corriente' then
      if not exists (select 1 from clientes c where c.id = v_cli and coalesce(c.cuenta_corriente_habilitada, false)) then
        return jsonb_build_object('ok', false, 'motivo', 'datos', 'error', 'Tu cuenta no tiene cuenta corriente habilitada. Elegí otra forma de pago.');
      end if;
    end if;
    if coalesce(nullif(p_pedido->>'costo_envio','')::numeric, 0) < 0 then p_pedido := p_pedido - 'costo_envio'; end if;
    p_pedido := p_pedido || jsonb_build_object('total_con_envio',
      coalesce(nullif(p_pedido->>'total','')::numeric, 0) + coalesce(nullif(p_pedido->>'costo_envio','')::numeric, 0));
  end if;
  v_nro := p_pedido->>'nro_orden';
$nuevo$;
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'crear_pedido_web';
  if v_def is null then raise exception 'crear_pedido_web no existe'; end if;
  if position('candado 2026-12-12' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then
    raise exception 'crear_pedido_web cambió: no encuentro dónde poner el candado';
  end if;
  execute replace(v_def, v_old, v_new);
end $do$;

-- ── 4) anónimos: sin fichas ni datos colgados a clientes ajenos ────────────────────────────────────────
alter policy clientes_insert_policy on public.clientes
  with check (((select auth.role()) = 'service_role') or ((select auth.uid()) = auth_user_id));
alter policy clientes_direcciones_insert_policy on public.clientes_direcciones
  with check (((select auth.role()) = 'service_role') or (cliente_id in (select c.id from public.clientes c where c.auth_user_id = (select auth.uid()))));
alter policy clientes_telefonos_insert_policy on public.clientes_telefonos
  with check (((select auth.role()) = 'service_role') or (cliente_id in (select c.id from public.clientes c where c.auth_user_id = (select auth.uid()))));
alter policy clientes_favoritos_insert_policy on public.clientes_favoritos
  with check (((select auth.role()) = 'service_role') or (cliente_id in (select c.id from public.clientes c where c.auth_user_id = (select auth.uid()))));

-- ── 5) solo el admin escribe lo sensible (el equipo lo sigue leyendo) ──────────────────────────────────
do $do$
declare t text; p record;
begin
  foreach t in array array['config_pago','configuracion','ofertas','ofertas_campanias','ofertas_campania_productos','popup_config',
      'banner_slides','home_sections','pestanas_catalogo','envios_zonas','contacto_locales','contacto_redes','contacto_vendedores',
      'usuarios_sistema','vendedores','combos','combo_items','paneles_destacados','configuracion_decans','marcas','catalogos_config',
      'notas_maestras','acordes_paleta','programa_puntos','metas_venta','objetivos_vendedor','historial_periodos','cierres_periodo',
      'saldo_periodo','saldo_acumulado','backup_registro'] loop
    for p in select pol.polname, pol.polcmd::text cmd from pg_policy pol
              where pol.polrelid = ('public.' || quote_ident(t))::regclass and pol.polcmd::text in ('*', 'a', 'w', 'd')
                and coalesce(pg_get_expr(pol.polqual, pol.polrelid), pg_get_expr(pol.polwithcheck, pol.polrelid)) ~ 'is_staff\(\)'
                and coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') !~* '\sOR\s'
                and coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '') !~* '\sOR\s' loop
      if p.cmd = 'a' then
        execute format('alter policy %I on public.%I with check ((select public.is_admin()))', p.polname, t);
      elsif p.cmd = 'd' then
        execute format('alter policy %I on public.%I using ((select public.is_admin()))', p.polname, t);
      else
        execute format('alter policy %I on public.%I using ((select public.is_admin())) with check ((select public.is_admin()))', p.polname, t);
      end if;
    end loop;
    execute format('drop policy if exists staff_lee on public.%I', t);
    execute format('create policy staff_lee on public.%I for select to authenticated using ((select public.is_staff()))', t);
  end loop;
end $do$;

-- ── 6) permisos sobrantes ──────────────────────────────────────────────────────────────────────────────
do $do$
declare r record;
begin
  for r in select c.oid::regclass t from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'p') loop
    execute format('revoke insert, update, delete, truncate, references, trigger on %s from anon', r.t);
    execute format('revoke truncate, references, trigger on %s from authenticated', r.t);
  end loop;
end $do$;
grant insert on public.actividad_log, public.avisos_stock to anon;
alter default privileges for role postgres in schema public revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges for role postgres in schema public revoke truncate, references, trigger on tables from authenticated;

-- alta / baja de dispositivos del admin: nunca para anónimos (adentro ya exigían ser admin)
revoke execute on function public.autorizar_dispositivo(uuid) from anon;
revoke execute on function public.eliminar_dispositivo(uuid) from anon;
revoke execute on function public.registrar_dispositivo(text, text, text) from anon;

-- funciones sin search_path fijo (aviso de Supabase)
do $do$
declare r record;
begin
  for r in select p.oid::regprocedure f from pg_proc p where p.pronamespace = 'public'::regnamespace
            and p.proname in ('_caja_plata', '_cobro_arr', '_rep_norm_nombre') loop
    execute format('alter function %s set search_path to ''public''', r.f);
  end loop;
end $do$;
