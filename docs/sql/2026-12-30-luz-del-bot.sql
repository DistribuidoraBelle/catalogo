-- 30/12/2026, pedido de Ger:
-- (1) El sereno (belle_vigilar_salud) avisa SOLO cuando Belle está mal (y el
--     recordatorio cada 6 h si sigue mal). Que se recuperó ya no se avisa.
-- (2) belle_estado(): lo que pinta la luz del bot arriba del Dashboard.
--     verde = todo bien · amarillo = necesita atención (mensajes de clientes sin
--     responder, el chequeo no corre) · rojo = el chequeo dice que está caída.

do $$
declare d text; viejo text;
begin
  d := pg_get_functiondef('public.belle_vigilar_salud'::regproc);
  viejo := $v$  elsif v_estado = 'ok' and v_fila.estado = 'mal' then
    v_avisar := true;                       -- se recuperó de una caída real
$v$;
  if position(viejo in d) = 0 then
    raise exception 'belle_vigilar_salud cambió: no encuentro el aviso de recuperación';
  end if;
  execute replace(d, viejo, '');
end $$;

create or replace function public.belle_estado()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare
  v_salud belle_salud;
  v_sin   jsonb;
  v_n     int;
  v_estado text := 'verde';
  v_titulo text := 'Belle anda bien';
  v_detalle text := '';
begin
  if not is_admin() then
    raise exception 'solo admin';
  end if;
  select * into v_salud from belle_salud where id = 1;

  -- Mensajes de clientes reales (no los de prueba 5490000…) de las últimas 24 h
  -- que quedaron últimos, sin respuesta de Belle ni de una persona, hace más de
  -- 10 minutos. Un cierre corto ("gracias", "ok", un emoji) no cuenta: Belle no
  -- contesta a propósito el "gracias" después de despedirse.
  with ult as (
    select distinct on (telefono) telefono, rol, texto, creado_en
      from wa_mensajes
     where creado_en > now() - interval '24 hours'
       and telefono !~ '^(ig:)?5490000'
     order by telefono, id desc
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object(
           'telefono', telefono,
           'hace_min', floor(extract(epoch from now() - creado_en) / 60),
           'texto', left(coalesce(texto, ''), 80)) order by creado_en), '[]'::jsonb)
    into v_n, v_sin
    from ult
   where rol = 'user'
     and creado_en < now() - interval '10 minutes'
     and not (length(trim(coalesce(texto, ''))) between 1 and 30 and
              lower(texto) ~ '^([\s[:punct:]]|muchas|mil|gracias+|graciass*|ok|oka|okey|dale|listo|genial|buenisimo|joya|perfecto|bueno|de nada|chau|saludos|abrazo|👍|🙌|🙏|❤️|😊|🫶|👌)*$');

  if coalesce(v_salud.estado, '') = 'mal' then
    v_estado := 'rojo';
    v_titulo := 'Belle está caída';
    v_detalle := coalesce(nullif(v_salud.detalle, ''), 'El chequeo de salud da mal.');
  elsif v_salud.pedido_en is null or v_salud.pedido_en < now() - interval '30 minutes' then
    v_estado := 'amarillo';
    v_titulo := 'Belle necesita atención';
    v_detalle := 'El chequeo de salud no corre hace más de 30 minutos.';
  elsif v_n > 0 then
    v_estado := 'amarillo';
    v_titulo := 'Belle necesita atención';
    v_detalle := v_n || case when v_n = 1 then ' mensaje de un cliente sin responder' else ' clientes con mensajes sin responder' end || ' (hace más de 10 min).';
  end if;

  return jsonb_build_object(
    'estado', v_estado, 'titulo', v_titulo, 'detalle', v_detalle,
    'sin_responder', v_sin, 'chequeo_en', v_salud.pedido_en, 'salud', v_salud.estado);
end $$;

revoke all on function public.belle_estado() from public, anon;
grant execute on function public.belle_estado() to authenticated;
