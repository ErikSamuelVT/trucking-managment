export type EstadisticaFila = {
  etiqueta: string;
  viajes: number;
  porcentaje: number;
};

export type EstadisticasKpis = {
  total_viajes: number;
  total_destinos: number;
  total_operadores: number;
  total_unidades: number;
};

export type EstadisticaKilometrosFila = {
  etiqueta: string;
  viajes: number;
  km: number;
};

export type EstadisticasRangoFechas = {
  inicio: string | null;
  fin: string | null;
};

export type EstadisticasFiltrosKm = {
  operador: EstadisticasRangoFechas;
  unidad: EstadisticasRangoFechas;
};

export type EstadisticasPayload = {
  kpis: EstadisticasKpis;
  viajes_por_destino: EstadisticaFila[];
  viajes_por_operador: EstadisticaFila[];
  viajes_por_unidad: EstadisticaFila[];
  viajes_por_tiros: EstadisticaFila[];
  kilometros_por_operador: EstadisticaKilometrosFila[];
  kilometros_por_unidad: EstadisticaKilometrosFila[];
};

export type EstadisticasActionResult = {
  status: "success" | "error";
  message: string;
  payload?: EstadisticasPayload;
};

export type EstadisticasCache = {
  guardadoEn: number;
  filtros: EstadisticasFiltrosKm;
  payload: EstadisticasPayload;
};
