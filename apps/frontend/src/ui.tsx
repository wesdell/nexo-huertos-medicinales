import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Link, NavLink } from 'react-router';
import { normalizarCelular, soloDigitos } from '@nexo/shared';
import { AlertCircle, CheckCircle2, ChevronDown, Info, Sprout, TriangleAlert, XCircle, type LucideIcon } from 'lucide-react';

// Componentes base. Alto mínimo 44 px, foco visible y estados con texto e icono (nunca solo color).
// El verde de acción aparece solo en lo que se puede tocar.

type Variante = 'primario' | 'secundario' | 'texto';
const VARIANTES: Record<Variante, string> = {
  primario: 'bg-primary-600 text-white shadow-sm hover:bg-primary-800 disabled:bg-tierra-300 disabled:text-luna-600 disabled:shadow-none',
  secundario: 'border-2 border-luna-800 bg-papel text-luna-800 hover:bg-tierra-100 disabled:border-tierra-300 disabled:text-luna-600',
  texto: 'text-primary-700 underline decoration-2 hover:decoration-primary-600',
};
const BASE_BOTON =
  'presionable inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold disabled:cursor-not-allowed';

export function Boton({
  variante = 'primario',
  cargando,
  textoCargando = 'Guardando…',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  cargando?: boolean;
  textoCargando?: string;
}) {
  return (
    <button
      {...props}
      disabled={props.disabled || cargando}
      aria-busy={cargando || undefined}
      className={`${BASE_BOTON} ${VARIANTES[variante]} ${className}`}
    >
      {cargando ? textoCargando : children}
    </button>
  );
}

export function EnlaceBoton({
  to,
  variante = 'primario',
  className = '',
  children,
  state,
}: {
  to: string;
  variante?: Variante;
  className?: string;
  children: ReactNode;
  state?: unknown;
}) {
  return (
    <Link to={to} state={state} className={`${BASE_BOTON} ${VARIANTES[variante]} ${className}`}>
      {children}
    </Link>
  );
}

interface PropsCampo {
  etiqueta: string;
  error?: string;
  ayuda?: string;
}

function MensajeError({ id, texto }: { id: string; texto: string }) {
  return (
    <p id={id} className="flex items-start gap-1.5 text-sm font-semibold text-error-800">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {texto}
    </p>
  );
}

function Envoltura({ id, etiqueta, error, ayuda, accion, children }: PropsCampo & { id: string; children: ReactNode; accion?: ReactNode }) {
  const avisos = (
    <>
      {/* La ayuda va debajo del campo: así los campos de una misma fila quedan alineados aunque solo uno la tenga. */}
      {ayuda && (
        <p id={`${id}-ayuda`} className="text-sm text-luna-600">
          {ayuda}
        </p>
      )}
      {error && <MensajeError id={`${id}-error`} texto={error} />}
    </>
  );
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {etiqueta}
      </label>
      {accion ? (
        // Campo y botón en la misma fila y con el mismo alto; la ayuda y el error van debajo del campo.
        // En celular el botón baja al final, a todo el ancho.
        <div className="grid gap-x-3 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_auto]">
          {children}
          <div className="order-last mt-1.5 grid sm:order-none sm:col-start-2 sm:row-start-1 sm:mt-0">{accion}</div>
          <div className="flex flex-col gap-1.5 sm:col-start-1">{avisos}</div>
        </div>
      ) : (
        <>
          {children}
          {avisos}
        </>
      )}
    </div>
  );
}

const describe = (id: string, p: PropsCampo) => [p.ayuda && `${id}-ayuda`, p.error && `${id}-error`].filter(Boolean).join(' ') || undefined;
const CLASE_INPUT = (error?: string) =>
  `min-h-12 w-full rounded-xl border-2 bg-papel px-4 py-2 text-base text-luna-800 transition-colors placeholder:text-luna-600 disabled:bg-tierra-100 disabled:text-luna-600 ${
    error ? 'border-error-800' : 'border-tierra-300 hover:border-primary-600/50'
  } focus:border-primary-600 focus:outline-none focus-visible:outline-3 focus-visible:outline-oro`;

