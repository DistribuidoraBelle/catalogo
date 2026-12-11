-- 2026-12-12 · Incobrables + puntaje de clientes (pedido de Ger).
--   1) Un pedido que nunca se pudo cobrar (el cliente tiene la mercadería) pasa a INCOBRABLE: sale de pedidos y de cobranzas
--      (queda cancelado por debajo), la mercadería NO vuelve al stock (se da de baja de lo apartado) y queda en la lista `incobrables`.
--   2) Puntaje de cada cliente, de 1 a 5 (1 = excelente … 5 = incobrable). Lo calcula la base todos los días. Vive en una tabla
--      aparte (`clientes_score`) que SOLO ve el equipo: el cliente no puede leer su puntaje.
--   3) Al cliente incobrable se le anula el acceso: no puede iniciar sesión (cuenta suspendida en Auth), no se le pueden cargar
--      pedidos (ni él ni un vendedor) y, si se registra de nuevo con el mismo mail o teléfono, queda suspendido también.
-- Nada de lo que ya existía cambia de comportamiento, salvo: el control de cada noche deja de marcar como error un pedido
-- incobrable que tenía pagos parciales.

-- ── tablas ──────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.clientes_score (
  cliente_id bigint primary key references public.clientes(id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  etiqueta text not null,
  detalle jsonb not null default '{}'::jsonb,
  incobrable boolean not null default false,
  incobrable_motivo text,
  incobrable_at timestamptz,
  incobrable_por text,
  updated_at timestamptz not null default now()
);
alter table public.clientes_score enable row level security;
drop policy if exists clientes_score_staff on public.clientes_score;
create policy clientes_score_staff on public.clientes_score for select using ((select public.is_staff()));
revoke all on public.clientes_score from anon;
revoke insert, update, delete, truncate on public.clientes_score from authenticated;

create table if not exists public.incobrables (
  id bigint generated always as identity primary key,
  pedido_id bigint not null unique,
  nro_orden text,
  cliente_id bigint,
  cliente_nombre text,
  telefono text,
  vendedor_id integer,
  total numeric not null default 0,
  cobrado numeric not null default 0,
  monto numeric not null default 0,          -- lo que no se cobró (la pérdida)
  items jsonb,
  estado_anterior text,
  pedido_fecha timestamptz,
  motivo text,
  usuario text,
  created_at timestamptz not null default now()
);
create index if not exists incobrables_cliente on public.incobrables (cliente_id);
alter table public.incobrables enable row level security;
drop policy if exists incobrables_staff on public.incobrables;
create policy incobrables_staff on public.incobrables for select using ((select public.is_staff()));
revoke all on public.incobrables from anon;
revoke insert, update, delete, truncate on public.incobrables from authenticated;

-- ── acceso a la cuenta (Auth) ───────────────────────────────────────────────────────────────────────────
-- Suspende o rehabilita el usuario de Auth del cliente y le cierra las sesiones abiertas.
create or replace function public._cliente_acceso(p_cliente bigint, p_anular boolean)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid;
begin
  select auth_user_id into v_uid from clientes where id = p_cliente;
  if v_uid is null then return; end if;
  update auth.users set banned_until = case when p_anular then now() + interval '100 years' else null end where id = v_uid;
  if p_anular then
    delete from auth.sessions where user_id = v_uid;
  end if;
end $$;
revoke execute on function public._cliente_acceso(bigint, boolean) from public, anon, authenticated;

-- ── puntaje ─────────────────────────────────────────────────────────────────────────────────────────────
-- 5 Incobrable (lo marca el admin) · 4 Moroso (debe con más de 30 días de atraso) · 3 Atrasado / paga tarde / cancela mucho /
-- nuevo sin historial · 2 Bueno (paga al día) · 1 Excelente (paga al día, 3 compras o más y está entre el 25 % que más compró
-- en 6 meses). La deuda y el atraso se cuentan igual que en Cobranzas (pedido sin fecha de pago = 15 días desde el pedido).
create or replace function public.clientes_score_recalcular(p_cliente bigint default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_p75 numeric; v_res jsonb;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_staff() then raise exception 'No autorizado'; end if;

  select greatest(200000, coalesce(percentile_cont(0.75) within group (order by c), 0)) into v_p75
    from (select sum(p.total) c from pedidos_catalogo p
           where p.estado = 'cobrado' and p.cliente_id is not null and coalesce(p.confirmado_at, p.created_at) > now() - interval '180 days'
           group by p.cliente_id) x;

  with ped as (
    select p.cliente_id,
           coalesce(sum(p.total) filter (where p.estado = 'cobrado' and coalesce(p.confirmado_at, p.created_at) > now() - interval '180 days'), 0) c180,
           count(*) filter (where p.estado = 'cobrado') n_cob,
           avg(extract(epoch from (p.confirmado_at - p.created_at)) / 86400.0)
             filter (where p.estado = 'cobrado' and p.confirmado_at is not null and p.created_at > now() - interval '365 days') demora,
           count(*) filter (where p.estado = 'cancelado' and not exists (select 1 from incobrables i where i.pedido_id = p.id)) n_canc
      from pedidos_catalogo p
     where p.cliente_id is not null and (p_cliente is null or p.cliente_id = p_cliente)
     group by 1
  ), deu as (
    select d.cliente_id, sum(d.saldo) deuda, max(greatest(0, v_hoy - d.vence)) atraso
      from (
        select p.cliente_id, coalesce(p.total_con_envio, p.total, 0) - coalesce(p.cobrado_total, 0) saldo,
               coalesce(p.cc_fecha_vencimiento, (p.created_at at time zone 'America/Argentina/Buenos_Aires')::date + 15) vence
          from pedidos_catalogo p
         where p.estado in ('pendiente','reservado','cobrado_parcial') and p.cliente_id is not null
           and not exists (select 1 from cc_cuotas c where c.pedido_id = p.id and c.estado in ('pendiente','parcial','vencida'))
           and not exists (select 1 from financiaciones f where f.pedido_id = p.id and f.estado = 'activa')
        union all
        select p.cliente_id, coalesce(c.monto, 0) + coalesce(c.recargo_mora, 0) - coalesce(c.monto_pagado, 0), c.fecha_vencimiento::date
          from cc_cuotas c join pedidos_catalogo p on p.id = c.pedido_id
         where c.estado in ('pendiente','parcial','vencida') and p.cliente_id is not null
        union all
        select p.cliente_id, coalesce(q.monto, 0) - coalesce(q.pagada_monto, 0), q.vencimiento
          from financiacion_cuotas q
          join financiaciones f on f.id = q.financiacion_id and f.estado = 'activa'
          join pedidos_catalogo p on p.id = f.pedido_id
         where q.pagada is false and p.cliente_id is not null
      ) d
     where d.saldo > 1 and (p_cliente is null or d.cliente_id = p_cliente)
     group by 1
  ), calc as (
    select cl.id, coalesce(pe.c180, 0) c180, coalesce(pe.n_cob, 0) n_cob, pe.demora, coalesce(pe.n_canc, 0) n_canc,
           coalesce(de.deuda, 0) deuda, coalesce(de.atraso, 0) atraso
      from clientes cl
      left join ped pe on pe.cliente_id = cl.id
      left join deu de on de.cliente_id = cl.id
     where (p_cliente is null or cl.id = p_cliente)
  ), pun as (
    select c.*,
           case when c.atraso > 30 then 4
                when c.atraso > 0 then 3
                when coalesce(c.demora, 0) > 10 then 3
                when c.n_canc >= 3 and c.n_canc > c.n_cob then 3
                when c.n_cob = 0 then 3
                when c.n_cob >= 3 and c.c180 >= v_p75 and coalesce(c.demora, 0) <= 5 then 1
                else 2 end s,
           case when c.atraso > 30 then 'Moroso'
                when c.atraso > 0 then 'Atrasado'
                when coalesce(c.demora, 0) > 10 then 'Paga tarde'
                when c.n_canc >= 3 and c.n_canc > c.n_cob then 'Cancela mucho'
                when c.n_cob = 0 then 'Nuevo'
                when c.n_cob >= 3 and c.c180 >= v_p75 and coalesce(c.demora, 0) <= 5 then 'Excelente'
                else 'Bueno' end e,
           case when c.atraso > 0 then 'Debe ' || public._caja_plata(c.deuda) || ' · ' || c.atraso || ' días de atraso'
                when coalesce(c.demora, 0) > 10 then 'Suele tardar ' || round(c.demora) || ' días en pagar'
                when c.n_canc >= 3 and c.n_canc > c.n_cob then c.n_canc || ' pedidos cancelados y ' || c.n_cob || ' cobrados'
                when c.n_cob = 0 then 'Todavía no tiene compras cobradas'
                when c.n_cob >= 3 and c.c180 >= v_p75 and coalesce(c.demora, 0) <= 5
                  then 'Paga al día · ' || c.n_cob || ' compras · ' || public._caja_plata(c.c180) || ' en 6 meses'
                else 'Paga al día · ' || c.n_cob || ' compra' || case when c.n_cob = 1 then '' else 's' end end m
      from calc c
  ), up as (
    insert into clientes_score as t (cliente_id, score, etiqueta, detalle, updated_at)
    select p.id, p.s, p.e,
           jsonb_build_object('motivo', p.m, 'comprado_180', round(p.c180), 'compras', p.n_cob, 'cancelados', p.n_canc,
                              'demora_dias', round(coalesce(p.demora, 0)::numeric, 1), 'deuda', round(p.deuda), 'atraso_dias', p.atraso),
           now()
      from pun p
    on conflict (cliente_id) do update
       set score = excluded.score, etiqueta = excluded.etiqueta, detalle = excluded.detalle, updated_at = now()
     where t.incobrable is not true
    returning t.score
  )
  select jsonb_build_object('ok', true, 'actualizados', count(*), 'umbral_excelente', round(v_p75),
                            'por_puntaje', (select coalesce(jsonb_object_agg(s2, n), '{}'::jsonb) from (select score::text s2, count(*) n from up group by 1) z))
    into v_res from up;
  return v_res;
end $$;
revoke execute on function public.clientes_score_recalcular(bigint) from public, anon;
grant execute on function public.clientes_score_recalcular(bigint) to authenticated;

-- ── marcar / desmarcar a un cliente como incobrable (solo admin) ────────────────────────────────────────
create or replace function public.cliente_incobrable(p_cliente bigint, p_valor boolean, p_motivo text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_mot text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_usr text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', 'sistema');
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_admin() then
    raise exception 'Solo el administrador puede marcar un cliente como incobrable';
  end if;
  if not exists (select 1 from clientes where id = p_cliente) then raise exception 'No existe el cliente'; end if;

  if p_valor then
    insert into clientes_score as t (cliente_id, score, etiqueta, detalle, incobrable, incobrable_motivo, incobrable_at, incobrable_por, updated_at)
    values (p_cliente, 5, 'Incobrable', jsonb_build_object('motivo', coalesce(v_mot, 'Marcado como incobrable')), true, v_mot, now(), v_usr, now())
    on conflict (cliente_id) do update
       set score = 5, etiqueta = 'Incobrable', detalle = t.detalle || jsonb_build_object('motivo', coalesce(v_mot, 'Marcado como incobrable')),
           incobrable = true, incobrable_motivo = coalesce(v_mot, t.incobrable_motivo), incobrable_at = coalesce(t.incobrable_at, now()),
           incobrable_por = v_usr, updated_at = now();
    -- el texto del bloqueo lo puede ver el cliente: va neutro
    update clientes set bloqueado = true, bloqueado_motivo = 'Cuenta suspendida. Comunicate con Distribuidora Belle.', bloqueado_at = now()
     where id = p_cliente;
    perform public._cliente_acceso(p_cliente, true);
  else
    update clientes_score set incobrable = false, incobrable_motivo = null, incobrable_at = null, incobrable_por = null, updated_at = now()
     where cliente_id = p_cliente;
    update clientes set bloqueado = false, bloqueado_motivo = null, bloqueado_at = null where id = p_cliente;
    perform public._cliente_acceso(p_cliente, false);
    perform public.clientes_score_recalcular(p_cliente);
  end if;
  return jsonb_build_object('ok', true, 'cliente_id', p_cliente, 'incobrable', p_valor);
end $$;
revoke execute on function public.cliente_incobrable(bigint, boolean, text) from public, anon;
grant execute on function public.cliente_incobrable(bigint, boolean, text) to authenticated;

-- ── pasar un pedido a incobrable (solo admin) ───────────────────────────────────────────────────────────
-- El panel arma el lote igual que para cancelar (mismas reglas de siempre), pero la mercadería no vuelve al stock.
-- Acá se guarda todo junto: el lote (cobro_atomico), la anotación en `incobrables` y la suspensión del cliente. Todo o nada.
create or replace function public.pedido_incobrable(p_token text, p_lote jsonb, p_motivo text, p_bloquear boolean default true)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_pid bigint := nullif(p_lote -> 'deshacer' ->> 'pedido_id', '')::bigint;
  v_p pedidos_catalogo; v_r jsonb; v_tot numeric; v_cob numeric; v_id bigint; v_nom text; v_tel text;
  v_mot text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_usr text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email', 'sistema');
begin
  if coalesce(auth.role(),'') in ('anon','authenticated') and not public.is_admin() then
    raise exception 'Solo el administrador puede pasar un pedido a incobrable';
  end if;
  if v_pid is null or coalesce(p_lote -> 'deshacer' ->> 'tipo', '') <> 'cancelar' then raise exception 'El pedido vino mal armado'; end if;
  if v_mot is null or length(v_mot) < 3 then raise exception 'Escribí por qué es incobrable'; end if;

  select * into v_p from pedidos_catalogo where id = v_pid for update;
  if not found then raise exception 'No existe el pedido'; end if;
  if exists (select 1 from incobrables where pedido_id = v_pid) then
    return jsonb_build_object('ok', true, 'repetido', true);
  end if;
  if v_p.estado in ('cancelado','cobrado') or v_p.confirmado_cobro is true then
    raise exception 'Este pedido está %: no se puede pasar a incobrable', v_p.estado;
  end if;
  v_tot := coalesce(v_p.total_con_envio, v_p.total, 0);
  v_cob := greatest(coalesce(v_p.cobrado_parcial, 0), coalesce(v_p.cobrado_total, 0));

  v_r := public.cobro_atomico(p_token, p_lote);
  if coalesce((v_r ->> 'ok')::boolean, false) is not true then
    raise exception '%', coalesce(v_r ->> 'error', v_r ->> 'message', 'no se pudo guardar');
  end if;

  select nullif(btrim(coalesce(c.nombre, '') || ' ' || coalesce(c.apellido, '')), ''), c.telefono_principal into v_nom, v_tel
    from clientes c where c.id = v_p.cliente_id;

  insert into incobrables (pedido_id, nro_orden, cliente_id, cliente_nombre, telefono, vendedor_id, total, cobrado, monto, items,
                           estado_anterior, pedido_fecha, motivo, usuario)
  values (v_pid, v_p.nro_orden, v_p.cliente_id, coalesce(v_nom, nullif(btrim(v_p.cliente_nombre), '')), coalesce(v_tel, nullif(v_p.cliente_tel, ''), nullif(v_p.telefono, '')),
          v_p.vendedor_id, v_tot, v_cob, greatest(v_tot - v_cob, 0), v_p.items, v_p.estado, v_p.created_at, v_mot, v_usr)
  returning id into v_id;

  if p_bloquear and v_p.cliente_id is not null then
    perform public.cliente_incobrable(v_p.cliente_id, true, 'Pedido ' || coalesce(v_p.nro_orden, '#' || v_pid) || ': ' || v_mot);
  end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'monto', greatest(v_tot - v_cob, 0), 'cliente_id', v_p.cliente_id, 'cobro', v_r);
end $$;
revoke execute on function public.pedido_incobrable(text, jsonb, text, boolean) from public, anon;
grant execute on function public.pedido_incobrable(text, jsonb, text, boolean) to authenticated;

-- ── candados ────────────────────────────────────────────────────────────────────────────────────────────
-- 1) A un cliente incobrable no se le puede cargar un pedido nuevo (ni desde su cuenta ni desde un panel).
create or replace function public._trg_pedido_incobrable() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.cliente_id is not null and exists (select 1 from clientes_score s where s.cliente_id = new.cliente_id and s.incobrable) then
    raise exception 'CLIENTE_SUSPENDIDO: este cliente tiene la cuenta suspendida, no se le pueden cargar pedidos';
  end if;
  return new;
end $$;
drop trigger if exists trg_pedido_incobrable on public.pedidos_catalogo;
create trigger trg_pedido_incobrable before insert on public.pedidos_catalogo
  for each row execute function public._trg_pedido_incobrable();
revoke execute on function public._trg_pedido_incobrable() from public, anon, authenticated;

-- 2) Si a un cliente incobrable se le engancha una cuenta, o alguien se registra con el mismo mail o teléfono de un
--    incobrable, queda suspendido (y se le avisa al admin). Nunca frena un registro: si algo falla, sigue de largo.
create or replace function public._trg_cliente_incobrable() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare v_orig bigint; v_tel text;
begin
  begin
    if exists (select 1 from clientes_score s where s.cliente_id = new.id and s.incobrable) then
      if new.auth_user_id is not null and (tg_op = 'INSERT' or new.auth_user_id is distinct from old.auth_user_id) then
        perform public._cliente_acceso(new.id, true);
      end if;
      return new;
    end if;
    if tg_op = 'INSERT' then
      v_tel := right(regexp_replace(coalesce(new.telefono_principal, ''), '\D', '', 'g'), 8);
      select s.cliente_id into v_orig
        from clientes_score s join clientes c on c.id = s.cliente_id
       where s.incobrable and c.id <> new.id
         and ((nullif(btrim(new.email), '') is not null and lower(c.email) = lower(btrim(new.email)))
           or (length(v_tel) = 8 and right(regexp_replace(coalesce(c.telefono_principal, ''), '\D', '', 'g'), 8) = v_tel))
       limit 1;
      if v_orig is not null then
        insert into clientes_score (cliente_id, score, etiqueta, detalle, incobrable, incobrable_motivo, incobrable_at, incobrable_por)
        values (new.id, 5, 'Incobrable', jsonb_build_object('motivo', 'Mismo mail o teléfono que el cliente #' || v_orig, 'origen', v_orig),
                true, 'Mismo mail o teléfono que el cliente incobrable #' || v_orig, now(), 'sistema')
        on conflict (cliente_id) do nothing;
        update clientes set bloqueado = true, bloqueado_motivo = 'Cuenta suspendida. Comunicate con Distribuidora Belle.', bloqueado_at = now()
         where id = new.id;
        perform public._cliente_acceso(new.id, true);
        insert into notificaciones_staff (rol, tipo, titulo, mensaje, link)
        values ('admin', 'cliente', '🚫 Un incobrable intentó registrarse de nuevo',
                'Se registró el cliente #' || new.id || ' con el mismo mail o teléfono que el incobrable #' || v_orig || '. Quedó suspendido.', 'clientes');
      end if;
    end if;
  exception when others then
    null;
  end;
  return new;
