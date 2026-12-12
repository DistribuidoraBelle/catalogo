-- ════════════════════════════════════════════════════════════════════════════
-- "TOTAL CON ENVÍO" VIEJO EN PEDIDOS EDITADOS  (2026-12-12, APLICADO)
--
-- Qué pasaba: los pedidos web nacen con total_con_envio = total + costo_envio.
-- Al editar el pedido (pedido_editar_atomico o un cambio directo del panel) se
-- actualizaba "total" pero no "total_con_envio". Cobranzas, la ficha del
-- cliente, el puntaje, el pase a incobrable y las cuotas de cuenta corriente
-- leen coalesce(total_con_envio, total) → mostraban / usaban el número viejo.
-- Había 176 pedidos así (8 abiertos, 160 cobrados, 8 cancelados). En los 176 la
-- suma de los productos coincide con "total": el viejo era total_con_envio.
--
-- Arreglo:
--  1) disparador: si cambia total o costo_envio y nadie tocó total_con_envio en
--     ese mismo cambio, total_con_envio se mueve la misma diferencia. Es por
--     diferencia (no "total + envío") a propósito: con recargo de cuenta
--     corriente cc_generar_cuotas_web deja total = total_con_envio (el envío ya
--     va adentro) y eso hay que respetarlo. Si quien escribe manda los dos
--     números (pedidos_unificar, cc_aplicar_plan_pedido), no se toca.
--     Un pedido sin total_con_envio (los que carga el vendedor) sigue sin él.
--  2) los 176 pedidos quedan con total_con_envio = total + costo_envio; el valor
--     viejo de cada uno está en _tce_antes_20261212.
--
-- Para volver atrás un pedido:
--   update pedidos_catalogo p set total_con_envio = a.total_con_envio_antes
--     from _tce_antes_20261212 a where a.id = p.id and p.id = <id>;
-- ════════════════════════════════════════════════════════════════════════════

-- ¿Quién paga el envío? (mismo día, pedido de Ger) pedidos_catalogo.envio_paga: null o 'cliente' = lo paga el cliente,
-- 'empresa' = lo asume la empresa. Lo marca el vendedor (cartel en Gestionar) o el admin. Si lo asume la empresa, el envío
-- deja de contarse en total_con_envio (= lo que debe el cliente), así Cobranzas, puntaje e incobrables no lo cuentan.
alter table public.pedidos_catalogo add column if not exists envio_paga text;
alter table public.pedidos_catalogo drop constraint if exists pedidos_catalogo_envio_paga_chk;
alter table public.pedidos_catalogo add constraint pedidos_catalogo_envio_paga_chk check (envio_paga is null or envio_paga in ('cliente','empresa'));

create or replace function public._trg_pedido_total_con_envio()
 returns trigger language plpgsql set search_path to 'public'
as $fn$
declare d numeric;
begin
  if new.total_con_envio is not null and new.total_con_envio is not distinct from old.total_con_envio then
    d := (coalesce(new.total, 0) - coalesce(old.total, 0))
       + (case when new.envio_paga = 'empresa' then 0 else coalesce(new.costo_envio, 0) end)
       - (case when old.envio_paga = 'empresa' then 0 else coalesce(old.costo_envio, 0) end);
    if d <> 0 then new.total_con_envio := old.total_con_envio + d; end if;
  end if;
  return new;
end
$fn$;
revoke all on function public._trg_pedido_total_con_envio() from public, anon, authenticated;
drop trigger if exists trg_pedido_total_con_envio on public.pedidos_catalogo;
create trigger trg_pedido_total_con_envio before update of total, costo_envio, envio_paga on public.pedidos_catalogo
  for each row execute function public._trg_pedido_total_con_envio();

-- respaldo de los valores viejos + corrección (ya corrido: no hace falta volver a correrlo)
create table if not exists public._tce_antes_20261212 as
  select id, nro_orden, estado, cliente_id, total, costo_envio, total_con_envio as total_con_envio_antes,
         (total + coalesce(costo_envio, 0))::numeric as total_con_envio_nuevo, now() as corregido_at
    from public.pedidos_catalogo
   where total_con_envio is not null and total_con_envio <> total + coalesce(costo_envio, 0)
     and coalesce(cc_recargo_pct, 0) = 0 and total_sin_recargo is null;
alter table public._tce_antes_20261212 enable row level security;
revoke all on public._tce_antes_20261212 from public, anon, authenticated;

update public.pedidos_catalogo p
   set total_con_envio = a.total_con_envio_nuevo
  from public._tce_antes_20261212 a
 where a.id = p.id and p.total_con_envio = a.total_con_envio_antes;

-- control (tiene que dar 0, salvo pedidos con recargo de cuenta corriente y envío):
--   select count(*) from pedidos_catalogo
--    where total_con_envio is not null and total_con_envio <> total + coalesce(costo_envio,0);
