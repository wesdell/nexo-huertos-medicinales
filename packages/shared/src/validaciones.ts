/** Mensajes de la cédula: cada regla dice qué revisar y un ejemplo (RNF-002). */
export const MENSAJES_CEDULA = {
  longitud: 'La cédula debe tener 10 dígitos, sin guiones ni espacios, por ejemplo 1710034065.',
  provincia: 'Los dos primeros dígitos de la cédula son la provincia (01 a 24, o 30 si se emitió en el exterior), por ejemplo 1710034065.',
  tercerDigito: 'El tercer dígito de la cédula debe ser del 0 al 5 (cédula de persona), por ejemplo 1710034065.',
  verificador: 'El último dígito de la cédula no coincide: revisa que esté bien escrita, por ejemplo 1710034065.',
} as const;

/**
 * Cédula ecuatoriana (Registro Civil): 10 dígitos, provincia 01–24 (o 30 para las emitidas en el exterior),
 * tercer dígito menor que 6 y dígito verificador por módulo 10. Devuelve el mensaje de la primera regla
 * que no cumple, o `null` si es válida.
 */
export function errorCedula(cedula: string): string | null {
  if (!/^\d{10}$/.test(cedula)) return MENSAJES_CEDULA.longitud;
  const provincia = Number(cedula.slice(0, 2));
  if (!((provincia >= 1 && provincia <= 24) || provincia === 30)) return MENSAJES_CEDULA.provincia;
  if (Number(cedula[2]) >= 6) return MENSAJES_CEDULA.tercerDigito;
  const suma = [...cedula.slice(0, 9)].reduce((s, c, i) => {
    const n = Number(c) * (i % 2 === 0 ? 2 : 1);
    return s + (n > 9 ? n - 9 : n);
  }, 0);
  return (10 - (suma % 10)) % 10 === Number(cedula[9]) ? null : MENSAJES_CEDULA.verificador;
}

export const cedulaValida = (cedula: string) => errorCedula(cedula) === null;

/** Deja solo los dígitos: la cédula y el celular se escriben sin espacios ni guiones. */
export const soloDigitos = (texto: string) => texto.replace(/\D/g, '');

/** Mensajes del celular: cada regla dice qué revisar y un ejemplo (RNF-002). */
export const MENSAJES_CELULAR = {
  formato: 'El celular debe tener 10 dígitos y empezar con 09, por ejemplo 0991234567.',
  fijo: 'Ese número parece un teléfono fijo: escribe un celular que empiece con 09, por ejemplo 0991234567.',
} as const;

/**
 * Celular ecuatoriano en formato nacional: acepta «+593 99 123 4567», «593991234567» o «099-123-4567»
 * y devuelve «0991234567». Lo que no se pueda convertir se devuelve solo con sus dígitos.
 */
export function normalizarCelular(texto: string) {
  const d = texto.replace(/\D/g, '');
  return d.length === 12 && d.startsWith('5939') ? `0${d.slice(3)}` : d;
}

/** Celular ecuatoriano: 09 seguido de 8 dígitos (10 en total), después de normalizarlo. */
export function errorCelular(celular: string): string | null {
  const c = normalizarCelular(celular);
  if (/^09\d{8}$/.test(c)) return null;
  return /^0[2-7]\d{7}$/.test(c) ? MENSAJES_CELULAR.fijo : MENSAJES_CELULAR.formato;
}

export const celularValido = (celular: string) => errorCelular(celular) === null;

/** Ecuador continental e insular, con margen: descarta coordenadas fuera del país. */
export const coordenadasEnEcuador = (lat: number, lng: number) => lat >= -5.1 && lat <= 1.7 && lng >= -92.1 && lng <= -75.1;

/** Altitud de un huerto en Ecuador (msnm): del nivel del mar a la cima del Chimborazo. */
export const altitudValida = (m: number) => Number.isInteger(m) && m >= 0 && m <= 6300;

/** ¿La altitud del huerto está dentro del rango de la planta? Sin rango definido, se acepta. */
export const plantaAptaAltitud = (altitud: number, min: number | null, max: number | null) =>
  (min === null || altitud >= min) && (max === null || altitud <= max);
