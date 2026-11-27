import {
  contieneRefrigerado,
  normalizarTexto,
} from "@/modules/bitacora/lib/refrigerado";

import type {
  RangoNomina,
  ResultadoNomina,
  ResumenViajeNomina,
} from "../types";
import {
  capitalizar,
  formatearEncabezadoRango,
  nombreDiaSemana,
  ordenDiaSemana,
  tarifaPorTiros,
} from "./plantilla";

function esRefrigeradoC(destino: string): boolean {
  const normalizado = normalizarTexto(destino).replace(/\s+/g, " ").trim();

  return normalizado === "refrigerado c";
}

function lineaDetalle(viaje: ResumenViajeNomina): string {
  const dia = nombreDiaSemana(viaje.fecha);

  if (contieneRefrigerado(viaje.destino)) {
    const tiros = viaje.numero_tiros ?? 0;
    const tarifa = tarifaPorTiros(tiros);
    const sufijo = esRefrigeradoC(viaje.destino) ? " - C" : "";

    return `- ${dia} ${tiros} tiros / Tarifa ${tarifa}${sufijo}`;
  }

  return `- ${dia} ${capitalizar(viaje.destino)}`;
}

function compararDetalles(
  a: ResumenViajeNomina,
  b: ResumenViajeNomina,
): number {
  const diferenciaDia = ordenDiaSemana(a.fecha) - ordenDiaSemana(b.fecha);

  if (diferenciaDia !== 0) {
    return diferenciaDia;
  }

  if (a.fecha !== b.fecha) {
    return a.fecha.localeCompare(b.fecha);
  }

  const diferenciaDestino = capitalizar(a.destino).localeCompare(
    capitalizar(b.destino),
    "es",
    { sensitivity: "base" },
  );

  if (diferenciaDestino !== 0) {
    return diferenciaDestino;
  }

  return (a.numero_tiros ?? 0) - (b.numero_tiros ?? 0);
}

function resumenDestinos(viajes: ResumenViajeNomina[]): string {
  const conteos = new Map<string, number>();

  for (const viaje of viajes) {
    const esRefrigerado = contieneRefrigerado(viaje.destino);
    const etiqueta = esRefrigerado
      ? "Refrigerado"
      : capitalizar(viaje.destino);

    conteos.set(etiqueta, (conteos.get(etiqueta) ?? 0) + viaje.viajes);
  }

  return [...conteos.entries()]
    .map(([etiqueta, cantidad]) => ({
      etiqueta:
        etiqueta === "Refrigerado"
          ? cantidad === 1
            ? "Refrigerado"
            : "Refrigerados"
          : etiqueta,
      cantidad,
    }))
    .sort(
      (a, b) =>
        b.cantidad - a.cantidad ||
        a.etiqueta.localeCompare(b.etiqueta, "es", { sensitivity: "base" }),
    )
    .map(({ etiqueta, cantidad }) => `${cantidad} ${etiqueta}`)
    .join(", ");
}

export function generarNomina(
  rango: RangoNomina,
  viajes: ResumenViajeNomina[],
): ResultadoNomina {
  const total = viajes.reduce((suma, viaje) => suma + viaje.viajes, 0);
  const encabezado = [
    "Buen día, esta es la nómina de la semana",
    formatearEncabezadoRango(rango),
  ].join("\n");

  if (total === 0) {
    return {
      texto: `${encabezado}\n\nTotal de viajes: 0`,
      total: 0,
    };
  }

  const porOperador = new Map<string, ResumenViajeNomina[]>();

  for (const viaje of viajes) {
    const grupo = porOperador.get(viaje.operador);

    if (grupo) {
      grupo.push(viaje);
    } else {
      porOperador.set(viaje.operador, [viaje]);
    }
  }

  const bloques = [...porOperador.entries()]
    .sort(([a], [b]) =>
      capitalizar(a).localeCompare(capitalizar(b), "es", {
        sensitivity: "base",
      }),
    )
    .map(([operador, registros]) => {
      const resumen = resumenDestinos(registros);
      const detalles = registros
        .slice()
        .sort(compararDetalles)
        .flatMap((registro) =>
          Array.from({ length: registro.viajes }, () =>
            lineaDetalle(registro),
          ),
        );

      return `*${capitalizar(operador)}:* ${resumen}\n${detalles.join("\n")}`;
    });

  return {
    texto: `${encabezado}\n\n${bloques.join("\n\n")}\n\nTotal de viajes: ${total}`,
    total,
  };
}
