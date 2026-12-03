"use client";

import { useEffect, useMemo, useState } from "react";

import { Button, Card, Input, Select, useToast } from "@/components/ui";
import { useRealtimeCollection } from "@/hooks/use-realtime-collection";

import { listarViajesAction } from "../actions/viaje.actions";
import type { Viaje } from "../types";
import { DeleteDialog } from "./delete-dialog";
import { ViajeForm } from "./viaje-form";
import { ViajesTable } from "./viajes-table";

const REGISTROS_POR_PAGINA = 5;

type ViajesClientProps = {
  initialData: Viaje[];
  operadores: string[];
  unidades: string[];
  destinos: string[];
};

function compararViajes(a: Viaje, b: Viaje): number {
  return (
    b.fecha.localeCompare(a.fecha) ||
    b.creado_en.localeCompare(a.creado_en)
  );
}

function capitalizar(texto: string): string {
  return texto
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((palabra) =>
      palabra
        ? palabra.charAt(0).toLocaleUpperCase("es") +
          palabra.slice(1).toLocaleLowerCase("es")
        : palabra,
    )
    .join(" ");
}

export function ViajesClient({
  initialData,
  operadores,
  unidades,
  destinos,
}: ViajesClientProps) {
  const { toast } = useToast();
  const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
  const [filtroFechaFin, setFiltroFechaFin] = useState("");
  const [filtroOperador, setFiltroOperador] = useState("");
  const [filtroUnidad, setFiltroUnidad] = useState("");
  const [pagina, setPagina] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Viaje | null>(null);
  const [eliminando, setEliminando] = useState<Viaje | null>(null);

  const { items, setItems } = useRealtimeCollection<Viaje>({
    table: "bitacora_viajes",
    initialData,
    reload: listarViajesAction,
  });

  const opcionesOperadores = useMemo(
    () =>
      Array.from(new Set(items.map((viaje) => viaje.operador_id))).sort(
        (a, b) => a.localeCompare(b, "es"),
      ),
    [items],
  );

  const opcionesUnidades = useMemo(
    () =>
      Array.from(new Set(items.map((viaje) => viaje.unidad_id))).sort(
        (a, b) => a.localeCompare(b, "es"),
      ),
    [items],
  );

  const rangoInvertido = Boolean(
    filtroFechaInicio &&
      filtroFechaFin &&
      filtroFechaInicio > filtroFechaFin,
  );

  useEffect(() => {
    if (!rangoInvertido) {
      return;
    }

    toast({
      variant: "warning",
      title: "Revisa el rango de fechas",
      description:
        "La fecha de inicio no puede ser posterior a la fecha de fin.",
    });
  }, [rangoInvertido, toast]);

  const viajesFiltrados = useMemo(() => {
    return items
      .filter(
        (viaje) =>
          (rangoInvertido ||
            (!filtroFechaInicio || viaje.fecha >= filtroFechaInicio) &&
              (!filtroFechaFin || viaje.fecha <= filtroFechaFin)) &&
          (!filtroOperador || viaje.operador_id === filtroOperador) &&
          (!filtroUnidad || viaje.unidad_id === filtroUnidad),
      )
      .sort(compararViajes);
  }, [
    items,
    rangoInvertido,
    filtroFechaInicio,
    filtroFechaFin,
    filtroOperador,
    filtroUnidad,
  ]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(viajesFiltrados.length / REGISTROS_POR_PAGINA),
  );
  const paginaActual = Math.min(pagina, totalPaginas);
  const viajesPagina = viajesFiltrados.slice(
    (paginaActual - 1) * REGISTROS_POR_PAGINA,
    paginaActual * REGISTROS_POR_PAGINA,
  );

  function guardarViaje(viaje: Viaje) {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === viaje.id);

      if (index === -1) {
        return [...current, viaje];
      }

      const next = current.slice();
      next[index] = viaje;

      return next;
    });
  }

  function quitarViaje(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function limpiarFiltros() {
    setFiltroFechaInicio("");
    setFiltroFechaFin("");
    setFiltroOperador("");
    setFiltroUnidad("");
    setPagina(1);
  }

  function abrirNuevo() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(viaje: Viaje) {
    setEditando(viaje);
    setFormOpen(true);
  }

  function viajeEliminado(id: string) {
    quitarViaje(id);
    setEliminando(null);
    toast({
      variant: "success",
      title: "Viaje eliminado",
      description: "El registro se eliminó de la bitácora.",
    });
  }

  const mensajeVacio =
    items.length === 0
      ? "Aún no hay viajes registrados en la bitácora."
      : "No hay viajes que coincidan con los filtros.";

  return (
    <>
      <Card>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h3 className="hidden text-2xl leading-none font-bold tracking-tight md:block">
              Bitácora
            </h3>
            <Button
              type="button"
              onClick={abrirNuevo}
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
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              Nuevo Viaje
            </Button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
            <Input
              label="Fecha inicio"
              type="date"
              autoComplete="off"
              value={filtroFechaInicio}
              onChange={(event) => {
                setFiltroFechaInicio(event.target.value);
                setPagina(1);
              }}
              containerClassName="w-full md:min-w-40 md:flex-1"
            />
            <Input
              label="Fecha fin"
              type="date"
              autoComplete="off"
              value={filtroFechaFin}
              onChange={(event) => {
                setFiltroFechaFin(event.target.value);
                setPagina(1);
              }}
              containerClassName="w-full md:min-w-40 md:flex-1"
            />
            <Select
              label="Operador"
              value={filtroOperador}
              onChange={(event) => {
                setFiltroOperador(event.target.value);
                setPagina(1);
              }}
              containerClassName="w-full md:min-w-44 md:flex-1"
            >
              <option value="">Todos los operadores</option>
              {opcionesOperadores.map((operador) => (
                <option key={operador} value={operador}>
                  {capitalizar(operador)}
                </option>
              ))}
            </Select>
            <Select
              label="Unidad"
              value={filtroUnidad}
              onChange={(event) => {
                setFiltroUnidad(event.target.value);
                setPagina(1);
              }}
              containerClassName="w-full md:min-w-40 md:flex-1"
            >
              <option value="">Todas las unidades</option>
              {opcionesUnidades.map((unidad) => (
                <option key={unidad} value={unidad}>
                  {unidad.toLocaleUpperCase("es")}
                </option>
              ))}
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={limpiarFiltros}
              className="w-full md:w-auto"
            >
              Limpiar filtros
            </Button>
          </div>

          <ViajesTable
            viajes={viajesPagina}
            total={viajesFiltrados.length}
            page={paginaActual}
            pageSize={REGISTROS_POR_PAGINA}
            totalPages={totalPaginas}
            emptyMessage={mensajeVacio}
            onPageChange={setPagina}
            onEdit={abrirEdicion}
            onDelete={setEliminando}
          />
        </div>
      </Card>

      <ViajeForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);

          if (!open) {
            setEditando(null);
          }
        }}
        viaje={editando}
        operadores={operadores}
        unidades={unidades}
        destinos={destinos}
        onSaved={guardarViaje}
      />

      <DeleteDialog
        open={eliminando !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEliminando(null);
          }
        }}
        viaje={eliminando}
        onConfirmed={viajeEliminado}
      />
    </>
  );
}
