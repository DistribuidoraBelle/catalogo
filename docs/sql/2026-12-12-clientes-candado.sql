-- 2026-12-12 · Candado sobre la ficha del cliente (encontrado en la auditoría del panel). SIN APLICAR: falta el OK de Ger.
-- Hoy un cliente con sesión puede modificar SU fila de `clientes` entera desde el navegador (la política de la tabla deja
-- editar la fila propia y no hay nada que limite las columnas). El catálogo solo cambia nombre, apellido, teléfono y las
-- preferencias de la tarjeta, pero alguien con conocimientos podría ponerse precio mayorista, cuenta corriente, límite de
-- crédito, saldo a favor, descuento, o sacarse un bloqueo.
-- Este candado: cuando la escritura viene DIRECTO de un cliente (no del equipo, no de una función del sistema), las columnas
-- de plata y permisos quedan como estaban. No cambia nada de lo que hacen los paneles ni las funciones de la base.
create or replace function public._trg_clientes_candado() returns trigger
language plpgsql set search_path to 'public' as $$
begin
  -- funciones del sistema (corren como dueño), reloj y service_role: sin límite. El equipo: sin límite.
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if (select public.is_staff()) then return new; end if;

  if tg_op = 'UPDATE' then
    new.precio_mayorista            := old.precio_mayorista;
    new.cuenta_corriente_habilitada := old.cuenta_corriente_habilitada;
    new.limite_credito              := old.limite_credito;
    new.saldo_cc                    := old.saldo_cc;
    new.descuento_especial          := old.descuento_especial;
    new.lista_precios               := old.lista_precios;
    new.bloqueado                   := old.bloqueado;
    new.bloqueado_motivo            := old.bloqueado_motivo;
    new.bloqueado_at                := old.bloqueado_at;
    new.estado                      := old.estado;
    new.notas_internas              := old.notas_internas;
    new.vendedor_asignado_id        := old.vendedor_asignado_id;
    new.puede_crear_catalogos       := old.puede_crear_catalogos;
    new.email                       := old.email;
    new.created_at                  := old.created_at;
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
    -- alta desde el catálogo (registro): arranca sin beneficios, como la manda el propio catálogo
    new.precio_mayorista := false;
    new.cuenta_corriente_habilitada := false;
    new.saldo_cc := 0;
    new.descuento_especial := 0;
    new.bloqueado := false; new.bloqueado_motivo := null; new.bloqueado_at := null;
    new.notas_internas := null;
    if new.auth_user_id is not null and new.auth_user_id is distinct from auth.uid() then new.auth_user_id := auth.uid(); end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_clientes_candado on public.clientes;
create trigger trg_clientes_candado before insert or update on public.clientes
  for each row execute function public._trg_clientes_candado();

-- Probar antes de aplicar (en un DO … raise exception, como un cliente con sesión):
--   set local role authenticated; set local request.jwt.claims = '{"sub":"<uuid de un cliente>","role":"authenticated"}';
--   update clientes set precio_mayorista = true, nombre = 'Prueba' where auth_user_id = '<uuid>';  → cambia el nombre, no el precio
