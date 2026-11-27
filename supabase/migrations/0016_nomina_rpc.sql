-- ============================================================
-- 0016_nomina_rpc.sql
-- Resumen de viajes para la nómina por rango de fechas.
--
-- La nómina no se persiste: esta función se ejecuta cada vez que
-- se solicita y devuelve los viajes agrupados por operador,
-- destino, fecha y número de tiros.
--
-- Se usa `security invoker` para que PostgREST aplique la RLS de
-- `bitacora_viajes` con el JWT del usuario autenticado.
-- ============================================================

create or replace function public.fn_resumen_nomina(
  p_inicio date,
  p_fin date
)
returns table (
  operador text,
  destino text,
  fecha date,
  numero_tiros integer,
  viajes integer
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    b.operador_id,
    b.destino_id,
    b.fecha,
    b.numero_tiros,
    count(*)::integer as viajes
  from public.bitacora_viajes b
  where b.fecha between p_inicio and p_fin
  group by
    b.operador_id,
    b.destino_id,
    b.fecha,
    b.numero_tiros
  order by
    b.fecha asc,
    b.operador_id asc,
    b.destino_id asc,
    b.numero_tiros asc nulls first;
$$;

revoke all on function public.fn_resumen_nomina(date, date) from public;
grant execute on function public.fn_resumen_nomina(date, date) to authenticated;

comment on function public.fn_resumen_nomina(date, date) is
  'Devuelve los viajes de bitacora_viajes dentro de un rango inclusivo, agrupados por operador, destino, fecha y tiros.';

-- Refresca la caché de PostgREST para que la RPC quede disponible.
notify pgrst, 'reload schema';
