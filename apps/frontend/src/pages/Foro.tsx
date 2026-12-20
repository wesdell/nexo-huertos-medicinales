import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { MENSAJES_ACEPTACION, NOMBRE_CATEGORIA, NOMBRE_ROL, REGLAS_FORO, type Rol } from '@nexo/shared';
import { ChevronLeft, Flag, MessageCircle, ShieldCheck, UserRound } from 'lucide-react';
import { api } from '../api';
import { fechaCorta, useDatos } from '../datos';
import { useEnvio } from '../formulario';
import { useSesion } from '../sesion';
import { ELECCION_REGLA } from './Terminos';
import {
  AreaTexto,
  Banner,
  Boton,
  BotonConfirmar,
  Campo,
  Cargando,
  Casilla,
  Chip,
  Dialogo,
  DialogoMotivo,
  EnlaceBoton,
  Encabezado,
  ResumenErrores,
  Selector,
  Tarjeta,
  useToast,
} from '../ui';

interface Aporte {
  id: string;
  categoria: keyof typeof NOMBRE_CATEGORIA;
  titulo: string | null;
  contenido: string;
  creadoEn: string;
  retirado: boolean;
  motivoRetiro: string | null;
  /** Regla del foro incumplida, desde 1 (HU-058). */
  reglaRetiro: number | null;
  reportes: number;
  autorId: string;
  autor: { nombre: string; rol: Rol; huertos: { nombre: string }[] };
  _count?: { respuestas: number };
  respuestas?: Aporte[];
}

function Autor({ a }: { a: Aporte }) {
  return (
    <p className="text-sm text-luna-600">
      <strong className="text-luna-800">{a.autor.nombre}</strong>
      {a.autor.rol === 'TECNICO_MSP' ? (
        <>
          {' '}
          · <ShieldCheck aria-hidden="true" className="inline size-4" /> {NOMBRE_ROL.TECNICO_MSP}
        </>
      ) : (
        a.autor.huertos[0] && <> · {a.autor.huertos[0].nombre}</>
      )}{' '}
      · {fechaCorta(a.creadoEn)}
    </p>
  );
}

function Cuerpo({ a }: { a: Aporte }) {
  if (a.retirado) {
    const regla = a.reglaRetiro ? REGLAS_FORO[a.reglaRetiro - 1] : undefined;
    return (
      <div className="space-y-1 italic text-luna-600">
        <p>Aporte retirado por moderación.</p>
        {regla && (
          <p>
            Incumple la regla {a.reglaRetiro}: «{regla}»
          </p>
        )}
        {a.motivoRetiro && <p>Motivo: {a.motivoRetiro}</p>}
      </div>
    );
  }
  return <p className="whitespace-pre-line">{a.contenido}</p>;
}

/**
 * Formulario de aporte o respuesta. Las reglas del foro se aceptan una sola vez (HU-058): la casilla
 * aparece solo para una cuenta anterior que aún no las aceptó.
 */
function Publicar({ padreId, onListo }: { padreId?: string; onListo: () => void }) {
  const { yo, recargar } = useSesion();
  const pedirReglas = !yo?.reglasForoAceptadas;
  const { errores, setErrores, enviando, enviar, resumen } = useEnvio();
  const [d, setD] = useState({ categoria: '', titulo: '', contenido: '', aceptaReglas: false });
  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (!padreId && !d.categoria) f.categoria = 'Elige la categoría.';
    if (!padreId && !d.titulo.trim()) f.titulo = 'El título es obligatorio.';
    if (d.contenido.trim().length < 10) f.contenido = 'Escribe al menos 10 caracteres.';
    if (pedirReglas && !d.aceptaReglas) f.aceptaReglas = MENSAJES_ACEPTACION.reglasParaPublicar;
    if (Object.keys(f).length) return setErrores(f);
    await enviar(async () => {
      const { aceptaReglas, ...aporte } = d;
      await api('/foro', {
        body: {
          ...aporte,
          categoria: d.categoria || 'SABERES',
          padreId,
          titulo: padreId ? undefined : d.titulo,
          ...(pedirReglas ? { aceptaReglas } : {}),
        },
      });
      setD({ categoria: '', titulo: '', contenido: '', aceptaReglas: false });
      if (pedirReglas) await recargar();
      onListo();
    });
  }
  return (
    <form onSubmit={alEnviar} noValidate className="space-y-4">
      <ResumenErrores errores={resumen} />
      {!padreId && (
        <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <Selector
            etiqueta="Categoría"
            opciones={NOMBRE_CATEGORIA}
            value={d.categoria}
            error={errores.categoria}
            onChange={(e) => setD({ ...d, categoria: e.target.value })}
          />
          <Campo
            etiqueta="Título"
            value={d.titulo}
            error={errores.titulo}
            maxLength={140}
            onChange={(e) => setD({ ...d, titulo: e.target.value })}
          />
        </div>
      )}
      <AreaTexto
        etiqueta={padreId ? 'Tu respuesta' : 'Tu aporte'}
        value={d.contenido}
        error={errores.contenido}
        maxLength={4000}
        onChange={(e) => setD({ ...d, contenido: e.target.value })}
      />
      {pedirReglas && (
        <Casilla
          etiqueta={
            <>
              Acepto las{' '}
              <Link to="/terminos#reglas-foro" target="_blank" className="font-bold text-primary-700 underline decoration-2">
                reglas de participación del foro
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </Link>
              . Solo te lo pedimos una vez.
            </>
          }
          checked={d.aceptaReglas}
          error={errores.aceptaReglas}
          onChange={(e) => setD({ ...d, aceptaReglas: e.target.checked })}
        />
      )}
      <Boton type="submit" cargando={enviando} textoCargando="Publicando…">
        Publicar
      </Boton>
    </form>
  );
}

