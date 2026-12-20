import { useCallback, useEffect, useState } from 'react';
import { hoyEcuador } from '@nexo/shared';
import { api, ApiError } from './api';

/** GET simple con estados de carga y error; `recargar` vuelve a pedir. */
export function useDatos<T>(ruta: string | null) {
  const [datos, setDatos] = useState<T>();
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(!!ruta);

  const recargar = useCallback(async () => {
    if (!ruta) return;
    setCargando(true);
    setError('');
    try {
      setDatos(await api<T>(ruta));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Algo salió mal.');
    } finally {
      setCargando(false);
    }
  }, [ruta]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { datos, error, cargando, recargar };
}

/**
 * Fecha de hoy AAAA-MM-DD para los campos de fecha. Usa la hora de Ecuador, la misma que valida la API:
 * con la hora del navegador, alguien fuera de Ecuador recibía «La fecha no puede ser futura» por la noche.
 */
export const hoyLocal = () => hoyEcuador();

/** Formato de fechas y números según el idioma elegido (el kichwa usa el formato de Ecuador). */
export const formato = () => (document.documentElement.lang === 'en' ? 'en' : 'es-EC');

const enKichwa = () => document.documentElement.lang === 'qu';

/**
 * Los navegadores no traen los meses en kichwa de Ecuador (con «qu» los dan en castellano),
 * así que se escriben aquí. Calendario de la educación intercultural bilingüe; por revisar con una persona hablante.
 */
const MESES_KICHWA = ['kulla', 'panchiy', 'pawkar', 'ayriwa', 'aymuray', 'raymi', 'sitwa', 'karwa', 'kuski', 'wayru', 'sasi', 'kapak'];
/** Días de la semana en kichwa, de lunes a domingo. */
export const DIAS_KICHWA = ['killachaw', 'atichaw', 'kuyllurchaw', 'illapachaw', 'chaskachaw', 'kuychichaw', 'intichaw'];

/** Mes en kichwa: «kapak killa». */
export const mesKichwa = (mes0: number) => `${MESES_KICHWA[mes0]} killa`;

/** Partes de una fecha en la hora de Ecuador, para armarla a mano en kichwa. */
function partesEcuador(fecha: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(fecha)
      .map((x) => [x.type, x.value]),
  );
  return { dia: Number(p.day), mes0: Number(p.month) - 1, anio: Number(p.year), hora: `${p.hour}:${p.minute}` };
}

/** 2026-11-09 → 9 nov 2026 (en kichwa: 9 sasi killa 2026) */
export const fechaCorta = (iso: string) => {
  const fecha = new Date(`${iso.slice(0, 10)}T12:00:00`);
  if (enKichwa()) return `${fecha.getDate()} ${mesKichwa(fecha.getMonth())} ${fecha.getFullYear()}`;
  return fecha.toLocaleDateString(formato(), { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Fecha y hora de un instante (ISO con hora) en hora de Ecuador: 17 dic 2026, 21:40 */
export const fechaHora = (iso: string, conHora = true) => {
  if (enKichwa()) {
    const p = partesEcuador(new Date(iso));
    return `${p.dia} ${mesKichwa(p.mes0)} ${p.anio}${conHora ? `, ${p.hora}` : ''}`;
  }
  return new Date(iso).toLocaleString(formato(), {
    timeZone: 'America/Guayaquil',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(conHora ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

/** Título del calendario con mayúscula inicial: «Diciembre de 2026», «December 2026» o, en kichwa, «Kapak killa 2026». */
export const mesAnio = (anio: number, mes0: number) => {
  const t = enKichwa()
    ? `${mesKichwa(mes0)} ${anio}`
    : new Date(anio, mes0, 1).toLocaleDateString(formato(), { month: 'long', year: 'numeric' });
  return t.charAt(0).toLocaleUpperCase(formato()) + t.slice(1);
};

/** «1 de diciembre» o, en kichwa, «1 kapak killa». */
export const diaMes = (iso: string) => {
  const fecha = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return enKichwa()
    ? `${fecha.getDate()} ${mesKichwa(fecha.getMonth())}`
    : fecha.toLocaleDateString(formato(), { day: 'numeric', month: 'long' });
};

export const numero = (n: number) => n.toLocaleString(formato());

export interface PlantaCatalogo {
  id: string;
  nombreComun: string;
  nombreCientifico: string;
  otrosNombres: string[];
  fuentes: string[];
  familiaBotanica: string | null;
  altitudMin: number | null;
  altitudMax: number | null;
  provincias: string[];
  ciclo: 'CORTO' | 'LARGO';
  cualidad: 'CALIENTE' | 'FRIA';
  usosMedicinales: string;
  parteUsada: string | null;
  dosificacion: string | null;
  contraindicaciones: string | null;
  fotoUrl: string | null;
  apta?: boolean | null;
}

export interface Provincia {
  id: number;
  nombre: string;
  region: string;
  parroquias: { id: number; nombre: string }[];
}
