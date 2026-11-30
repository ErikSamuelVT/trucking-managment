import { z } from "zod";

export const MENSAJE_RANGO_INVERTIDO =
  "La fecha final no puede ser anterior a la fecha de inicio.";

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function esFechaValida(valor: string): boolean {
  if (!FECHA_REGEX.test(valor)) {
    return false;
  }

  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);

  return (
    fecha.getFullYear() === anio &&
    fecha.getMonth() === mes - 1 &&
    fecha.getDate() === dia
  );
}

function fechaObligatoria(nombre: string) {
  return z
    .string({ error: `La ${nombre} es obligatoria.` })
    .trim()
    .min(1, { error: `La ${nombre} es obligatoria.` })
    .refine((valor) => valor.length === 0 || esFechaValida(valor), {
      error: `Selecciona una ${nombre} válida.`,
    });
}

export const nominaSchema = z
  .object({
    fecha_inicio: fechaObligatoria("fecha de inicio"),
    fecha_final: fechaObligatoria("fecha final"),
  })
  .superRefine((data, ctx) => {
    if (
      !esFechaValida(data.fecha_inicio) ||
      !esFechaValida(data.fecha_final)
    ) {
      return;
    }

    if (data.fecha_final < data.fecha_inicio) {
      ctx.addIssue({
        code: "custom",
        message: MENSAJE_RANGO_INVERTIDO,
      });
    }
  });

export type NominaInput = z.input<typeof nominaSchema>;
export type NominaValues = z.output<typeof nominaSchema>;
