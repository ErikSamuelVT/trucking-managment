"use server";

import { z } from "zod";

import { requireSession } from "@/modules/auth/lib/session";

import { generarNomina } from "../lib/generar-nomina";
import { nominaSchema } from "../schemas/nomina.schema";
import { obtenerResumenNomina } from "../services/nomina.service";
import type { NominaActionResult } from "../types";

export async function generarNominaAction(
  input: unknown,
): Promise<NominaActionResult> {
  await requireSession();

  const parsed = nominaSchema.safeParse(input);

  if (!parsed.success) {
    const errores = z.flattenError(parsed.error);

    return {
      status: "error",
      message:
        errores.formErrors[0] ?? "Selecciona un rango de fechas válido.",
      fieldErrors: errores.fieldErrors,
    };
  }

  try {
    const viajes = await obtenerResumenNomina(parsed.data);
    const { texto, total } = generarNomina(parsed.data, viajes);

    return {
      status: "success",
      message: "Nómina generada correctamente.",
      texto,
      total,
    };
  } catch (error) {
    console.error("Error al generar la nómina:", error);

    return {
      status: "error",
      message: "No fue posible generar la nómina. Intenta de nuevo.",
    };
  }
}
