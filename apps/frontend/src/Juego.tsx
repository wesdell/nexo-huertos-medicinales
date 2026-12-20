import { useEffect, useState, type ReactNode } from 'react';
import {
  Brush,
  Droplets,
  Hand,
  HeartHandshake,
  Lightbulb,
  Package,
  Rows3,
  Scissors,
  Shovel,
  ShowerHead,
  Signpost,
  Sparkles,
  Sprout,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import {
  ETAPAS,
  NOMBRE_FASE,
  PASO_POR_TIPO,
  PASOS,
  estadoPasos,
  huertoVirtual,
  type Etapa,
  type Paso,
  type TipoActividad,
} from '@nexo/shared';

type Efecto = 'tierra' | 'agua' | 'semilla' | 'brillo' | 'hoja' | 'aire' | 'caja';

/** Cada paso del ciclo es una herramienta del juego. */
export const HERRAMIENTAS: Record<TipoActividad, { nombre: string; Icono: LucideIcon; efecto: Efecto }> = {
  PREPARACION_TIERRA: { nombre: 'Azadón', Icono: Shovel, efecto: 'tierra' },
  ESTRUCTURA_SIEMBRA: { nombre: 'Surcos', Icono: Rows3, efecto: 'tierra' },
  RITUAL_SIEMBRA: { nombre: 'Ofrenda', Icono: Sparkles, efecto: 'brillo' },
  SIEMBRA: { nombre: 'Semillas', Icono: Sprout, efecto: 'semilla' },
  SENALETICA: { nombre: 'Letrero', Icono: Signpost, efecto: 'hoja' },
  CUIDADO_CRECIMIENTO: { nombre: 'Deshierbe', Icono: Hand, efecto: 'hoja' },
  RIEGO: { nombre: 'Regadera', Icono: Droplets, efecto: 'agua' },
  BANO_PREVIO_COSECHA: { nombre: 'Baño', Icono: ShowerHead, efecto: 'agua' },
  RITUAL_GRATITUD: { nombre: 'Gratitud', Icono: HeartHandshake, efecto: 'brillo' },
  COSECHA: { nombre: 'Tijeras', Icono: Scissors, efecto: 'hoja' },
  LIMPIEZA: { nombre: 'Limpiar', Icono: Brush, efecto: 'hoja' },
  SECADO: { nombre: 'Secar', Icono: Wind, efecto: 'aire' },
  EMPAQUETADO: { nombre: 'Empacar', Icono: Package, efecto: 'caja' },
};

export interface ParcelaJuego {
  id: string;
  nombre: string;
  etapa: Etapa;
  siguiente: TipoActividad | null;
  repetibles: TipoActividad[];
}

export type Resultado = { tipo: 'bien'; paso: Paso; parcela: ParcelaJuego } | { tipo: 'aun-no'; paso: Paso | null; parcela: ParcelaJuego };

/** Parcela dibujada: la planta en su etapa y la animación de la última herramienta usada. */
function Parcela({
  p,
  elegida,
  efecto,
  onElegir,
}: {
  p: ParcelaJuego;
  elegida: boolean;
  efecto: { clave: number; tipo: TipoActividad } | null;
  onElegir: () => void;
}) {
  const H = efecto ? HERRAMIENTAS[efecto.tipo] : null;
  return (
    <button
      type="button"
      onClick={onElegir}
      aria-pressed={elegida}
      className={`presionable relative flex w-full flex-col items-center overflow-hidden rounded-tarjeta border-4 bg-gradient-to-b from-info-100 to-tierra-100 p-3 text-center ${
        elegida ? 'border-primary-600' : 'border-transparent hover:border-tierra-300'
      }`}
    >
      <img src={`/etapas/${p.etapa.recurso}`} alt="" key={p.etapa.nivel} className="mecer brotar aspect-square w-full max-w-40" />
      {H && (
        <span key={efecto!.clave} aria-hidden="true" className={`efecto efecto-${H.efecto}`}>
          <H.Icono className="size-12" />
          {H.efecto === 'agua' &&
            Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="gota" style={{ left: `${20 + i * 12}%`, animationDelay: `${i * 70}ms` }} />
            ))}
        </span>
      )}
      <span className="mt-2 font-display text-lg font-extrabold">{p.nombre}</span>
      <span className="text-sm text-luna-600">
        Etapa {p.etapa.nivel}: {p.etapa.nombre}
      </span>
    </button>
  );
}

/**
 * Huerto interactivo: se elige una parcela y luego la herramienta del paso que corresponde.
 * La herramienta correcta anima la planta; una que todavía no toca explica qué hacer primero.
 * Funciona con toque, ratón y teclado (parcelas y herramientas son botones).
 */
