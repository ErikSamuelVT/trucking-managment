"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button, Card, useToast } from "@/components/ui";

import { obtenerEstadisticasAction } from "../actions/estadisticas.actions";
import { useEstadisticasRealtime } from "../hooks/use-estadisticas-realtime";
import { CACHE_TTL_MS, guardarCache, leerCache, limpiarCache } from "../lib/cache";
import {
  FILTROS_KM_VACIOS,
  hayFiltroKm,
  normalizarFiltrosKm,
  rangoInvertido,
} from "../lib/filtros";
import { capitalizar } from "../lib/formato";
import type {
  EstadisticasFiltrosKm,
  EstadisticasPayload,
} from "../types";
import { EstadisticasSkeleton } from "./estadisticas-skeleton";
import { KpiCards } from "./kpi-cards";
import { TablaEstadistica } from "./tabla-estadistica";
import { TablaKilometros } from "./tabla-kilometros";

type CargarOpciones = {
  silencioso?: boolean;
};

export function EstadisticasClient() {
  const { toast } = useToast();
  const [datos, setDatos] = useState<EstadisticasPayload | null>(null);
  const [filtros, setFiltros] =
    useState<EstadisticasFiltrosKm>(FILTROS_KM_VACIOS);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const solicitudRef = useRef(0);
  const datosRef = useRef<EstadisticasPayload | null>(null);
  const filtrosRef = useRef<EstadisticasFiltrosKm>(FILTROS_KM_VACIOS);

  const filtrosEfectivos = useMemo(
    () => normalizarFiltrosKm(filtros),
    [filtros],
  );

  useEffect(() => {
    filtrosRef.current = filtrosEfectivos;
  }, [filtrosEfectivos]);

  const operadorInvertido = rangoInvertido(filtros.operador);
  const unidadInvertido = rangoInvertido(filtros.unidad);

  const cargar = useCallback(
    async (
      filtrosSolicitud: EstadisticasFiltrosKm,
      { silencioso = false }: CargarOpciones = {},
    ): Promise<boolean> => {
      const solicitud = ++solicitudRef.current;

      if (silencioso) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      try {
        const result = await obtenerEstadisticasAction(filtrosSolicitud);

        if (solicitud !== solicitudRef.current) {
          return false;
        }

        if (result.status === "error" || !result.payload) {
          setError(result.message);
          return false;
        }

        setDatos(result.payload);
        datosRef.current = result.payload;
        setError(null);
        guardarCache(result.payload, filtrosSolicitud);

        return true;
      } catch (caught) {
        if (solicitud !== solicitudRef.current) {
          return false;
        }

        console.error("Error al cargar las estadísticas:", caught);
        setError("No fue posible calcular las estadísticas. Intenta de nuevo.");

        return false;
      } finally {
        if (solicitud === solicitudRef.current) {
          setCargando(false);
          setActualizando(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let cancelado = false;

    // Invalida cualquier solicitud anterior al cambiar de rango o al reutilizar
    // una caché, para que una respuesta tardía no pise los datos vigentes.
    solicitudRef.current += 1;

    const cache = leerCache(filtrosEfectivos);

    if (cache) {
      // La caché solo puede leerse en el cliente; se aplica en el siguiente
      // microtask para no encadenar renders sincrónicos dentro del efecto.
      queueMicrotask(() => {
        if (cancelado) {
          return;
        }

        setDatos(cache.payload);
        datosRef.current = cache.payload;
        setCargando(false);
        setActualizando(false);
        setError(null);
      });

      if (Date.now() - cache.guardadoEn < CACHE_TTL_MS) {
        return () => {
          cancelado = true;
        };
      }

      void cargar(filtrosEfectivos, { silencioso: true });

      return () => {
        cancelado = true;
      };
    }

    const hayDatos = datosRef.current !== null;

    void cargar(filtrosEfectivos, { silencioso: hayDatos }).then((ok) => {
      if (!ok && hayDatos) {
        toast({
          variant: "error",
          title: "No se pudieron actualizar las estadísticas",
          description: "Revisa tu conexión e intenta de nuevo.",
        });
      }
    });

    return () => {
      cancelado = true;
    };
  }, [cargar, filtrosEfectivos, toast]);

  useEffect(() => {
    if (!operadorInvertido) {
      return;
    }

    toast({
      variant: "warning",
      title: "Revisa el rango de fechas",
      description:
        "En Kilómetros por operador, la fecha de inicio no puede ser posterior a la fecha de fin. Se ignorará ese rango.",
    });
  }, [operadorInvertido, toast]);

  useEffect(() => {
    if (!unidadInvertido) {
      return;
    }

    toast({
      variant: "warning",
      title: "Revisa el rango de fechas",
      description:
        "En Kilómetros por unidad, la fecha de inicio no puede ser posterior a la fecha de fin. Se ignorará ese rango.",
    });
  }, [unidadInvertido, toast]);

  const refrescarPorRealtime = useCallback(() => {
    limpiarCache();

    void cargar(filtrosRef.current, { silencioso: true }).then((ok) => {
      if (!ok) {
        toast({
          variant: "error",
          title: "No se pudieron actualizar las estadísticas",
          description: "Revisa tu conexión e intenta de nuevo.",
        });
      }
    });
  }, [cargar, toast]);

  useEstadisticasRealtime({
    enabled: datos !== null,
    onChange: refrescarPorRealtime,
  });

  async function actualizar() {
    limpiarCache();
    const ok = await cargar(filtrosRef.current, { silencioso: true });

    toast(
      ok
        ? {
            variant: "success",
            title: "Estadísticas actualizadas",
            description: "Los indicadores se recalcularon correctamente.",
          }
        : {
            variant: "error",
            title: "No se pudieron actualizar las estadísticas",
            description: "Revisa tu conexión e intenta de nuevo.",
          },
    );
  }

  function cambiarFecha(
    tabla: keyof EstadisticasFiltrosKm,
    campo: "inicio" | "fin",
    valor: string,
  ) {
    setFiltros((current) => ({
      ...current,
      [tabla]: {
        ...current[tabla],
        [campo]: valor === "" ? null : valor,
      },
    }));
  }

  function limpiarFiltros(tabla: keyof EstadisticasFiltrosKm) {
    setFiltros((current) => ({
      ...current,
      [tabla]: { inicio: null, fin: null },
    }));
  }

  const hayFiltroOperador = hayFiltroKm(filtrosEfectivos.operador);
  const hayFiltroUnidad = hayFiltroKm(filtrosEfectivos.unidad);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 className="hidden text-2xl leading-none font-bold tracking-tight md:block">
          Estadísticas
        </h3>
        <Button
          type="button"
          onClick={actualizar}
          isLoading={actualizando}
          loadingText="Actualizando…"
          disabled={cargando}
          className="w-full md:w-auto"
        >
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          Actualizar
        </Button>
      </div>

      {datos === null ? (
        cargando ? (
          <EstadisticasSkeleton />
        ) : (
          <Card className="flex flex-col items-center gap-3 p-10 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No se pudieron cargar las estadísticas
            </p>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {error ?? "Revisa tu conexión e intenta de nuevo."}
            </p>
            <Button type="button" onClick={actualizar}>
              Reintentar
            </Button>
          </Card>
        )
      ) : (
        <>
          <KpiCards kpis={datos.kpis} />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <TablaEstadistica
              titulo="Viajes por destino"
              descripcion="Participación de cada destino en el total de viajes."
              columna="Destino"
              filas={datos.viajes_por_destino}
              formatearEtiqueta={capitalizar}
              mensajeVacio="Sin viajes registrados en la bitácora."
            />
            <TablaEstadistica
              titulo="Viajes por operador"
              descripcion="Participación de cada operador en el total de viajes."
              columna="Operador"
              filas={datos.viajes_por_operador}
              formatearEtiqueta={capitalizar}
              mensajeVacio="Sin viajes registrados en la bitácora."
            />
            <TablaEstadistica
              titulo="Viajes por unidad"
              descripcion="Participación de cada unidad en el total de viajes."
              columna="Unidad"
              filas={datos.viajes_por_unidad}
              formatearEtiqueta={(etiqueta) =>
                etiqueta.toLocaleUpperCase("es")
              }
              mensajeVacio="Sin viajes registrados en la bitácora."
            />
            <TablaEstadistica
              titulo="Viajes por número de tiros"
              descripcion="Distribución de viajes refrigerados según sus tiros."
              columna="Número de tiros"
              filas={datos.viajes_por_tiros}
              formatearEtiqueta={(etiqueta) => etiqueta}
              mensajeVacio="Sin viajes con tiros registrados."
            />
          </div>

          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl leading-none font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Kilómetros recorridos
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Kilometraje acumulado por operador y unidad. Cada tabla tiene su
                propio rango de fechas; sin fechas se muestra el histórico.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <TablaKilometros
                key={`km-operador-${filtros.operador.inicio ?? "vacio"}-${
                  filtros.operador.fin ?? "vacio"
                }`}
                titulo="Kilómetros por operador"
                descripcion="Kilometraje acumulado por cada operador en sus viajes."
                columna="Operador"
                filas={datos.kilometros_por_operador}
                formatearEtiqueta={capitalizar}
                mensajeVacio={
                  hayFiltroOperador
                    ? "Sin viajes en el rango seleccionado."
                    : "Sin viajes registrados en la bitácora."
                }
                filtros={filtros.operador}
                onCambiarFecha={(campo, valor) =>
                  cambiarFecha("operador", campo, valor)
                }
                onLimpiarFiltros={() => limpiarFiltros("operador")}
              />
              <TablaKilometros
                key={`km-unidad-${filtros.unidad.inicio ?? "vacio"}-${
                  filtros.unidad.fin ?? "vacio"
                }`}
                titulo="Kilómetros por unidad"
                descripcion="Kilometraje acumulado por cada unidad en sus viajes."
                columna="Unidad"
                filas={datos.kilometros_por_unidad}
                formatearEtiqueta={(etiqueta) =>
                  etiqueta.toLocaleUpperCase("es")
                }
                mensajeVacio={
                  hayFiltroUnidad
                    ? "Sin viajes en el rango seleccionado."
                    : "Sin viajes registrados en la bitácora."
                }
                filtros={filtros.unidad}
                onCambiarFecha={(campo, valor) =>
                  cambiarFecha("unidad", campo, valor)
                }
                onLimpiarFiltros={() => limpiarFiltros("unidad")}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
