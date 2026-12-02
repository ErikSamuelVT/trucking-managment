import { Card } from "@/components/ui";

import { formatearNumero } from "../lib/formato";
import type { EstadisticasKpis } from "../types";

function Icono({ path }: { path: string }) {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={path}
      />
    </svg>
  );
}

const TARJETAS = [
  {
    clave: "total_viajes",
    etiqueta: "Total de viajes",
    descripcion: "Viajes registrados en la bitácora",
    color:
      "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300",
    icono:
      "M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z",
  },
  {
    clave: "total_destinos",
    etiqueta: "Destinos",
    descripcion: "Destinos vigentes en el catálogo",
    color: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    icono:
      "M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z",
  },
  {
    clave: "total_operadores",
    etiqueta: "Operadores",
    descripcion: "Operadores vigentes en el catálogo",
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    icono:
      "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z",
  },
  {
    clave: "total_unidades",
    etiqueta: "Unidades",
    descripcion: "Unidades vigentes en el catálogo",
    color:
      "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    icono:
      "M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-12.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
  },
] as const;

export function KpiCards({ kpis }: { kpis: EstadisticasKpis }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {TARJETAS.map((tarjeta) => (
        <Card key={tarjeta.clave} className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {tarjeta.etiqueta}
              </p>
              <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
                {formatearNumero(kpis[tarjeta.clave])}
              </p>
            </div>
            <span
              className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tarjeta.color}`}
            >
              <Icono path={tarjeta.icono} />
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {tarjeta.descripcion}
          </p>
        </Card>
      ))}
    </div>
  );
}
