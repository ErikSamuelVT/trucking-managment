"use server";

import { requireSession } from "@/modules/auth/lib/session";

import { obtenerEstadisticas } from "../services/estadisticas.service";
import type { EstadisticasActionResult } from "../types";

export async function obtenerEstadisticasAction(): Promise<EstadisticasActionResult> {
  await requireSession();

  try {
    const payload = await obtenerEstadisticas();

    return {
      status: "success",
      message: "Estadísticas actualizadas correctamente.",
      payload,
    };
  } catch (error) {
    console.error("Error al calcular las estadísticas:", error);

    return {
      status: "error",
      message:
        "No fue posible calcular las estadísticas. Intenta de nuevo.",
    };
  }
}
