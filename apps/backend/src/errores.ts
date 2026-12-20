import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

/**
 * Mensajes en español para las reglas de class-validator que no traen un mensaje propio
 * (RNF-002: cada mensaje dice la regla y, si se puede, un ejemplo). El número de la regla
 * se toma del mensaje en inglés que genera class-validator.
 */
const MENSAJES: Record<string, (n?: string) => string> = {
  maxLength: (n) => `Usa como máximo ${n} caracteres.`,
  minLength: (n) => `Usa al menos ${n} caracteres.`,
  isString: () => 'Debe ser un texto.',
  isInt: () => 'Debe ser un número entero, por ejemplo 3.',
  isNumber: () => 'Debe ser un número, por ejemplo 12.5.',
  min: (n) => `El valor mínimo es ${n}.`,
  max: (n) => `El valor máximo es ${n}.`,
  isBoolean: () => 'Debe ser verdadero o falso.',
  isArray: () => 'Debe ser una lista.',
  arrayMinSize: (n) => `Elige al menos ${n}.`,
  arrayMaxSize: (n) => `Elige como máximo ${n}.`,
  isIn: () => 'Elige una de las opciones de la lista.',
  isEnum: () => 'Elige una de las opciones de la lista.',
  isEmail: () => 'Escribe un correo válido, por ejemplo nombre@correo.com.',
  isDateString: () => 'Escribe una fecha válida con el formato AAAA-MM-DD, por ejemplo 2026-12-17.',
  isLatitude: () => 'Marca la ubicación del huerto en el mapa.',
  isLongitude: () => 'Marca la ubicación del huerto en el mapa.',
  matches: () => 'El formato no es válido.',
  isNotEmpty: () => 'Este dato es obligatorio.',
};

/** Reglas de tipo de dato: se informan antes que las de rango o formato. */
const TIPOS = ['isString', 'isInt', 'isNumber', 'isBoolean', 'isArray', 'isDateString'];

/** Un mensaje generado por class-validator empieza con el nombre del campo, en inglés. */
const esMensajePorDefecto = (campo: string, mensaje: string) => mensaje.startsWith(`${campo} `) || mensaje.startsWith('each value');

/**
 * Elige un solo mensaje por campo: primero «es obligatorio» (para que un campo vacío no reciba
 * el mensaje de otra regla), luego el tipo de dato, luego un mensaje propio en español y, si no hay,
 * la regla traducida.
 */
export function mensajeDeCampo(e: ValidationError): string {
  const reglas = Object.entries(e.constraints ?? {});
  const vacio = e.value === undefined || e.value === null || e.value === '';
  const obligatorio = reglas.find(([regla]) => regla === 'isNotEmpty');
  if (vacio && obligatorio) return esMensajePorDefecto(e.property, obligatorio[1]) ? MENSAJES.isNotEmpty() : obligatorio[1];
  // Si el valor ni siquiera es del tipo esperado (por ejemplo «alta» en un número), se dice eso primero.
  const tipo = reglas.find(([regla]) => TIPOS.includes(regla));
  if (tipo) return esMensajePorDefecto(e.property, tipo[1]) ? MENSAJES[tipo[0]]!() : tipo[1];
  const propio = reglas.find(([, m]) => !esMensajePorDefecto(e.property, m));
  if (propio) return propio[1];
  const [regla, mensaje] = reglas[0] ?? [];
  if (!regla) return 'Dato inválido.';
  const n = /(-?\d+(?:\.\d+)?)/.exec(mensaje ?? '')?.[1];
  return MENSAJES[regla]?.(n) ?? 'Dato inválido.';
}

/** Errores de validación con el mismo formato que @nexo/shared: { errores: [{ campo, mensaje }] }. */
export function aErrores(errors: ValidationError[]) {
  return new BadRequestException({ errores: errors.map((e) => ({ campo: e.property, mensaje: mensajeDeCampo(e) })) });
}
