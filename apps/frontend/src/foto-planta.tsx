import { Leaf } from 'lucide-react';
import { FOTOS_PLANTAS } from './fotos-plantas';

/**
 * Foto de una planta del catálogo. Usa la foto que subió el MSP si existe; si no, la foto libre de
 * Wikimedia Commons que viene con la aplicación (`public/plantas/`, créditos en `fotos-plantas.ts`
 * y en `docs/creditos-de-imagenes.md`). Sin ninguna de las dos se muestra el ícono de hoja.
 */
export function fotoDePlanta(p: { nombreCientifico: string; fotoUrl?: string | null }) {
  if (p.fotoUrl) return { src: p.fotoUrl, credito: undefined };
  const f = FOTOS_PLANTAS[p.nombreCientifico];
  return f ? { src: `/plantas/${f.archivo}`, credito: f } : undefined;
}

export function FotoPlanta({
  planta,
  ficha = false,
}: {
  planta: { nombreComun: string; nombreCientifico: string; fotoUrl?: string | null };
  /** En la ficha la foto es más alta y lleva el crédito del autor y la licencia. */
  ficha?: boolean;
}) {
  const foto = fotoDePlanta(planta);
  const alto = ficha ? 'aspect-[4/3] max-h-96' : 'aspect-[4/3]';
  if (!foto)
    return (
      <div
        role="img"
        aria-label={`Sin foto de ${planta.nombreComun}`}
        className={`grid w-full place-items-center rounded-2xl bg-tierra-100 text-luna-600 ${alto}`}
      >
        <Leaf aria-hidden="true" className="size-12" />
      </div>
    );
  return (
    <figure className="space-y-1">
      <img
        src={foto.src}
        alt={`Foto de ${planta.nombreComun} (${planta.nombreCientifico})`}
        loading={ficha ? 'eager' : 'lazy'}
        decoding="async"
        className={`w-full rounded-2xl bg-tierra-100 object-cover ${alto}`}
      />
      {ficha && foto.credito && (
        <figcaption className="text-sm text-luna-600">
          Foto: <span translate="no">{foto.credito.autor}</span> ·{' '}
          <a
            href={foto.credito.licenciaUrl}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-primary-700 underline"
            translate="no"
          >
            {foto.credito.licencia}
          </a>{' '}
          ·{' '}
          <a href={foto.credito.fuente} target="_blank" rel="noreferrer" className="font-bold text-primary-700 underline">
            Ver en Wikimedia Commons
          </a>
        </figcaption>
      )}
    </figure>
  );
}
