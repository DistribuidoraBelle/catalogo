-- 2026-12-11 · Un solo nombre por tramo de precio en `ventas.segmento` (pedido de Ger: "que no use dos variables para un mismo dato").
-- La misma cosa estaba guardada con varios nombres según qué pantalla cargó la venta:
--   pm = x10 = mayorista        → pm   (se muestra "x10 / VIP")
--   pe = x3  = mediano          → pe   (se muestra "x3")
--   pi = x1  = minorista = "Precio lista" = "Precio unico"  → pi   (se muestra "Lista")
-- ("Precio unico" es lo que el catálogo web graba cuando el tramo es el de lista.)
-- decan, combo, especial, financiacion y el resto no se tocan.
-- 1) función única  2) copia de lo que había  3) se corrige lo viejo  4) candado: toda venta nueva entra ya unificada.

create or replace function public._segmento_canon(s text)
returns text language sql immutable set search_path to 'public','pg_catalog' as $$
  select case lower(btrim(coalesce(s,'')))
    when 'pm' then 'pm' when 'x10' then 'pm' when 'mayorista' then 'pm' when 'may' then 'pm'
    when 'pe' then 'pe' when 'x3' then 'pe' when 'mediano' then 'pe' when 'med' then 'pe'
    when 'pi' then 'pi' when 'x1' then 'pi' when 'minorista' then 'pi' when 'min' then 'pi'
    when 'lista' then 'pi' when 'precio lista' then 'pi' when 'precio de lista' then 'pi'
    when 'precio unico' then 'pi' when 'precio único' then 'pi'
    else s end
$$;

create table if not exists public._segmentos_antes_20261211 (venta_id bigint primary key, segmento text, guardado_at timestamptz default now());
alter table public._segmentos_antes_20261211 enable row level security;
insert into public._segmentos_antes_20261211(venta_id, segmento)
  select id, segmento from public.ventas where segmento is distinct from public._segmento_canon(segmento)
  on conflict (venta_id) do nothing;

update public.ventas set segmento = public._segmento_canon(segmento)
 where segmento is distinct from public._segmento_canon(segmento);

create or replace function public._trg_ventas_segmento() returns trigger
language plpgsql set search_path to 'public','pg_catalog' as $$
begin
  new.segmento := public._segmento_canon(new.segmento);
  return new;
end $$;
drop trigger if exists trg_ventas_segmento on public.ventas;
create trigger trg_ventas_segmento before insert or update of segmento on public.ventas
  for each row execute function public._trg_ventas_segmento();
revoke execute on function public._trg_ventas_segmento() from public, anon, authenticated;

-- Para deshacer:  update ventas v set segmento = a.segmento from _segmentos_antes_20261211 a where a.venta_id = v.id;  (y drop trigger trg_ventas_segmento)
