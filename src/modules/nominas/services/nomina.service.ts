import "server-only";

import { createSupabaseSessionClient } from "@/lib/supabase/server";

import type { RangoNomina, ResumenViajeNomina } from "../types";

type FilaResumenNomina = {
  operador: string;
  destino: string;
  fecha: string;
  numero_tiros: number | string | null;
  viajes: number | string;
};

export async function obtenerResumenNomina(
  rango: RangoNomina,
): Promise<ResumenViajeNomina[]> {
  const supabase = await createSupabaseSessionClient();

  const { data, error } = await supabase.rpc("fn_resumen_nomina", {
    p_inicio: rango.fecha_inicio,
    p_fin: rango.fecha_final,
  });

  if (error) {
    throw new Error(`No fue posible generar la nómina: ${error.message}`);
  }

  return ((data ?? []) as FilaResumenNomina[]).map((fila) => ({
    operador: fila.operador,
    destino: fila.destino,
    fecha: fila.fecha,
    numero_tiros:
      fila.numero_tiros === null ? null : Number(fila.numero_tiros),
    viajes: Number(fila.viajes),
  }));
}
