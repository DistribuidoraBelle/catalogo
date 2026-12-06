-- Categorías de productos (S / 1 / 2 / 3 / N) recalculadas mirando la REPOSICIÓN (criterio de Ger, 2026-12-06)
--
-- Lo que dijo Ger:
--   · Un producto que no se vendió porque NO HABÍA (el proveedor no lo tenía) no se baja: "Her Confession recién entra en stock".
--   · Los S son S para siempre: "ya el cliente en su momento compró para que llegue ahí".
--   · N es marca manual (clavados): no se toca sola, solo se le suma lo que de verdad está parado.
-- Cómo se mide: las ventas se cuentan DESDE LA ÚLTIMA REPOSICIÓN (último ingreso que encontró el producto en cero, dentro de los
--   últimos 90 días); si no hubo, los últimos 90 días (o desde que se creó). Ritmo = unidades por cada 30 días con stock.
--   · Con menos de 30 días desde que volvió a entrar, o sin stock hoy: NO se juzga, queda como está.
--   · Sube directo a lo que marque el ritmo: S = 5 o más por mes (y 8 unidades), 1 = 2,5 o más, 2 = 1,2 o más.
--   · Baja de a UN escalón por vez (1→2, 2→3). De 3 a N solo con 60 días con stock y ninguna venta.
--   · Un producto que cambió de categoría hace menos de 30 días no se vuelve a tocar (si no, cada corrida le bajaba otro escalón).
--     Los 86 cambios del 2026-12-06 (hechos con un UPDATE directo) están cargados en categorias_historial con origen 'navidad-2026-12-06'.
-- Solo perfumes de las pestañas Árabes e Internacionales. Cada cambio queda en categorias_historial (sirve de respaldo:
--   para volver atrás, update productos_priv p set cat = h.cat_antes from categorias_historial h where h.producto_id = p.id and h.origen = '…').
-- La función vieja recalcular_categorias() (cortes 24 / 12 / 6 por mes, sin mirar reposición) no la llamaba nadie: ahora llama a esta.

create table if not exists public.categorias_historial (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  producto_id bigint not null,
  cat_antes   text,
  cat_despues text,
  unidades    int,
  dias        numeric,
  tasa        numeric,
  origen      text
);
create index if not exists categorias_historial_producto_idx on public.categorias_historial (producto_id);
alter table public.categorias_historial enable row level security;
drop policy if exists staff_lee on public.categorias_historial;
create policy staff_lee on public.categorias_historial for select to authenticated using ((select public.is_staff()));

create or replace function public.categorias_recalcular(p_dry boolean default true, p_origen text default 'manual')
returns jsonb
language plpgsql security definer set search_path to 'public', 'priv', 'pg_temp'
as $$
declare v_n int; v_det jsonb;
begin
  if auth.uid() is not null and not public.is_admin() then raise exception 'Solo el administrador'; end if;
  drop table if exists _cat_calc;
  create temp table _cat_calc on commit drop as
  with ing as (
    select m.producto_id as pid, m.created_at as t, m.stock_antes as sa from movimientos_stock m
     where m.producto_id is not null and m.tipo in ('proveedor', 'entrada', 'ingreso_faltante')
    union all
    select h.producto_id, h.created_at, h.stock_antes from stock_historial h
     where h.producto_id is not null and h.clase in ('ingreso_proveedor', 'ingreso') and coalesce(h.d_stock, 0) > 0),
  r0 as (select pid, max(t) as t0 from ing where coalesce(sa, 0) <= 0 and t > now() - interval '90 days' group by 1),
  p as (
    select pr.id, pr.cat, pr.stock_actual as st, regexp_replace(pr.nombre, '\s*\|.*$', '') as nombre,
           greatest(now() - interval '90 days', pr.created_at, coalesce(r0.t0, '2000-01-01'::timestamptz)) as desde
      from productos_priv pr left join r0 on r0.pid = pr.id
     where pr.activo is not false and coalesce(pr.oculto, false) = false and pr.tipo = 'perfume' and pr.pestana_id in (1, 2)),
  q as (
    select p.*, greatest(1, extract(epoch from now() - p.desde) / 86400.0)::numeric as dias,
           coalesce((select sum(v.cantidad) from ventas v where v.producto_id = p.id and coalesce(v.estado, '') <> 'eliminada'
                       and v.created_at >= p.desde), 0)::int as u
      from p),
  r as (
    select q.*, (q.u / q.dias * 30)::numeric as tasa,
           case when q.u / q.dias * 30 >= 5 and q.u >= 8 then 'S' when q.u / q.dias * 30 >= 2.5 then '1'
                when q.u / q.dias * 30 >= 1.2 then '2' else '3' end as obj
      from q),
  z as (
    select r.*, case
        when r.cat in ('S', 'N') then r.cat                              -- S no baja nunca; N es manual
        when coalesce(r.st, 0) <= 0 or r.dias < 30 then r.cat            -- sin stock o recién repuesto: no se juzga
        when exists (select 1 from categorias_historial h where h.producto_id = r.id
                        and h.created_at > now() - interval '30 days') then r.cat   -- cambió hace menos de 30 días: se espera
        when r.obj = 'S' then 'S'
        when r.cat = '1' then (case when r.obj = '1' then '1' else '2' end)
        when r.cat = '2' then (case when r.obj = '1' then '1' when r.obj = '2' then '2' else '3' end)
        when r.cat = '3' then (case when r.obj in ('1', '2') then r.obj when r.u = 0 and r.dias >= 60 then 'N' else '3' end)
        else r.cat end as nueva
      from r)
  select z.id, z.nombre, z.cat, z.nueva, z.u, z.dias, z.tasa from z where z.cat is distinct from z.nueva;

  select count(*), coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'nombre', c.nombre, 'de', c.cat, 'a', c.nueva, 'unidades', c.u,
           'dias', round(c.dias), 'por_mes', round(c.tasa, 2)) order by c.cat, c.nueva, c.tasa desc), '[]'::jsonb)
    into v_n, v_det from _cat_calc c;

  if not p_dry and v_n > 0 then
    insert into categorias_historial (producto_id, cat_antes, cat_despues, unidades, dias, tasa, origen)
    select c.id, c.cat, c.nueva, c.u, round(c.dias, 1), round(c.tasa, 2), p_origen from _cat_calc c;
    update productos_priv pr set cat = c.nueva from _cat_calc c where pr.id = c.id;
  end if;
  return jsonb_build_object('ok', true, 'simulado', p_dry, 'cambios', v_n, 'detalle', v_det);
end;
$$;

create or replace function public.recalcular_categorias()
returns void
language plpgsql security definer set search_path to 'priv', 'public', 'pg_temp'
as $$
begin
  perform public.categorias_recalcular(false, 'recalcular_categorias');
end;
$$;

revoke all on function public.categorias_recalcular(boolean, text) from public, anon;
grant execute on function public.categorias_recalcular(boolean, text) to authenticated;

-- Vista previa (no cambia nada):  select public.categorias_recalcular(true);
-- Aplicar:                        select public.categorias_recalcular(false, 'navidad-2026-12-06');
