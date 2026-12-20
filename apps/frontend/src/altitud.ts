import { useEffect, useState } from 'react';

/**
 * Altitud de un punto a partir de sus coordenadas, con el servicio de elevación de Open-Meteo
 * (modelo digital de elevación Copernicus de 90 m, gratuito y sin clave). Solo se envían la latitud y
 * la longitud del punto, nunca datos de la persona. Si no hay conexión o el servicio falla, devuelve
 * `null` y el campo queda para escribirlo a mano.
 */
export const SERVICIO_ELEVACION = 'https://api.open-meteo.com/v1/elevation';

export async function consultarAltitud(lat: number, lng: number, signal?: AbortSignal): Promise<number | null> {
  try {
    const url = `${SERVICIO_ELEVACION}?latitude=${lat.toFixed(5)}&longitude=${lng.toFixed(5)}`;
    const r = await fetch(url, { signal });
    if (!r.ok) return null;
    const { elevation } = (await r.json()) as { elevation?: number[] };
    const m = elevation?.[0];
    return typeof m === 'number' && Number.isFinite(m) ? Math.round(m) : null;
  } catch {
    return null;
  }
}

export type EstadoAltitud = 'inactivo' | 'calculando' | 'calculada' | 'error';

/**
 * Calcula la altitud cada vez que cambia el punto, medio segundo después del último cambio (para no
 * consultar mientras se escriben las coordenadas). No hace nada si la persona escribió la altitud a mano.
 */
export function useAltitudAutomatica(
  latitud: string,
  longitud: string,
  manual: boolean,
  alCalcular: (metros: number) => void,
): EstadoAltitud {
  const [estado, setEstado] = useState<EstadoAltitud>('inactivo');
  useEffect(() => {
    const lat = Number(latitud);
    const lng = Number(longitud);
    if (manual || !latitud || !longitud || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setEstado('inactivo');
      return;
    }
    const control = new AbortController();
    const espera = setTimeout(async () => {
      setEstado('calculando');
      const m = await consultarAltitud(lat, lng, control.signal);
      if (control.signal.aborted) return;
      if (m === null) setEstado('error');
      else {
        alCalcular(m);
        setEstado('calculada');
      }
    }, 500);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
    // alCalcular cambia en cada render: el cálculo depende solo del punto y del modo manual.
  }, [latitud, longitud, manual]);
  return estado;
}

export const AYUDA_ALTITUD: Record<EstadoAltitud, string | undefined> = {
  inactivo: undefined,
  calculando: 'Calculando la altitud del punto…',
  calculada: 'Calculada según el punto del mapa. Puedes corregirla.',
  error: 'No se pudo calcular la altitud. Escríbela a mano.',
};