export function Campo({ etiqueta, error, ayuda, ...props }: PropsCampo & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <input
        id={id}
        aria-invalid={!!error || undefined}
        aria-describedby={describe(id, { etiqueta, error, ayuda })}
        className={CLASE_INPUT(error)}
        {...props}
      />
    </Envoltura>
  );
}

interface PropsCampoEcuador {
  etiqueta?: string;
  ayuda?: string;
  error?: string;
  valor: string;
  alCambiar: (valor: string) => void;
  /** Se llama al salir del campo con el valor ya limpio, para revisarlo en el momento. */
  alSalir?: (valor: string) => void;
}

/** Cédula ecuatoriana: solo admite dígitos y hasta 10. La regla está en `errorCedula` de `@nexo/shared`. */
export function CampoCedula({ etiqueta = 'Cédula', ayuda, valor, alCambiar, alSalir, error }: PropsCampoEcuador) {
  return (
    <Campo
      etiqueta={etiqueta}
      ayuda={ayuda}
      inputMode="numeric"
      autoComplete="off"
      maxLength={10}
      value={valor}
      error={error}
      onChange={(e) => alCambiar(soloDigitos(e.target.value))}
      onBlur={() => alSalir?.(valor)}
    />
  );
}

/** Celular ecuatoriano: acepta «+593 99 123 4567» y al salir lo deja como «0991234567» (`errorCelular`). */
export function CampoCelular({ etiqueta = 'Celular', ayuda, valor, alCambiar, alSalir, error }: PropsCampoEcuador) {
  return (
    <Campo
      etiqueta={etiqueta}
      ayuda={ayuda}
      type="tel"
      autoComplete="tel"
      inputMode="tel"
      maxLength={16}
      value={valor}
      error={error}
      onChange={(e) => alCambiar(e.target.value.replace(/[^\d+ -]/g, ''))}
      onBlur={() => {
        const limpio = normalizarCelular(valor);
        alCambiar(limpio);
        alSalir?.(limpio);
      }}
    />
  );
}

export function AreaTexto({ etiqueta, error, ayuda, ...props }: PropsCampo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={!!error || undefined}
        aria-describedby={describe(id, { etiqueta, error, ayuda })}
        className={`${CLASE_INPUT(error)} min-h-28 py-3`}
        {...props}
      />
    </Envoltura>
  );
}

export function Selector({
  etiqueta,
  error,
  ayuda,
  opciones,
  accion,
  ...props
}: PropsCampo &
  SelectHTMLAttributes<HTMLSelectElement> & {
    opciones: Record<string, string>;
    /** Botón que va junto al selector, en la misma fila y con el mismo alto. */
    accion?: ReactNode;
  }) {
  const id = useId();
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda} accion={accion}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={!!error || undefined}
          aria-describedby={describe(id, { etiqueta, error, ayuda })}
          className={`${CLASE_INPUT(error)} appearance-none pr-11`}
          {...props}
        >
          <option value="">Elige una opción</option>
          {Object.entries(opciones).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-luna-600" />
      </div>
    </Envoltura>
  );
}

export function Casilla({
  etiqueta,
  error,
  ...props
}: {
  etiqueta: ReactNode;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      {/* Toda la fila (casilla y texto) es la zona táctil, de al menos 44 px de alto (RNF-004). */}
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
        <input
          id={id}
          type="checkbox"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-6 shrink-0 cursor-pointer rounded-md accent-primary-600"
          {...props}
        />
        <span>{etiqueta}</span>
      </label>
      {error && (
        <div className="ml-9">
          <MensajeError id={`${id}-error`} texto={error} />
        </div>
      )}
    </div>
  );
}

const BANNER: Record<'exito' | 'aviso' | 'error' | 'info', { clase: string; Icono: LucideIcon }> = {
  exito: { clase: 'bg-exito-100 text-exito-800', Icono: CheckCircle2 },
  aviso: { clase: 'bg-aviso-100 text-aviso-800', Icono: TriangleAlert },
  error: { clase: 'bg-error-100 text-error-800', Icono: XCircle },
  info: { clase: 'bg-info-100 text-info-800', Icono: Info },
};

