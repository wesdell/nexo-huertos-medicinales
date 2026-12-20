import { citaFuente, FUENTES } from '@nexo/shared';
import { ExternalLink } from 'lucide-react';

/**
 * Fuentes de una planta o de un saber: solo la palabra «Fuente» (o «Fuente 1», «Fuente 2»…), con el
 * mismo tamaño en todas las tarjetas. Cada enlace abre la fuente en otra pestaña; la cita completa
 * queda en el título (al pasar el mouse) y en el nombre accesible para lectores de pantalla.
 */
export function EnlacesFuente({ codigos }: { codigos: string[] }) {
  const conEnlace = codigos.filter((c) => FUENTES[c]?.url);
  if (conEnlace.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 text-sm">
      {conEnlace.map((c, i) => (
        <li key={c}>
          <a
            href={FUENTES[c].url}
            target="_blank"
            rel="noreferrer"
            title={citaFuente(c)}
            className="inline-flex min-h-11 items-center gap-1 font-bold text-primary-700 underline underline-offset-4"
          >
            {conEnlace.length > 1 ? `Fuente ${i + 1}` : 'Fuente'}
            <ExternalLink aria-hidden="true" className="size-3.5" />
            {/* Cita y aviso en nodos aparte para que el traductor los reconozca. */} <span className="sr-only">{citaFuente(c)}</span>{' '}
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
