import { useState } from 'react';
import { Link } from 'react-router';
import { cicloTerminado, PASOS, type TipoActividad } from '@nexo/shared';
import { Award, RotateCcw } from 'lucide-react';
import { HuertoJuego, parcelaPractica, PistaPaso, type Resultado } from '../Juego';
import { BarraProgreso, Boton, EnlaceBoton, Encabezado, Tarjeta } from '../ui';

const PLANTAS = [
  { id: 'manzanilla', nombre: 'Manzanilla', texto: 'Planta caliente de ciclo corto' },
  { id: 'toronjil', nombre: 'Toronjil', texto: 'Planta fresca, calma los nervios' },
  { id: 'ataco', nombre: 'Ataco', texto: 'Da color a la horchata lojana' },
];

/**
 * Juego de práctica (sin cuenta): un ciclo completo de una planta medicinal en 13 pasos.
 * Se aprende el orden de los lineamientos del MSP; no hay azar ni premios, solo el resultado del propio aprendizaje.
 */
export function Jugar() {
  const [planta, setPlanta] = useState(PLANTAS[0]);
  const [hechos, setHechos] = useState<TipoActividad[]>([]);
  const [aLaPrimera, setALaPrimera] = useState(0);
  const [fallado, setFallado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const obligatorios = hechos.filter((t, i) => hechos.indexOf(t) === i).length;
  const terminado = cicloTerminado(hechos);

  function reiniciar(p = planta) {
    setPlanta(p);
    setHechos([]);
    setALaPrimera(0);
    setFallado(false);
    setResultado(null);
  }

  function alUsar(r: Resultado) {
    setResultado(r);
    if (r.tipo === 'aun-no') return setFallado(true);
    const nuevo = !hechos.includes(r.paso.tipo);
    setHechos([...hechos, r.paso.tipo]);
    if (nuevo) {
      if (!fallado) setALaPrimera((n) => n + 1);
      setFallado(false);
    }
  }

  return (
    <div className="space-y-6">
      <Encabezado
        titulo="Juega y aprende el huerto"
        texto="Cuida una planta medicinal desde la tierra hasta el paquete. Elige la herramienta de cada paso en el orden de los saberes ancestrales y del MSP."
      />
      <Tarjeta className="space-y-3">
        <h2 className="text-xl">Elige tu planta</h2>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Planta del juego">
          {PLANTAS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={planta.id === p.id}
              onClick={() => reiniciar(p)}
              className={`presionable rounded-2xl border-2 p-3 text-left ${planta.id === p.id ? 'border-primary-600 bg-primary-50' : 'border-tierra-300 bg-white hover:border-luna-800'}`}
            >
              <span className="block font-bold">{p.nombre}</span>
              <span className="text-sm text-luna-600">{p.texto}</span>
            </button>
          ))}
        </div>
      </Tarjeta>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Tarjeta className="space-y-4">
          <BarraProgreso
            valor={Math.round((obligatorios / PASOS.length) * 100)}
            etiqueta={`Paso ${Math.min(obligatorios + 1, PASOS.length)} de ${PASOS.length}`}
          />
          <HuertoJuego parcelas={[parcelaPractica(planta.id, planta.nombre, hechos)]} onResultado={alUsar} />
        </Tarjeta>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
          {terminado ? (
            <Tarjeta className="space-y-3 text-center">
              <Award aria-hidden="true" className="mx-auto size-12 text-primary-700" />
              <h2 className="text-2xl">Ciclo completo</h2>
              <p>
                {planta.nombre} quedó seca, etiquetada y lista para compartir. Hiciste <strong>{aLaPrimera} de 13</strong> pasos a la
                primera.
              </p>
              <div className="flex flex-col gap-2">
                <Boton onClick={() => reiniciar()}>
                  <RotateCcw aria-hidden="true" className="size-5" />
                  Jugar otra vez
                </Boton>
                <EnlaceBoton to="/solicitar" variante="secundario">
                  Solicitar un huerto real
                </EnlaceBoton>
              </div>
            </Tarjeta>
          ) : resultado?.tipo === 'aun-no' && resultado.paso ? (
            <PistaPaso paso={resultado.paso} />
          ) : resultado?.tipo === 'bien' ? (
            <Tarjeta className="aparecer space-y-2">
              <h2 className="text-xl">Bien hecho: {resultado.paso.nombre}</h2>
              <p className="text-luna-600">{resultado.paso.como[0]}</p>
              {resultado.paso.repetible && <p className="text-sm">El cuidado y el riego se repiten mientras la planta crece.</p>}
            </Tarjeta>
          ) : (
            <Tarjeta className="space-y-2">
              <h2 className="text-xl">Cómo se juega</h2>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Mira la etapa de tu planta.</li>
                <li>Toca la herramienta del paso que sigue.</li>
                <li>Si no es la que toca, te explicamos por qué y cuándo se hace.</li>
              </ol>
              <p className="text-sm text-luna-600">
                Los pasos vienen de los{' '}
                <Link to="/saberes" className="font-bold underline">
                  saberes del huerto
                </Link>
                .
              </p>
            </Tarjeta>
          )}
        </aside>
      </div>
    </div>
  );
}