export function Banner({ tipo, children, enfocar }: { tipo: keyof typeof BANNER; children: ReactNode; enfocar?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // Solo al aparecer: si dependiera de `children` (JSX nuevo en cada render), robaría el foco con cada tecla.
  useEffect(() => {
    if (enfocar) ref.current?.focus();
  }, [enfocar]);
  const { clase, Icono } = BANNER[tipo];
  return (
    <div
      ref={ref}
      tabIndex={enfocar ? -1 : undefined}
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-2xl p-4 ${clase}`}
    >
      <Icono aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/**
 * Resumen de errores arriba del formulario. Recibe el foco (para lectores de pantalla) solo después de enviar
 * el formulario, nunca mientras la persona escribe o pasa de un campo a otro: así no se pierde el cursor
 * ni la página salta hacia arriba.
 */
export function ResumenErrores({ errores }: { errores: string[] }) {
  const ancla = useRef<HTMLSpanElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const pendiente = useRef(false);
  const [envios, setEnvios] = useState(0);
  useEffect(() => {
    const form = ancla.current?.closest('form');
    if (!form) return;
    const alEnviar = () => {
      pendiente.current = true;
      setEnvios((n) => n + 1);
    };
    const alEscribir = () => (pendiente.current = false);
    form.addEventListener('submit', alEnviar, true);
    form.addEventListener('input', alEscribir, true);
    return () => {
      form.removeEventListener('submit', alEnviar, true);
      form.removeEventListener('input', alEscribir, true);
    };
  }, []);
  const clave = errores.join('\n');
  useEffect(() => {
    if (pendiente.current && clave) {
      pendiente.current = false;
      caja.current?.focus();
    }
  }, [envios, clave]);
  return (
    <span ref={ancla} className="contents">
      {errores.length > 0 && (
        <div ref={caja} tabIndex={-1} role="alert" className={`flex gap-3 rounded-2xl p-4 ${BANNER.error.clase}`}>
          <XCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">Revisa estos datos:</p>
            <ul className="mt-1 list-disc pl-5">
              {errores.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </span>
  );
}

export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-tarjeta bg-papel p-5 shadow-tarjeta sm:p-6 ${className}`}>{children}</section>;
}

export function BarraProgreso({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="font-bold">{etiqueta}</span>
        <span className="font-extrabold tabular-nums">{valor} %</span>
      </div>
      <div
        role="progressbar"
        aria-label={etiqueta}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 overflow-hidden rounded-full bg-tierra-100"
      >
        <div
          className="h-full rounded-full bg-luna-800 transition-[width] duration-700 ease-[var(--ease-salida)]"
          style={{ width: `${valor}%` }}
        />
      </div>
    </div>
  );
}

export function EstadoVacio({ titulo, texto, accion }: { titulo: string; texto: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-tarjeta bg-papel px-6 py-10 text-center shadow-tarjeta">
      <img src="/etapas/etapa-0-inicial.svg" alt="" className="size-24" />
      <h2 className="text-xl">{titulo}</h2>
      <p className="max-w-prose text-luna-600">{texto}</p>
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{texto}</span>
      <div className="h-28 animate-pulse rounded-tarjeta bg-tierra-100" />
      <div className="h-28 animate-pulse rounded-tarjeta bg-tierra-100" />
    </div>
  );
}

/** Diálogo nativo (<dialog>): atrapa el foco y se cierra con Escape. */
export function Dialogo({
  abierto,
  titulo,
  children,
  acciones,
  onCerrar,
}: {
  abierto: boolean;
  titulo: string;
  children: ReactNode;
  acciones: ReactNode;
  onCerrar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // showModal enfoca el primer botón; se mueve el foco a la acción segura marcada con data-foco.
    if (abierto && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>('[data-foco]')?.focus();
    }
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onClose={onCerrar}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-tarjeta bg-papel p-0 text-luna-800 shadow-flotante"
    >
      <div className="space-y-4 p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-aviso-100 text-aviso-800">
            <TriangleAlert aria-hidden="true" className="size-5" />
          </span>
          <h2 id={idTitulo} className="pt-1 text-xl">
            {titulo}
          </h2>
        </div>
        {children}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">{acciones}</div>
      </div>
    </dialog>
  );
}

// Toast de logro: 6 s, aria-live="polite".
const ContextoToast = createContext<(texto: string) => void>(() => {});
export const useToast = () => useContext(ContextoToast);

export function ProveedorToast({ children }: { children: ReactNode }) {
  const [texto, setTexto] = useState('');
  const temporizador = useRef<number>(undefined);
  const mostrar = useCallback((t: string) => {
    setTexto(t);
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setTexto(''), 6000);
  }, []);
  return (
    <ContextoToast.Provider value={mostrar}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
        {texto && (
          <p className="aparecer pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-luna-800 px-5 py-3 font-bold text-tierra-50 shadow-flotante">
            <Sprout aria-hidden="true" className="size-5 shrink-0 text-tierra-300" />
            {texto}
          </p>
        )}
      </div>
    </ContextoToast.Provider>
  );
}

