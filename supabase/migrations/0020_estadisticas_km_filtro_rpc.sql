-- ============================================================
-- 0020_estadisticas_km_filtro_rpc.sql
-- Agrega filtros opcionales de fecha a los kilómetros por
-- operador y por unidad calculados al momento (sin persistencia).
--
-- Reglas:
-- - Los filtros solo afectan a kilometros_por_operador y
--   kilometros_por_unidad; los KPIs y los desgloses de viajes
--   conservan el histórico completo.
-- - El rango es inclusivo y cada tabla tiene su propio par de fechas.
-- - Un límite nulo no restringe. Si inicio > fin, ese par se ignora.
-- - Los km provienen de destinos.km; no hay snapshot en bitácora.
-- - Si el destino ya no existe en el catálogo, sus viajes aportan 0 km.
-- - La columna `viajes` cuenta los viajes dentro del rango efectivo.
-- - El km de cada destino se redondea a entero antes de sumarse.
-- - Orden: mayor kilometraje primero; empate alfabético.
-- ============================================================

-- PostgREST no resuelve funciones sobrecargadas de forma fiable:
-- se retira la firma anterior sin parámetros antes de crear la nueva.
drop function if exists public.fn_estadisticas();

create or replace function public.fn_estadisticas(
  p_km_operador_inicio date default null,
  p_km_operador_fin date default null,
  p_km_unidad_inicio date default null,
  p_km_unidad_fin date default null
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with params as (
    select
      case
        when p_km_operador_inicio is not null
          and p_km_operador_fin is not null
          and p_km_operador_inicio > p_km_operador_fin
        then null::date
        else p_km_operador_inicio
      end as op_inicio,
      case
        when p_km_operador_inicio is not null
          and p_km_operador_fin is not null
          and p_km_operador_inicio > p_km_operador_fin
        then null::date
        else p_km_operador_fin
      end as op_fin,
      case
        when p_km_unidad_inicio is not null
          and p_km_unidad_fin is not null
          and p_km_unidad_inicio > p_km_unidad_fin
        then null::date
        else p_km_unidad_inicio
      end as unidad_inicio,
      case
        when p_km_unidad_inicio is not null
          and p_km_unidad_fin is not null
          and p_km_unidad_inicio > p_km_unidad_fin
        then null::date
        else p_km_unidad_fin
      end as unidad_fin
  ),
  total as (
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
    cross join params p
    left join public.destinos d
      on lower(d.destino) = lower(b.destino_id)
    where (p.op_inicio is null or b.fecha >= p.op_inicio)
      and (p.op_fin is null or b.fecha <= p.op_fin)
    group by b.operador_id
  ),
  km_por_unidad as (
    select
      b.unidad_id as etiqueta,
      count(*)::integer as viajes,
      coalesce(sum(round(d.km)), 0)::bigint as km
    from public.bitacora_viajes b
    cross join params p
    left join public.destinos d
      on lower(d.destino) = lower(b.destino_id)
    where (p.unidad_inicio is null or b.fecha >= p.unidad_inicio)
      and (p.unidad_fin is null or b.fecha <= p.unidad_fin)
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

revoke all on function public.fn_estadisticas(date, date, date, date) from public;
grant execute on function public.fn_estadisticas(date, date, date, date) to authenticated;

comment on function public.fn_estadisticas(date, date, date, date) is
  'Calcula al momento KPIs, desgloses de viajes y kilómetros por operador y unidad. Los parámetros de fecha filtran solo las tablas de kilómetros; los km usan destinos.km redondeado y los destinos eliminados aportan 0 km.';

-- Refresca la caché de PostgREST para que la nueva firma quede disponible.
notify pgrst, 'reload schema';
