-- ============================================================
-- 0018_estadisticas_tiros_rpc.sql
-- Ajuste del desglose de viajes por número de tiros.
--
-- - Excluye los viajes sin tiros (`numero_tiros = NULL`).
-- - Los porcentajes de ese desglose se calculan sobre el total
--   de viajes con tiros, no sobre el total general.
-- - El resto de KPIs y desgloses no cambian.
-- ============================================================

create or replace function public.fn_estadisticas()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with total as (
    select count(*)::numeric as viajes
    from public.bitacora_viajes
  ),
  total_tiros as (
    select count(*)::numeric as viajes
    from public.bitacora_viajes
    where numero_tiros is not null
  ),
  por_destino as (
    select destino_id as etiqueta, count(*)::integer as viajes
    from public.bitacora_viajes
    group by destino_id
  ),
  por_operador as (
    select operador_id as etiqueta, count(*)::integer as viajes
    from public.bitacora_viajes
    group by operador_id
  ),
  por_unidad as (
    select unidad_id as etiqueta, count(*)::integer as viajes
    from public.bitacora_viajes
    group by unidad_id
  ),
  por_tiros as (
    select
      numero_tiros::text as etiqueta,
      numero_tiros as orden,
      count(*)::integer as viajes
    from public.bitacora_viajes
    where numero_tiros is not null
    group by numero_tiros
  )
  select jsonb_build_object(
    'kpis', jsonb_build_object(
      'total_viajes', (select count(*)::integer from public.bitacora_viajes),
      'total_destinos', (select count(*)::integer from public.destinos),
      'total_operadores', (select count(*)::integer from public.operadores),
      'total_unidades', (select count(*)::integer from public.unidades)
    ),
    'viajes_por_destino', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', d.etiqueta,
          'viajes', d.viajes,
          'porcentaje', case
            when t.viajes = 0 then 0
            else round(100.0 * d.viajes / t.viajes, 1)
          end
        )
        order by d.viajes desc, d.etiqueta asc
      )
      from por_destino d
      cross join total t
    ), '[]'::jsonb),
    'viajes_por_operador', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', o.etiqueta,
          'viajes', o.viajes,
          'porcentaje', case
            when t.viajes = 0 then 0
            else round(100.0 * o.viajes / t.viajes, 1)
          end
        )
        order by o.viajes desc, o.etiqueta asc
      )
      from por_operador o
      cross join total t
    ), '[]'::jsonb),
    'viajes_por_unidad', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', u.etiqueta,
          'viajes', u.viajes,
          'porcentaje', case
            when t.viajes = 0 then 0
            else round(100.0 * u.viajes / t.viajes, 1)
          end
        )
        order by u.viajes desc, u.etiqueta asc
      )
      from por_unidad u
      cross join total t
    ), '[]'::jsonb),
    'viajes_por_tiros', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', x.etiqueta,
          'viajes', x.viajes,
          'porcentaje', case
            when t.viajes = 0 then 0
            else round(100.0 * x.viajes / t.viajes, 1)
          end
        )
        order by x.orden asc
      )
      from por_tiros x
      cross join total_tiros t
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.fn_estadisticas() from public;
grant execute on function public.fn_estadisticas() to authenticated;

comment on function public.fn_estadisticas() is
  'Calcula al momento los KPIs y los desgloses de viajes. El desglose por tiros excluye los viajes sin tiros y calcula sus porcentajes sobre ese subconjunto.';

-- Refresca la caché de PostgREST para que la RPC quede disponible.
notify pgrst, 'reload schema';
