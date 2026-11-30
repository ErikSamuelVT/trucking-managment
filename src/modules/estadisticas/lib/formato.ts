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

const FORMATEADOR_ENTERO = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 0,
});

export function formatearNumero(valor: number): string {
  return FORMATEADOR_ENTERO.format(valor);
}

export function formatearPorcentaje(valor: number): string {
  return `${valor.toFixed(1)}%`;
}

export function formatearKilometros(valor: number): string {
  return `${FORMATEADOR_ENTERO.format(valor)} km`;
}