export function HuertoJuego({
  parcelas,
  onResultado,
  pista = 2,
  marco = (p) => p,
}: {
  parcelas: ParcelaJuego[];
  onResultado: (r: Resultado) => void;
  /** Tras cuántos intentos fallidos se resalta la herramienta correcta. */
  pista?: number;
  /** Envuelve solo las parcelas, por ejemplo en el dibujo del huerto real (HU-059); las herramientas quedan fuera. */
  marco?: (parcelas: ReactNode) => ReactNode;
}) {
  const [elegida, setElegida] = useState(parcelas[0]?.id ?? '');
  const [efecto, setEfecto] = useState<{ parcela: string; clave: number; tipo: TipoActividad } | null>(null);
  const [fallos, setFallos] = useState(0);
  const [aviso, setAviso] = useState('');
  const parcela = parcelas.find((p) => p.id === elegida) ?? parcelas[0];
  useEffect(() => {
    if (!parcelas.some((p) => p.id === elegida) && parcelas[0]) setElegida(parcelas[0].id);
  }, [parcelas, elegida]);
  useEffect(() => setFallos(0), [elegida, parcela?.siguiente]);
  if (!parcela) return null;

  function usar(tipo: TipoActividad) {
    const p = parcela!;
    const vale = p.siguiente === tipo || p.repetibles.includes(tipo);
    if (vale) {
      setEfecto({ parcela: p.id, clave: Date.now(), tipo });
      setFallos(0);
      setAviso(`${HERRAMIENTAS[tipo].nombre}: ${PASO_POR_TIPO[tipo].nombre} en ${p.nombre}.`);
      onResultado({ tipo: 'bien', paso: PASO_POR_TIPO[tipo], parcela: p });
    } else {
      setFallos((f) => f + 1);
      const sig = p.siguiente ? PASO_POR_TIPO[p.siguiente] : null;
      setAviso(sig ? `Todavía no. Ahora toca: ${sig.nombre}.` : 'Este ciclo ya terminó.');
      onResultado({ tipo: 'aun-no', paso: sig, parcela: p });
    }
  }

  return (
    <div className="space-y-4">
      {marco(
        <ul
          className={`grid gap-3 ${parcelas.length > 1 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'mx-auto max-w-xs'}`}
          aria-label="Parcelas del huerto"
        >
          {parcelas.map((p) => (
            <li key={p.id}>
              <Parcela
                p={p}
                elegida={p.id === parcela.id && parcelas.length > 1}
                efecto={efecto?.parcela === p.id ? efecto : null}
                onElegir={() => setElegida(p.id)}
              />
            </li>
          ))}
        </ul>,
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {aviso}
      </p>
      <fieldset>
        <legend className="mb-2 font-bold">
          Herramientas para <span className="text-primary-700">{parcela.nombre}</span>
        </legend>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {PASOS.map(({ tipo }) => {
            const { nombre, Icono } = HERRAMIENTAS[tipo];
            const resaltar = fallos >= pista && parcela.siguiente === tipo;
            return (
              <li key={tipo}>
                <button
                  type="button"
                  onClick={() => usar(tipo)}
                  disabled={!parcela.siguiente && !parcela.repetibles.length}
                  className={`presionable flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-papel px-1 py-2 text-xs font-bold disabled:opacity-50 sm:text-sm ${
                    resaltar ? 'pulso border-primary-600 text-primary-700' : 'border-tierra-300 text-luna-800 hover:border-luna-800'
                  }`}
                >
                  <Icono aria-hidden="true" className="size-7" />
                  {nombre}
                  {resaltar && <span className="sr-only"> (pista: esta es la que toca)</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </div>
  );
}

/** Pista de saber ancestral para un paso: cuándo hacerlo y la fase lunar recomendada. */
export function PistaPaso({ paso }: { paso: Paso }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-aviso-100 p-4">
      <Lightbulb aria-hidden="true" className="size-6 shrink-0 text-aviso-800" />
      <div className="space-y-1">
        <p className="font-bold">
          Paso {paso.orden} de 13: {paso.nombre}
        </p>
        <p>{paso.cuando}</p>
        <p className="text-sm text-luna-600">{paso.como[0]}</p>
        {paso.fases && <p className="text-sm text-luna-600">Fase lunar: {paso.fases.map((f) => NOMBRE_FASE[f]).join(', ')}.</p>}
      </div>
    </div>
  );
}

/** Parcela de práctica a partir de los pasos ya hechos (sin datos del servidor). */
export function parcelaPractica(id: string, nombre: string, hechos: TipoActividad[]): ParcelaJuego {
  const e = estadoPasos(hechos);
  const etapa =
    huertoVirtual(
      [id],
      hechos.map((tipo) => ({ tipo, plantaId: id })),
    ).plantas[0]?.etapa ?? ETAPAS[0];
  return { id, nombre, etapa, siguiente: e.siguiente?.tipo ?? null, repetibles: e.repetibles.map((p) => p.tipo) };
}
