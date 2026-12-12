-- ════════════════════════════════════════════════════════════════════════════
-- ACADEMIA BELLE · EL AVANCE DE CADA CLIENTE EN LA BASE  (2026-12-12, pedido de Ger)
-- ESTADO: ⚠ TODAVÍA NO APLICADO (la prueba en seco quedó esperando la confirmación de Ger en Supabase).
-- Prueba en seco prevista (como cliente A, cliente B, vendedor y anónimo, dentro de un DO … raise exception): guarda y devuelve;
-- no pierde sellos ni marcas con datos viejos; rechaza una lista o un cuerpo enorme; B no ve lo de A; el cliente no puede
-- escribir la tabla directo; el vendedor la puede leer; el anónimo no puede nada.
-- Antes el avance (sellos, ejercicios hechos, marcas de los juegos, examen final) vivía solo en el teléfono o la
-- compu de cada uno: si cambiaba de aparato, empezaba de cero. Ahora se guarda también acá, una fila por cliente.
--
-- Nadie toca la tabla directo (sin permisos ni políticas): se entra por dos funciones, y cada cliente llega SOLO a lo suyo
-- (se lo identifica por su sesión):
--   academia_avance_leer()            → su avance ({} si todavía no tiene)
--   academia_avance_guardar(p_datos)  → guarda y devuelve lo que quedó
-- Al guardar NUNCA se pierde algo ganado, aunque entre desde un aparato con datos viejos:
--   · un sello que ya estaba se queda (y vale la mejor nota) · el examen final aprobado se queda (mejor nota)
--   · las marcas de los juegos: la más alta · ejercicios del gimnasio y pasos tildados: se suman.
-- Solo se aceptan las partes conocidas (s, e, g, r, fin), con tope de tamaño. El equipo (staff) puede leer la tabla
-- para ver quién avanzó (política de solo lectura); el cliente nunca ve la de otro.
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.academia_avance (
  cliente_id  bigint primary key references public.clientes(id) on delete cascade,
  datos       jsonb not null default '{}'::jsonb,
  sellos      integer not null default 0,          -- cuántas salas selló (para mirar rápido)
  final_ok    boolean not null default false,      -- aprobó el examen final
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.academia_avance enable row level security;
revoke all on public.academia_avance from public, anon, authenticated;
grant select on public.academia_avance to authenticated;
drop policy if exists academia_avance_staff_lee on public.academia_avance;
create policy academia_avance_staff_lee on public.academia_avance for select to authenticated using ((select public.is_staff()));

create or replace function public._academia_cliente() returns bigint
 language sql stable security definer set search_path to 'public'
as $fn$ select id from public.clientes where auth_user_id = auth.uid() order by id limit 1 $fn$;

create or replace function public._academia_num(j jsonb) returns numeric
 language sql immutable set search_path to 'public'
as $fn$ select case when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric else 0 end $fn$;

create or replace function public.academia_avance_leer() returns jsonb
 language plpgsql stable security definer set search_path to 'public'
as $fn$
declare v_cli bigint; v jsonb;
begin
  if auth.uid() is null then raise exception 'SIN_SESION'; end if;
  v_cli := public._academia_cliente();
  if v_cli is null then return '{}'::jsonb; end if;
  select datos into v from academia_avance where cliente_id = v_cli;
  return coalesce(v, '{}'::jsonb);
end
$fn$;

create or replace function public.academia_avance_guardar(p_datos jsonb) returns jsonb
 language plpgsql security definer set search_path to 'public'
as $fn$
declare v_cli bigint; v_old jsonb; v jsonb; k text; a jsonb; b jsonb; parte text;
begin
  if auth.uid() is null then raise exception 'SIN_SESION'; end if;
  v_cli := public._academia_cliente();
  if v_cli is null then raise exception 'SIN_CLIENTE'; end if;
  if p_datos is null or jsonb_typeof(p_datos) <> 'object' or length(p_datos::text) > 30000 then raise exception 'DATOS_INVALIDOS'; end if;
  -- solo las partes conocidas, y cada una tiene que ser un objeto
  v := '{}'::jsonb;
  foreach parte in array array['s','e','g','r'] loop
    v := v || jsonb_build_object(parte, case when jsonb_typeof(p_datos->parte) = 'object' then p_datos->parte else '{}'::jsonb end);
  end loop;
  if jsonb_typeof(p_datos->'fin') = 'object' then v := v || jsonb_build_object('fin', p_datos->'fin'); end if;

  select datos into v_old from academia_avance where cliente_id = v_cli for update;
  if v_old is not null then
    -- sellos: el que ya estaba se queda; vale la mejor nota
    for k, a in select * from jsonb_each(coalesce(v_old->'s', '{}'::jsonb)) loop
      b := v->'s'->k;
      if b is null or public._academia_num(b->'n') < public._academia_num(a->'n') then v := jsonb_set(v, array['s', k], a); end if;
    end loop;
    -- marcas de los juegos: la más alta
    for k, a in select * from jsonb_each(coalesce(v_old->'r', '{}'::jsonb)) loop
      b := v->'r'->k;
      if b is null or public._academia_num(b) < public._academia_num(a) then v := jsonb_set(v, array['r', k], a); end if;
    end loop;
    -- gimnasio y pasos de los ejercicios: lo que no viene, se conserva
    for k, a in select * from jsonb_each(coalesce(v_old->'g', '{}'::jsonb)) loop
      if not (v->'g' ? k) then v := jsonb_set(v, array['g', k], a); end if;
    end loop;
    for k, a in select * from jsonb_each(coalesce(v_old->'e', '{}'::jsonb)) loop
      if not (v->'e' ? k) then v := jsonb_set(v, array['e', k], a); end if;
    end loop;
    -- examen final: una vez aprobado, se queda (mejor nota)
    if v_old ? 'fin' and (not (v ? 'fin') or public._academia_num(v->'fin'->'n') < public._academia_num(v_old->'fin'->'n')) then
      v := v || jsonb_build_object('fin', v_old->'fin');
    end if;
  end if;

  insert into academia_avance(cliente_id, datos, sellos, final_ok)
  values (v_cli, v, (select count(*) from jsonb_object_keys(v->'s')), v ? 'fin')
  on conflict (cliente_id) do update set datos = excluded.datos, sellos = excluded.sellos, final_ok = excluded.final_ok, updated_at = now();
  return v;
end
$fn$;

revoke all on function public._academia_cliente() from public, anon, authenticated;
revoke all on function public._academia_num(jsonb) from public, anon, authenticated;
revoke all on function public.academia_avance_leer() from public, anon;
revoke all on function public.academia_avance_guardar(jsonb) from public, anon;
grant execute on function public.academia_avance_leer() to authenticated;
grant execute on function public.academia_avance_guardar(jsonb) to authenticated;
