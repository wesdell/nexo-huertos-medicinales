import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Moon, Settings, Sun } from 'lucide-react';
import { IDIOMAS, useIdioma, type Idioma } from './idioma';
import { elegirTema, useTema, type Tema } from './tema';

/**
 * Rueda de configuración: un botón que abre un panel para elegir el idioma (español, inglés o
 * kichwa) y el tema (claro u oscuro). Ambas elecciones se guardan en el navegador.
 */

// Al cambiar de idioma la app se vuelve a montar; así el panel sigue abierto donde estaba.
let reabrir: string | null = null;

const TEMAS: { valor: Tema; nombre: string; Icono: typeof Sun }[] = [
  { valor: 'claro', nombre: 'Claro', Icono: Sun },
  { valor: 'oscuro', nombre: 'Oscuro', Icono: Moon },
];

const POSICION = {
  derecha: 'right-0',
  izquierda: 'left-0',
} as const;

function Opcion({ nombre, checked, onChange, children }: { nombre: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="presionable relative flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-tierra-300 px-3 font-bold has-[:checked]:border-primary-600 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-700 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-oro">
      <input type="radio" name={nombre} checked={checked} onChange={onChange} className="absolute inset-0 cursor-pointer opacity-0" />
      {children}
    </label>
  );
}

export function Ajustes({
  estrecho = false,
  alinear = 'derecha',
  lugar = 'cabecera',
  className = '',
}: {
  /** Panel más angosto, para el menú lateral del panel (que no debe desbordarse). */
  estrecho?: boolean;
  alinear?: keyof typeof POSICION;
  /** Nombre del lugar donde está la rueda, para volver a abrir la misma tras cambiar de idioma. */
  lugar?: string;
  className?: string;
}) {
  const id = useId();
  const { idioma, setIdioma } = useIdioma();
  const tema = useTema();
  const [abierto, setAbierto] = useState(() => {
    const r = reabrir === lugar;
    if (r) reabrir = null;
    return r;
  });
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  const cambiarIdioma = (i: Idioma) => {
    reabrir = lugar;
    setIdioma(i);
  };

  return (
    <div ref={caja} className={`relative ${className}`}>
      <button
        ref={boton}
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        aria-controls={`${id}-panel`}
        title="Idioma y tema"
        aria-label="Idioma y tema"
        className="presionable flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border-2 border-tierra-300 bg-papel px-2.5 font-bold hover:bg-tierra-100"
      >
        <Settings aria-hidden="true" className={`size-5 shrink-0 transition-transform duration-300 ${abierto ? 'rotate-90' : ''}`} />
      </button>
      {abierto && (
        <div
          id={`${id}-panel`}
          role="group"
          aria-label="Idioma y tema"
          className={`aparecer absolute z-50 ${estrecho ? 'w-60' : 'w-72'} space-y-4 rounded-tarjeta border border-tierra-300 bg-papel p-4 text-left text-luna-800 shadow-flotante ${POSICION[alinear]} top-full mt-2`}
        >
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-bold uppercase tracking-wide text-luna-600">Idioma</legend>
            {(Object.entries(IDIOMAS) as [Idioma, (typeof IDIOMAS)[Idioma]][]).map(([k, v]) => (
              <Opcion key={k} nombre={`${id}-idioma`} checked={idioma === k} onChange={() => cambiarIdioma(k)}>
                <span translate="no" lang={v.lang}>
                  {v.nombre}
                </span>
              </Opcion>
            ))}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-bold uppercase tracking-wide text-luna-600">Tema</legend>
            <div className={`grid gap-2 ${estrecho ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {TEMAS.map(({ valor, nombre, Icono }) => (
                <Opcion key={valor} nombre={`${id}-tema`} checked={tema === valor} onChange={() => elegirTema(valor)}>
                  <Icono aria-hidden="true" className="size-5 shrink-0" />
                  {nombre}
                </Opcion>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}
