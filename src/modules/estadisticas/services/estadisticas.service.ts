import "server-only";

import { createSupabaseSessionClient } from "@/lib/supabase/server";

import { normalizarFiltrosKm } from "../lib/filtros";
import type {
  EstadisticaFila,
  EstadisticaKilometrosFila,
  EstadisticasFiltrosKm,
  EstadisticasKpis,
  EstadisticasPayload,
} from "../types";

type FilaCruda = {
  etiqueta?: unknown;
  viajes?: unknown;
  porcentaje?: unknown;
};

type FilaKmCruda = {
  etiqueta?: unknown;
  viajes?: unknown;
  km?: unknown;
};

type PayloadCrudo = {
  kpis?: Record<string, unknown>;
  viajes_por_destino?: unknown;
  viajes_por_operador?: unknown;
  viajes_por_unidad?: unknown;
  viajes_por_tiros?: unknown;
  kilometros_por_operador?: unknown;
  kilometros_por_unidad?: unknown;
};

function numero(valor: unknown): number {
  const convertido = Number(valor);

  return Number.isFinite(convertido) ? convertido : 0;
}

function normalizarFilas(valor: unknown): EstadisticaFila[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  return valor.map((fila) => {
    const cruda = (fila ?? {}) as FilaCruda;

    return {
      etiqueta: String(cruda.etiqueta ?? ""),
      viajes: numero(cruda.viajes),
      porcentaje: numero(cruda.porcentaje),
    };
  });
}

function normalizarFilasKm(valor: unknown): EstadisticaKilometrosFila[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  return valor.map((fila) => {
    const cruda = (fila ?? {}) as FilaKmCruda;

    return {
      etiqueta: String(cruda.etiqueta ?? ""),
      viajes: numero(cruda.viajes),
      km: numero(cruda.km),
    };
  });
}

function normalizarKpis(valor: unknown): EstadisticasKpis {
  const crudo = (valor ?? {}) as Record<string, unknown>;

  return {
    total_viajes: numero(crudo.total_viajes),
    total_destinos: numero(crudo.total_destinos),
    total_operadores: numero(crudo.total_operadores),
    total_unidades: numero(crudo.total_unidades),
  };
}

export async function obtenerEstadisticas(
  filtros?: EstadisticasFiltrosKm,
): Promise<EstadisticasPayload> {
  const supabase = await createSupabaseSessionClient();
  const filtrosNormalizados = normalizarFiltrosKm(filtros);

  const { data, error } = await supabase.rpc("fn_estadisticas", {
    p_km_operador_inicio: filtrosNormalizados.operador.inicio,
    p_km_operador_fin: filtrosNormalizados.operador.fin,
    p_km_unidad_inicio: filtrosNormalizados.unidad.inicio,
    p_km_unidad_fin: filtrosNormalizados.unidad.fin,
  });

  if (error) {
    throw new Error(
      `No fue posible calcular las estadísticas: ${error.message}`,
    );
  }

  const crudo = (data ?? {}) as PayloadCrudo;

  return {
    kpis: normalizarKpis(crudo.kpis),
    viajes_por_destino: normalizarFilas(crudo.viajes_por_destino),
    viajes_por_operador: normalizarFilas(crudo.viajes_por_operador),
    viajes_por_unidad: normalizarFilas(crudo.viajes_por_unidad),
    viajes_por_tiros: normalizarFilas(crudo.viajes_por_tiros),
    kilometros_por_operador: normalizarFilasKm(
      crudo.kilometros_por_operador,
    ),
    kilometros_por_unidad: normalizarFilasKm(crudo.kilometros_por_unidad),
  };
}
