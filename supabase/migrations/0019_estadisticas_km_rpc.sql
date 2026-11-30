-- ============================================================
-- 0019_estadisticas_km_rpc.sql
-- Agrega a fn_estadisticas los kilómetros recorridos por operador
-- y por unidad, calculados al momento (sin persistencia).
--
-- Reglas:
-- - Los km provienen de destinos.km; no hay snapshot en bitácora.
-- - Si el destino ya no existe en el catálogo, sus viajes aportan 0 km.
-- - La columna `viajes` cuenta todos los viajes históricos.
-- - El km de cada destino se redondea a entero antes de multiplicar.
-- - Orden: mayor kilometraje primero; empate alfabético.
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
  ),
  km_por_operador as (
    select
      b.operador_id as etiqueta,
      count(*)::integer as viajes,
      coalesce(sum(round(d.km)), 0)::bigint as km
    from public.bitacora_viajes b
    left join public.destinos d
      on lower(d.destino) = lower(b.destino_id)
    group by b.operador_id
  ),
  km_por_unidad as (
    select
      b.unidad_id as etiqueta,
      count(*)::integer as viajes,
      coalesce(sum(round(d.km)), 0)::bigint as km
    from public.bitacora_viajes b
    left join public.destinos d
      on lower(d.destino) = lower(b.destino_id)
    group by b.unidad_id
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
    ), '[]'::jsonb),
    'kilometros_por_operador', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', k.etiqueta,
          'viajes', k.viajes,
          'km', k.km
        )
        order by k.km desc, k.etiqueta asc
      )
      from km_por_operador k
    ), '[]'::jsonb),
    'kilometros_por_unidad', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'etiqueta', k.etiqueta,
          'viajes', k.viajes,
          'km', k.km
        )
        order by k.km desc, k.etiqueta asc
      )
      from km_por_unidad k
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.fn_estadisticas() from public;
grant execute on function public.fn_estadisticas() to authenticated;

comment on function public.fn_estadisticas() is
  'Calcula al momento KPIs, desgloses de viajes y kilómetros por operador y unidad. Los km usan destinos.km redondeado; destinos eliminados aportan 0 km.';

-- Refresca la caché de PostgREST para que la RPC quede disponible.
notify pgrst, 'reload schema';
