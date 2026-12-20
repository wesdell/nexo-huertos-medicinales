/**
 * Fechas del calendario del huerto. Todas se expresan en la hora de Ecuador continental (UTC−5, sin horario de verano),
 * para que la interfaz y la API coincidan en qué día es «hoy» aunque el navegador o el servidor estén en otra zona horaria.
 */

/** Desfase de Ecuador continental respecto a UTC, en milisegundos. */
const DESFASE_ECUADOR_MS = -5 * 3_600_000;

/** Fecha de hoy en Ecuador en formato AAAA-MM-DD. */
export function hoyEcuador(ahora: Date = new Date()): string {
  return new Date(ahora.getTime() + DESFASE_ECUADOR_MS).toISOString().slice(0, 10);
}