/**
 * Ruta base del foro: dentro del panel (`/panel/foro`) se conserva el menú lateral;
 * desde la parte pública, `/foro`.
 */
function useBaseForo() {
  return useLocation().pathname.startsWith('/panel') ? '/panel/foro' : '/foro';
}

/** Foro para compartir prácticas, saberes y sentires. Lectura pública; publican responsables y técnicos. */
export function Foro() {
  const base = useBaseForo();
  const { yo } = useSesion();
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria') ?? '';
  const { datos, cargando, recargar } = useDatos<Aporte[]>(`/foro${categoria ? `?categoria=${categoria}` : ''}`);
  const toast = useToast();
  return (
    <div className="space-y-6">
      <Encabezado titulo="Foro de saberes" texto="Prácticas, saberes y sentires sobre el cultivo y el uso de las plantas medicinales." />
      {/* Las reglas de participación están en Términos y condiciones (/terminos#reglas-foro). */}
      <div className="max-w-4xl">
        <div className="space-y-4">
          <div role="group" aria-label="Categoría" className="flex flex-wrap gap-2">
            {[['', 'Todo'], ...Object.entries(NOMBRE_CATEGORIA)].map(([c, t]) => (
              <button
                key={c}
                onClick={() => setParams(c ? { categoria: c } : {})}
                aria-pressed={categoria === c}
                className={`presionable min-h-11 rounded-full border-2 px-4 font-bold ${categoria === c ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-tierra-300 bg-papel text-luna-600'}`}
              >
                {t}
              </button>
            ))}
          </div>
          {yo ? (
            <Tarjeta className="space-y-3">
              <h2 className="text-xl">Comparte un aporte</h2>
              <Publicar
                onListo={() => {
                  toast('Aporte publicado. ¡Gracias por compartir!');
                  void recargar();
                }}
              />
            </Tarjeta>
          ) : (
            <Banner tipo="info">
              Los responsables de huerto y el personal del MSP pueden publicar.{' '}
              <Link to="/login" state={{ desde: '/foro' }} className="font-bold underline">
                Ingresa
              </Link>{' '}
              para participar.
            </Banner>
          )}
          {cargando && !datos ? (
            <Cargando />
          ) : (
            <ul className="space-y-3">
              {datos?.map((a) => (
                <li key={a.id}>
                  <Tarjeta className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip>{NOMBRE_CATEGORIA[a.categoria]}</Chip>
                    </div>
                    <h2 className="text-xl">
                      <Link to={`${base}/${a.id}`} className="hover:underline">
                        {a.retirado ? 'Aporte retirado' : a.titulo}
                      </Link>
                    </h2>
                    <Autor a={a} />
                    {!a.retirado && <p className="line-clamp-3">{a.contenido}</p>}
                    <Link to={`${base}/${a.id}`} className="inline-flex min-h-11 items-center gap-1.5 font-bold text-primary-700 underline">
                      <MessageCircle aria-hidden="true" className="size-4" />
                      {a._count?.respuestas ?? 0} respuestas
                    </Link>
                  </Tarjeta>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function Hilo() {
  const base = useBaseForo();
  const { id } = useParams();
  const { yo } = useSesion();
  const toast = useToast();
  const { datos: a, cargando, error, recargar } = useDatos<Aporte>(`/foro/${id}`);
  const [retirar, setRetirar] = useState<string | null>(null);
  const [editar, setEditar] = useState<Aporte | null>(null);
  const [ed, setEd] = useState({ titulo: '', contenido: '' });
  const edicion = useEnvio();
  const navegar = useNavigate();
  if (error) return <Banner tipo="error">{error}</Banner>;
  if (cargando && !a) return <Cargando />;
  if (!a) return null;
  const tecnico = yo?.rol === 'TECNICO_MSP';

  async function reportar(aid: string) {
    const r = await api<{ mensaje: string }>(`/foro/${aid}/reportar`, { method: 'POST' });
    toast(r.mensaje);
  }
  async function guardarEdicion() {
    if (ed.contenido.trim().length < 10) return edicion.setErrores({ contenido: 'Escribe al menos 10 caracteres.' });
    await edicion.enviar(async () => {
      await api(`/foro/${editar!.id}`, { method: 'PATCH', body: editar!.titulo === null ? { contenido: ed.contenido } : ed });
      setEditar(null);
      toast('Aporte actualizado.');
      await recargar();
    });
  }
  const acciones = (x: Aporte) =>
    yo &&
    !x.retirado && (
      <div className="flex flex-wrap gap-2">
        {x.autorId === yo.id && (
          <>
            <Boton
              variante="texto"
              className="min-h-11 px-0"
              onClick={() => {
                setEd({ titulo: x.titulo ?? '', contenido: x.contenido });
                edicion.setErrores({});
                setEditar(x);
              }}
            >
              Editar
            </Boton>
            {!x._count?.respuestas && !(x.id === a.id && a.respuestas?.length) && (
              <BotonConfirmar
                titulo="¿Borrar tu aporte?"
                texto="Se borra para todas las personas y no se puede recuperar."
                accion="Borrar aporte"
                onConfirmar={async () => {
                  await api(`/foro/${x.id}`, { method: 'DELETE' });
                  toast('Aporte borrado.');
                  if (x.id === a.id) navegar(base);
                  else await recargar();
                }}
              >
                Borrar
              </BotonConfirmar>
            )}
          </>
        )}
        <Boton variante="texto" className="min-h-11 px-0" onClick={() => void reportar(x.id)}>
          <Flag aria-hidden="true" className="size-4" /> Reportar
        </Boton>
        {tecnico && (
          <Boton variante="texto" className="min-h-11 px-2" onClick={() => setRetirar(x.id)}>
            Retirar
          </Boton>
        )}
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to={base} className="inline-flex min-h-11 items-center gap-1 font-bold text-primary-700 underline">
        <ChevronLeft aria-hidden="true" className="size-4" /> Foro
      </Link>
      <Tarjeta className="space-y-3">
        <Chip>{NOMBRE_CATEGORIA[a.categoria]}</Chip>
        <h1 className="text-3xl">{a.retirado ? 'Aporte retirado' : a.titulo}</h1>
        <Autor a={a} />
        <Cuerpo a={a} />
        {acciones(a)}
      </Tarjeta>
      <h2 className="text-2xl">Respuestas</h2>
      <ul className="space-y-3">
        {a.respuestas?.map((r) => (
          <li key={r.id}>
            <Tarjeta className="space-y-2">
              <Autor a={r} />
              <Cuerpo a={r} />
              {acciones(r)}
            </Tarjeta>
          </li>
        ))}
        {!a.respuestas?.length && <li className="text-luna-600">Aún no hay respuestas.</li>}
      </ul>
      {yo && !a.retirado ? (
        <Tarjeta className="space-y-3">
          <h2 className="text-xl">Responder</h2>
          <Publicar
            padreId={a.id}
            onListo={() => {
              toast('Respuesta publicada.');
              void recargar();
            }}
          />
        </Tarjeta>
      ) : (
        !yo && (
          <EnlaceBoton to="/login" className="pl-4">
            <UserRound aria-hidden="true" className="size-5 shrink-0" />
            Ingresa para responder
          </EnlaceBoton>
        )
      )}
      <Dialogo
        abierto={!!editar}
        titulo="Editar aporte"
        onCerrar={() => setEditar(null)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setEditar(null)} data-foco>
              Cancelar
            </Boton>
            <Boton onClick={() => void guardarEdicion()} cargando={edicion.enviando}>
              Guardar cambios
            </Boton>
          </>
        }
      >
        <ResumenErrores errores={edicion.resumen} />
        {editar?.titulo !== null && (
          <Campo
            etiqueta="Título"
            value={ed.titulo}
            error={edicion.errores.titulo}
            maxLength={140}
            onChange={(e) => setEd({ ...ed, titulo: e.target.value })}
          />
        )}
        <AreaTexto
          etiqueta="Contenido"
          value={ed.contenido}
          error={edicion.errores.contenido}
          rows={6}
          maxLength={4000}
          onChange={(e) => setEd({ ...ed, contenido: e.target.value })}
        />
      </Dialogo>
      <DialogoMotivo
        abierto={!!retirar}
        titulo="Retirar aporte"
        texto="El aporte dejará de verse. La regla y el motivo quedan visibles para todas las personas."
        accion="Retirar"
        eleccion={ELECCION_REGLA}
        onCerrar={() => setRetirar(null)}
        onConfirmar={async (motivo, regla) => {
          await api(`/foro/${retirar}/retirar`, { body: { motivo, regla: Number(regla) } });
          setRetirar(null);
          toast('Aporte retirado.');
          await recargar();
        }}
      />
    </div>
  );
}