end $$;
drop trigger if exists trg_cliente_incobrable on public.clientes;
create trigger trg_cliente_incobrable after insert or update of auth_user_id on public.clientes
  for each row execute function public._trg_cliente_incobrable();
revoke execute on function public._trg_cliente_incobrable() from public, anon, authenticated;

-- 3) El catálogo pregunta esto al iniciar sesión: si la cuenta está suspendida, la cierra.
create or replace function public.mi_acceso()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('anulado', exists (
    select 1 from clientes c join clientes_score s on s.cliente_id = c.id and s.incobrable
     where c.auth_user_id = auth.uid()
        or (c.auth_user_id is null and nullif(auth.jwt() ->> 'email', '') is not null and lower(c.email) = lower(auth.jwt() ->> 'email'))))
$$;
revoke execute on function public.mi_acceso() from public, anon;
grant execute on function public.mi_acceso() to authenticated;

-- ── el control de cada noche no marca como error un incobrable con pagos parciales ──────────────────────
do $$
declare v_def text; v_old text := 'where p.estado = ''cancelado''
       and (exists(select 1 from ventas v'; v_new text := 'where p.estado = ''cancelado''
       and not exists (select 1 from incobrables i where i.pedido_id = p.id)
       and (exists(select 1 from ventas v';
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'cobros_chequeo';
  if v_def is null then raise notice 'cobros_chequeo no existe'; return; end if;
  if position('from incobrables i' in v_def) > 0 then return; end if;       -- ya estaba aplicado
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then
    raise exception 'cobros_chequeo cambió: no encuentro el control de cancelados para ajustarlo';
  end if;
  execute replace(v_def, v_old, v_new);
end $$;

-- ── reloj: el puntaje se recalcula todos los días a las 06:20 (hora argentina) ──────────────────────────
do $$ begin
  perform cron.unschedule('belle-clientes-score');
exception when others then null; end $$;
select cron.schedule('belle-clientes-score', '20 9 * * *', $$select public.clientes_score_recalcular()$$);

-- primer cálculo
select public.clientes_score_recalcular();
