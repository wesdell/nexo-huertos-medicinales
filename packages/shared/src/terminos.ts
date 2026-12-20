/**
 * Términos y condiciones y reglas del foro (HU-057 y HU-058).
 * La versión vigente se guarda con cada aceptación: al publicar una versión nueva,
 * cada cuenta debe aceptarla otra vez antes de seguir usando el panel.
 */
export const VERSION_TERMINOS = '2026-12-19';

/** Mensajes de aceptación, iguales en la interfaz y en la API. */
export const MENSAJES_ACEPTACION = {
  terminos: 'Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.',
  reglasForo: 'Marca la casilla para aceptar las reglas de participación del foro: sin ella no se puede continuar.',
  reglasParaPublicar: 'Acepta las reglas del foro para publicar.',
  terminosPendientes: 'Acepta los términos y condiciones para continuar.',
} as const;

/** La cuenta debe aceptar los términos si nunca lo hizo o si aceptó una versión anterior. */
export function debeAceptarTerminos(versionAceptada: string | null | undefined): boolean {
  return versionAceptada !== VERSION_TERMINOS;
}
