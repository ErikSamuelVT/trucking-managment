"use client";

import { useState } from "react";

import {
  Button,
  Card,
  Input,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

import { formatearKilometros, formatearNumero } from "../lib/formato";
import type {
  EstadisticaKilometrosFila,
  EstadisticasRangoFechas,
} from "../types";

const FILAS_POR_PAGINA = 5;

type TablaKilometrosProps = {
  titulo: string;
  descripcion: string;
  columna: string;
  filas: EstadisticaKilometrosFila[];
  formatearEtiqueta: (etiqueta: string) => string;
  mensajeVacio: string;
  filtros: EstadisticasRangoFechas;
  onCambiarFecha: (campo: "inicio" | "fin", valor: string) => void;
  onLimpiarFiltros: () => void;
};

export function TablaKilometros({
  titulo,
  descripcion,
  columna,
  filas,
  formatearEtiqueta,
  mensajeVacio,
  filtros,
  onCambiarFecha,
  onLimpiarFiltros,
}: TablaKilometrosProps) {
  const [pagina, setPagina] = useState(1);

  const total = filas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / FILAS_POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * FILAS_POR_PAGINA;
  const visibles = filas.slice(inicio, inicio + FILAS_POR_PAGINA);

  return (
    <Card className="flex flex-col p-5">
      <div className="flex flex-col gap-1">
        <h3 className="text-base leading-none font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {titulo}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{descripcion}</p>
      </div>

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
        <Input
          label="Fecha inicio"
          type="date"
          autoComplete="off"
          value={filtros.inicio ?? ""}
          onChange={(event) => onCambiarFecha("inicio", event.target.value)}
          containerClassName="w-full md:min-w-40 md:flex-1"
        />
        <Input
          label="Fecha fin"
          type="date"
          autoComplete="off"
          value={filtros.fin ?? ""}
          onChange={(event) => onCambiarFecha("fin", event.target.value)}
          containerClassName="w-full md:min-w-40 md:flex-1"
        />
        <Button
          type="button"
          variant="outline"
          onClick={onLimpiarFiltros}
          className="w-full md:w-auto"
        >
          Limpiar filtros
        </Button>
      </div>

      <div className="mt-4">
        <Table containerClassName="min-h-[15rem]">
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-12 sm:table-cell">#</TableHead>
              <TableHead>{columna}</TableHead>
              <TableHead className="w-20 text-right whitespace-nowrap">
                Viajes
              </TableHead>
              <TableHead className="w-32 text-right whitespace-nowrap">
                Km recorridos
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibles.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  {mensajeVacio}
                </TableCell>
              </TableRow>
            ) : (
              visibles.map((fila, indice) => (
                <TableRow key={`${fila.etiqueta}-${inicio + indice}`}>
                  <TableCell className="hidden text-slate-500 dark:text-slate-400 tabular-nums sm:table-cell">
                    {inicio + indice + 1}
                  </TableCell>
                  <TableCell className="font-medium break-words text-slate-900 dark:text-slate-100">
                    {formatearEtiqueta(fila.etiqueta)}
                  </TableCell>
                  <TableCell className="text-right text-slate-700 dark:text-slate-300 tabular-nums">
                    {formatearNumero(fila.viajes)}
                  </TableCell>
                  <TableCell className="text-right text-slate-700 dark:text-slate-300 tabular-nums">
                    {formatearKilometros(fila.km)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-slate-200 dark:border-slate-800 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
          {`Mostrando ${visibles.length} de ${total} ${
            total === 1 ? "registro" : "registros"
          }`}
        </p>
        <Pagination
          page={paginaActual}
          totalPages={totalPaginas}
          onPageChange={setPagina}
          alwaysShow
        />
      </div>
    </Card>
  );
}
