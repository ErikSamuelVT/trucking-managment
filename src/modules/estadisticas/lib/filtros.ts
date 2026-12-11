import type {
  EstadisticasFiltrosKm,
  EstadisticasRangoFechas,
} from "../types";

export const FILTROS_KM_VACIOS: EstadisticasFiltrosKm = {
  operador: { inicio: null, fin: null },
  unidad: { inicio: null, fin: null },
};

function fechaValida(valor: string | null | undefined): string | null {
  return typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)
    ? valor
    : null;
}

/**
 * Normaliza un rango: fechas inválidas o vacías se convierten en null y un
 * rango invertido se ignora por completo.
 */
export function normalizarRango(
  rango: Partial<EstadisticasRangoFechas> | null | undefined,
): EstadisticasRangoFechas {
  const inicio = fechaValida(rango?.inicio);
  const fin = fechaValida(rango?.fin);

  if (inicio && fin && inicio > fin) {
    return { inicio: null, fin: null };
  }

  return { inicio, fin };
}

export function normalizarFiltrosKm(
  filtros?: Partial<EstadisticasFiltrosKm> | null,
): EstadisticasFiltrosKm {
  return {
    operador: normalizarRango(filtros?.operador),
    unidad: normalizarRango(filtros?.unidad),
  };
}

export function rangoInvertido(rango: EstadisticasRangoFechas): boolean {
  return Boolean(
    rango.inicio && rango.fin && rango.inicio > rango.fin,
  );
}

export function filtrosKmIguales(
  a: EstadisticasFiltrosKm,
  b: EstadisticasFiltrosKm,
): boolean {
  return (
    a.operador.inicio === b.operador.inicio &&
    a.operador.fin === b.operador.fin &&
    a.unidad.inicio === b.unidad.inicio &&
    a.unidad.fin === b.unidad.fin
  );
}

export function hayFiltroKm(rango: EstadisticasRangoFechas): boolean {
  return rango.inicio !== null || rango.fin !== null;
}
