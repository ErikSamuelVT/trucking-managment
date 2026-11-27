export type RangoNomina = {
  fecha_inicio: string;
  fecha_final: string;
};

export type ResumenViajeNomina = {
  operador: string;
  destino: string;
  fecha: string;
  numero_tiros: number | null;
  viajes: number;
};

export type ResultadoNomina = {
  texto: string;
  total: number;
};

export type NominaFieldErrors = Record<string, string[] | undefined>;

export type NominaActionResult = {
  status: "success" | "error";
  message: string;
  fieldErrors?: NominaFieldErrors;
  texto?: string;
  total?: number;
};
