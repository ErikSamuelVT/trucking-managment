import type {
  EstadisticaFila,
  EstadisticasCache,
  EstadisticasFiltrosKm,
  EstadisticasPayload,
} from "../types";
import { filtrosKmIguales, normalizarFiltrosKm } from "./filtros";

export const CACHE_KEY = "tc:estadisticas:v4";
export const CACHE_TTL_MS = 5 * 60 * 1000;

function esFila(valor: unknown): valor is EstadisticaFila {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const fila = valor as Record<string, unknown>;

  return (
    typeof fila.etiqueta === "string" &&
    typeof fila.viajes === "number" &&
    typeof fila.porcentaje === "number"
  );
}

function esLista(valor: unknown): valor is EstadisticaFila[] {
  return Array.isArray(valor) && valor.every(esFila);
}

function esFilaKm(valor: unknown): boolean {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const fila = valor as Record<string, unknown>;

  return (
    typeof fila.etiqueta === "string" &&
    typeof fila.viajes === "number" &&
    typeof fila.km === "number"
  );
}

function esListaKm(valor: unknown): boolean {
  return Array.isArray(valor) && valor.every(esFilaKm);
}

function esRangoFechas(valor: unknown): boolean {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const rango = valor as Record<string, unknown>;

  return (
    (rango.inicio === null || typeof rango.inicio === "string") &&
    (rango.fin === null || typeof rango.fin === "string")
  );
}

function esFiltrosKm(valor: unknown): valor is EstadisticasFiltrosKm {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const filtros = valor as Record<string, unknown>;

  return esRangoFechas(filtros.operador) && esRangoFechas(filtros.unidad);
}

function esPayload(valor: unknown): valor is EstadisticasPayload {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }

  const payload = valor as Record<string, unknown>;
  const kpis = payload.kpis;

  if (typeof kpis !== "object" || kpis === null) {
    return false;
  }

  const indicadores = kpis as Record<string, unknown>;

  return (
    ["total_viajes", "total_destinos", "total_operadores", "total_unidades"].every(
      (clave) => typeof indicadores[clave] === "number",
    ) &&
    esLista(payload.viajes_por_destino) &&
    esLista(payload.viajes_por_operador) &&
    esLista(payload.viajes_por_unidad) &&
    esLista(payload.viajes_por_tiros) &&
    esListaKm(payload.kilometros_por_operador) &&
    esListaKm(payload.kilometros_por_unidad)
  );
}

export function leerCache(
  filtros: EstadisticasFiltrosKm,
): EstadisticasCache | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const crudo = window.localStorage.getItem(CACHE_KEY);

    if (!crudo) {
      return null;
    }

    const entrada = JSON.parse(crudo) as Record<string, unknown>;

    if (
      typeof entrada.guardadoEn !== "number" ||
      !esFiltrosKm(entrada.filtros) ||
      !filtrosKmIguales(entrada.filtros, normalizarFiltrosKm(filtros)) ||
      !esPayload(entrada.payload)
    ) {
      return null;
    }

    return {
      guardadoEn: entrada.guardadoEn,
      filtros: entrada.filtros,
      payload: entrada.payload,
    };
  } catch {
    return null;
  }
}

export function guardarCache(
  payload: EstadisticasPayload,
  filtros: EstadisticasFiltrosKm,
): void {
  if (typeof window === "undefined") {
    return;
  }

  const entrada: EstadisticasCache = {
    guardadoEn: Date.now(),
    filtros: normalizarFiltrosKm(filtros),
    payload,
  };

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entrada));
  } catch {
    // Si el almacenamiento está lleno o bloqueado, se ignora la caché.
  }
}

export function limpiarCache(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(CACHE_KEY);
  } catch {
    // Sin acción: la caché es opcional.
  }
}
