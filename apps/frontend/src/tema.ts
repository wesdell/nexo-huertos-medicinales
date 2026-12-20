import { useSyncExternalStore } from 'react';

/**
 * Tema de la interfaz: claro u oscuro. Se guarda en el navegador y se aplica con `data-tema` en
 * <html>; los colores de cada tema están en `styles.css`. Sin elección guardada se sigue la
 * preferencia del sistema operativo.
 */
export type Tema = 'claro' | 'oscuro';

const CLAVE = 'nexo.tema';
const COLOR_BARRA: Record<Tema, string> = { claro: '#fbf6ee', oscuro: '#14110d' };
const avisar = new Set<() => void>();

function guardado(): Tema | null {
  try {
    const t = localStorage.getItem(CLAVE);
    return t === 'claro' || t === 'oscuro' ? t : null;
  } catch {
    return null;
  }
}

let actual: Tema = guardado() ?? (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');

function aplicar(t: Tema) {
  document.documentElement.dataset.tema = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLOR_BARRA[t]);
}

/** Se llama una vez antes de dibujar la app para que no parpadee el tema claro. */
export const aplicarTemaInicial = () => aplicar(actual);

export function elegirTema(t: Tema) {
  actual = t;
  aplicar(t);
  try {
    localStorage.setItem(CLAVE, t);
  } catch {
    // Sin almacenamiento (modo privado): el tema dura esta visita.
  }
  avisar.forEach((f) => f());
}

export function useTema(): Tema {
  return useSyncExternalStore(
    (f) => {
      avisar.add(f);
      return () => avisar.delete(f);
    },
    () => actual,
  );
}
