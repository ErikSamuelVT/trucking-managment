import type { RangoNomina } from "../types";

export const TEXTO_SIN_RANGO = "No se ha seleccionado un rango de fechas";

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const DIAS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

type PartesFecha = {
  anio: number;
  mes: number;
  dia: number;
};

function partesFecha(fecha: string): PartesFecha {
  const [anio, mes, dia] = fecha.split("-").map(Number);

  return { anio, mes, dia };
}

function fechaUtc(fecha: string): Date {
  const { anio, mes, dia } = partesFecha(fecha);

  return new Date(Date.UTC(anio, mes - 1, dia));
}

/**
 * Encabezado en español con formato inclusivo. No lleva punto final.
 *
 * - Mismo día: Del 10 de octubre del 2026
 * - Mismo mes: Del 10 al 19 de octubre del 2026
 * - Mismo año: Del 27 de octubre al 3 de noviembre del 2026
 * - Entre años: Del 28 de diciembre del 2026 al 3 de enero del 2027
 */
export function formatearEncabezadoRango(rango: RangoNomina): string {
  const inicio = partesFecha(rango.fecha_inicio);
  const fin = partesFecha(rango.fecha_final);
  const mesInicio = MESES[inicio.mes - 1];
  const mesFin = MESES[fin.mes - 1];

  if (
    inicio.anio === fin.anio &&
    inicio.mes === fin.mes &&
    inicio.dia === fin.dia
  ) {
    return `Del ${inicio.dia} de ${mesInicio} del ${inicio.anio}`;
  }

  if (inicio.anio === fin.anio && inicio.mes === fin.mes) {
    return `Del ${inicio.dia} al ${fin.dia} de ${mesInicio} del ${inicio.anio}`;
  }

  if (inicio.anio === fin.anio) {
    return `Del ${inicio.dia} de ${mesInicio} al ${fin.dia} de ${mesFin} del ${inicio.anio}`;
  }

  return `Del ${inicio.dia} de ${mesInicio} del ${inicio.anio} al ${fin.dia} de ${mesFin} del ${fin.anio}`;
}

/** Día de la semana en español, calculado en UTC para evitar desfases. */
export function nombreDiaSemana(fecha: string): string {
  return DIAS[fechaUtc(fecha).getUTCDay()];
}

/** Prioridad Domingo=0 ... Sábado=6. */
export function ordenDiaSemana(fecha: string): number {
  return fechaUtc(fecha).getUTCDay();
}

/** Inicial mayúscula por palabra, conservando acentos. */
export function capitalizar(texto: string): string {
  return texto
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((palabra) => {
      if (!palabra) {
        return palabra;
      }

      const minusculas = palabra.toLocaleLowerCase("es");

      return (
        minusculas.charAt(0).toLocaleUpperCase("es") + minusculas.slice(1)
      );
    })
    .join(" ");
}

/** Tarifa A para 1 o 2 tiros; tarifa B para 3 o más. */
export function tarifaPorTiros(tiros: number): "A" | "B" {
  return tiros > 2 ? "B" : "A";
}