/** Encabezado de página: título, texto de apoyo y acción opcional. */
export function Encabezado({ titulo, texto, accion }: { titulo: string; texto?: ReactNode; accion?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-3xl sm:text-4xl">{titulo}</h1>
        {texto && <p className="mt-1 max-w-prose text-luna-600">{texto}</p>}
      </div>
      {/* Las acciones van debajo del título hasta 1024 px: en tableta, junto al menú lateral, no caben al lado (RNF-014). */}
      {accion && <div className="lg:shrink-0">{accion}</div>}
    </header>
  );
}

const TONOS = {
  neutro: 'bg-tierra-100 text-luna-800',
  exito: 'bg-exito-100 text-exito-800',
  aviso: 'bg-aviso-100 text-aviso-800',
  error: 'bg-error-100 text-error-800',
  info: 'bg-info-100 text-info-800',
  caliente: 'bg-error-100 text-caliente',
  fria: 'bg-exito-100 text-exito-800',
} as const;
export type Tono = keyof typeof TONOS;

/** Etiqueta de estado: siempre con texto, nunca solo color. */
export function Chip({ tono = 'neutro', children, Icono }: { tono?: Tono; children: ReactNode; Icono?: LucideIcon }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold ${TONOS[tono]}`}>
      {Icono && <Icono aria-hidden="true" className="size-3.5" />}
      {children}
    </span>
  );
}

export const TONO_ESTADO: Record<string, { tono: Tono; texto: string }> = {
  PENDIENTE: { tono: 'aviso', texto: 'Pendiente' },
  APROBADA: { tono: 'exito', texto: 'Aprobada' },
  RECHAZADA: { tono: 'error', texto: 'Rechazada' },
  SIN_EVIDENCIA: { tono: 'neutro', texto: 'No cumplida' },
  ACTIVO: { tono: 'info', texto: 'En curso' },
  COMPLETADO: { tono: 'exito', texto: 'Completado' },
  FALLIDO: { tono: 'error', texto: 'Fallido' },
};
export const Estado = ({ estado }: { estado: string }) => (
  <Chip tono={TONO_ESTADO[estado]?.tono}>{TONO_ESTADO[estado]?.texto ?? estado}</Chip>
);

/** Filtros como enlaces (cambian la URL, se pueden compartir y volver atrás). */
export function Filtros({ opciones, etiqueta }: { opciones: { a: string; texto: string; cuenta?: number }[]; etiqueta: string }) {
  return (
    <nav aria-label={etiqueta} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {opciones.map((o) => (
        <NavLink
          key={o.a}
          to={o.a}
          end
          className={({ isActive }) =>
            `presionable inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 font-bold ${
              isActive
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-tierra-300 bg-papel text-luna-600 hover:border-luna-600'
            }`
          }
        >
          {o.texto}
          {o.cuenta !== undefined && <span className="tabular-nums">({o.cuenta})</span>}
        </NavLink>
      ))}
    </nav>
  );
}

/** Cifra destacada. */
export function Cifra({ valor, etiqueta, Icono }: { valor: ReactNode; etiqueta: string; Icono?: LucideIcon }) {
  return (
    <div className="rounded-tarjeta bg-papel p-4 shadow-tarjeta">
      <div className="flex items-center gap-2 text-luna-600">
        {Icono && <Icono aria-hidden="true" className="size-5" />}
        <span className="text-sm font-bold">{etiqueta}</span>
      </div>
      <p className="mt-1 font-display text-3xl font-black tabular-nums">{valor}</p>
    </div>
  );
}

/** Pide un motivo antes de una acción (rechazar, retirar…). El motivo se envía a quien corresponde. */
/**
 * Diálogo que pide el motivo de una decisión (rechazo, retiro…). Con `eleccion` pide además elegir
 * una opción, por ejemplo la regla del foro que incumple un aporte (HU-058).
 */
export function DialogoMotivo({
  abierto,
  titulo,
  texto,
  accion,
  eleccion,
  onCerrar,
  onConfirmar,
}: {
  abierto: boolean;
  titulo: string;
  texto: string;
  accion: string;
  eleccion?: { etiqueta: string; opciones: Record<string, string>; error: string };
  onCerrar: () => void;
  onConfirmar: (motivo: string, eleccion: string) => Promise<void>;
}) {
  const [motivo, setMotivo] = useState('');
  const [elegida, setElegida] = useState('');
  const [errores, setErrores] = useState<{ motivo?: string; eleccion?: string }>({});
  const [enviando, setEnviando] = useState(false);
  useEffect(() => {
    if (abierto) {
      setMotivo('');
      setElegida('');
      setErrores({});
    }
  }, [abierto]);
  async function confirmar() {
    const e: typeof errores = {};
    if (motivo.trim().length < 5) e.motivo = 'Escribe el motivo (al menos 5 caracteres).';
    if (eleccion && !elegida) e.eleccion = eleccion.error;
    setErrores(e);
    if (e.motivo || e.eleccion) return;
    setEnviando(true);
    try {
      await onConfirmar(motivo.trim(), elegida);
    } finally {
      setEnviando(false);
    }
  }
  return (
    <Dialogo
      abierto={abierto}
      titulo={titulo}
      onCerrar={onCerrar}
      acciones={
        <>
          <Boton variante="secundario" onClick={onCerrar} data-foco>
            Cancelar
          </Boton>
          <Boton onClick={() => void confirmar()} cargando={enviando} textoCargando="Enviando…">
            {accion}
          </Boton>
        </>
      }
    >
      <p>{texto}</p>
      {eleccion && (
        <Selector
          etiqueta={eleccion.etiqueta}
          opciones={eleccion.opciones}
          value={elegida}
          error={errores.eleccion}
          onChange={(e) => setElegida(e.target.value)}
        />
      )}
      <AreaTexto etiqueta="Motivo" value={motivo} error={errores.motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={500} />
    </Dialogo>
  );
}

/** Lista de pasos «Cómo hacerlo» de los lineamientos del MSP. */
export function Guia({ cuando, como }: { cuando: string; como: string[] }) {
  return (
    <div className="space-y-2">
      <p>
        <strong>Cuándo:</strong> {cuando}
      </p>
      <ul className="list-disc space-y-1 pl-5">
        {como.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Botón con confirmación para acciones que no se deshacen (borrar, anular).
 * Muestra en el mismo diálogo el motivo si la API rechaza la acción.
 */
export function BotonConfirmar({
  titulo,
  texto,
  accion,
  onConfirmar,
  children,
  variante = 'texto',
}: {
  titulo: string;
  texto: string;
  accion: string;
  onConfirmar: () => Promise<void>;
  children: ReactNode;
  variante?: Variante;
}) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  async function confirmar() {
    setEnviando(true);
    setError('');
    try {
      await onConfirmar();
      setAbierto(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar la acción.');
    } finally {
      setEnviando(false);
    }
  }
  return (
    <>
      <Boton
        variante={variante}
        onClick={() => {
          setError('');
          setAbierto(true);
        }}
      >
        {children}
      </Boton>
      <Dialogo
        abierto={abierto}
        titulo={titulo}
        onCerrar={() => setAbierto(false)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setAbierto(false)} data-foco>
              Cancelar
            </Boton>
            <Boton onClick={() => void confirmar()} cargando={enviando} textoCargando="Procesando…">
              {accion}
            </Boton>
          </>
        }
      >
        <p>{texto}</p>
        {error && <Banner tipo="error">{error}</Banner>}
      </Dialogo>
    </>
  );
}
