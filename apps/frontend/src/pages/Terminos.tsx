import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { MENSAJES_ACEPTACION, REGLAS_FORO } from '@nexo/shared';
import { api } from '../api';
import { useEnvio } from '../formulario';
import { useSesion } from '../sesion';
import { Boton, Casilla, ResumenErrores } from '../ui';
import { PaginaPublica } from './Acceso';

/** «2026-12-19» → «19/12/2026», la fecha de la versión tal como se lee en Ecuador. */

const enlace = 'font-bold text-primary-700 underline decoration-2';

type Aceptacion = 'aceptaTerminos' | 'aceptaReglasForo';

/**
 * Casillas de aceptación de los términos y condiciones (HU-057) y de las reglas del foro (HU-058). Las
 * reglas son una sección de los términos, así que cuando se piden las dos basta la casilla «Acepto los
 * términos y condiciones de Hampi Yura.», que marca ambas aceptaciones (la API las sigue guardando por separado). Una cuenta que ya aceptó los
 * términos pero no las reglas ve solo la casilla de las reglas. Los enlaces abren en otra pestaña para
 * no perder lo escrito en el formulario.
 */
export function CasillasAceptacion({
  valores,
  errores,
  onCambio,
  pedir = { terminos: true, reglas: true },
}: {
  valores: Partial<Record<Aceptacion, boolean>>;
  errores: Record<string, string>;
  onCambio: (cambios: Partial<Record<Aceptacion, boolean>>) => void;
  pedir?: { terminos: boolean; reglas: boolean };
}) {
  const nuevaPestana = <span className="sr-only"> (se abre en una pestaña nueva)</span>;
  const enlaceReglas = (
    <Link to="/terminos#reglas-foro" target="_blank" className={enlace}>
      reglas de participación del foro
      {nuevaPestana}
    </Link>
  );
  if (pedir.terminos && pedir.reglas)
    return (
      <Casilla
        checked={!!valores.aceptaTerminos && !!valores.aceptaReglasForo}
        error={errores.aceptaTerminos ?? errores.aceptaReglasForo}
        onChange={(e) => onCambio({ aceptaTerminos: e.target.checked, aceptaReglasForo: e.target.checked })}
        etiqueta={
          <>
            Acepto los{' '}
            <Link to="/terminos" target="_blank" className={enlace}>
              términos y condiciones
              {nuevaPestana}
            </Link>{' '}
            de Hampi Yura.
          </>
        }
      />
    );
  if (pedir.terminos)
    return (
      <Casilla
        checked={!!valores.aceptaTerminos}
        error={errores.aceptaTerminos}
        onChange={(e) => onCambio({ aceptaTerminos: e.target.checked })}
        etiqueta={
          <>
            Acepto los{' '}
            <Link to="/terminos" target="_blank" className={enlace}>
              términos y condiciones
              {nuevaPestana}
            </Link>{' '}
            de Hampi Yura.
          </>
        }
      />
    );
  if (pedir.reglas)
    return (
      <Casilla
        checked={!!valores.aceptaReglasForo}
        error={errores.aceptaReglasForo}
        onChange={(e) => onCambio({ aceptaReglasForo: e.target.checked })}
        etiqueta={<>Acepto las {enlaceReglas} de los términos y condiciones.</>}
      />
    );
  return null;
}

/** Opciones del selector de regla al retirar un aporte: «1. Comparte prácticas…». */
const OPCIONES_REGLAS = Object.fromEntries(REGLAS_FORO.map((r, i) => [String(i + 1), `${i + 1}. ${r}`]));

/** Retiro de un aporte con la regla incumplida (HU-058): el aviso se muestra en lugar del aporte. */
export const ELECCION_REGLA = {
  etiqueta: 'Regla que incumple',
  opciones: OPCIONES_REGLAS,
  error: 'Elige la regla que incumple el aporte.',
};

/** Reglas del foro numeradas: el número es el que cita el técnico del MSP al retirar un aporte. */
export function ListaReglasForo() {
  return (
    <ol className="list-decimal space-y-1 pl-5">
      {REGLAS_FORO.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ol>
  );
}

/** HU-057: términos y condiciones, públicos en /terminos. */
export function Terminos() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 leading-relaxed">
      <h1 className="text-3xl sm:text-4xl">Términos y condiciones</h1>
      <p>
        Hampi Yura es la aplicación de los huertos medicinales comunitarios del Ministerio de Salud Pública del Ecuador (MSP). Al solicitar
        un huerto o al entrar por primera vez con tu cuenta aceptas estos términos.
      </p>

      <h2 className="text-xl">Quién usa Hampi Yura</h2>
      <ul className="list-disc pl-5">
        <li>Cualquier persona puede ver la parte pública: el mapa, el ranking, las plantas, los saberes y el foro.</li>
        <li>La persona responsable de un huerto tiene cuenta cuando el MSP aprueba su solicitud.</li>
        <li>El personal del MSP y el administrador del sistema tienen cuentas creadas por el administrador.</li>
        <li>Los voluntarios no tienen cuenta: los registra la persona responsable, con su permiso.</li>
      </ul>

      <h2 className="text-xl">Qué te comprometes a hacer</h2>
      <ul className="list-disc pl-5">
        <li>Dar datos verdaderos del huerto, de las personas y de las horas trabajadas.</li>
        <li>Subir como evidencia solo fotos o videos reales de tu huerto.</li>
        <li>Pedir permiso a cada voluntario antes de registrar sus datos.</li>
        <li>Cuidar tu contraseña y no compartir tu cuenta.</li>
        <li>Respetar las reglas de participación del foro.</li>
      </ul>

      <h2 className="text-xl">Qué hace el MSP</h2>
      <ul className="list-disc pl-5">
        <li>Revisa las solicitudes de huerto y valida las evidencias antes de dar puntos.</li>
        <li>Modera el foro y puede retirar aportes que incumplan las reglas, indicando la regla y el motivo.</li>
        <li>Puede suspender una cuenta que dé datos falsos o incumpla estos términos.</li>
      </ul>

      <h2 className="text-xl">Información de salud</h2>
      <p>
        La información sobre plantas medicinales es educativa y no reemplaza la consulta con un profesional de salud. El MSP no responde por
        el uso de una planta sin indicación profesional. Ante síntomas graves, acude al centro de salud más cercano.
      </p>

      <h2 className="text-xl">Lo que publicas</h2>
      <p>
        Las fotos, los aportes del foro y los saberes que compartes se muestran en la aplicación para aprender entre comunidades. Los
        saberes ancestrales siguen siendo de sus pueblos y comunidades.
      </p>

      <h2 className="text-xl">Tus datos personales</h2>
      <p>
        Se tratan según la{' '}
        <Link to="/privacidad" className={enlace}>
          política de privacidad
        </Link>
        .
      </p>

      <h2 className="text-xl">Cambios a estos términos</h2>
      <p>Si el MSP publica una versión nueva, te pediremos aceptarla otra vez la próxima vez que entres.</p>

      <h2 id="reglas-foro" className="scroll-mt-24 text-xl">
        Reglas de participación del foro
      </h2>
      <p>Se aceptan una vez, al registrarte. Si un aporte las incumple, el técnico del MSP lo retira y te dice qué regla incumplió.</p>
      <ListaReglasForo />
    </div>
  );
}

/**
 * HU-057: la cuenta aún no aceptó la versión vigente de los términos (cuenta anterior o versión nueva).
 * Sin aceptarlos no se usa el panel. Las reglas del foro se pueden aceptar aquí o al publicar (HU-058).
 */
export function AceptarTerminos() {
  const { yo, recargar } = useSesion();
  const navegar = useNavigate();
  const { errores, setErrores, enviando, enviar, resumen } = useEnvio();
  const [d, setD] = useState({ aceptaTerminos: false, aceptaReglasForo: false });
  if (yo && !yo.debeAceptarTerminos) return <Navigate to="/panel" replace />;

  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    if (!d.aceptaTerminos) return setErrores({ aceptaTerminos: MENSAJES_ACEPTACION.terminos });
    await enviar(async () => {
      await api('/auth/aceptaciones', { body: d });
      await recargar();
      navegar('/panel', { replace: true });
    });
  }

  return (
    <PaginaPublica titulo="Términos y condiciones">
      <form onSubmit={alEnviar} noValidate className="flex flex-col gap-4">
        <p>Los términos y condiciones de Hampi Yura cambiaron. Para seguir usando tu panel, léelos y acéptalos.</p>
        <ResumenErrores errores={resumen} />
        <CasillasAceptacion
          valores={d}
          errores={errores}
          onCambio={(c) => setD({ ...d, ...c })}
          pedir={{ terminos: true, reglas: !yo?.reglasForoAceptadas }}
        />
        {!yo?.reglasForoAceptadas && (
          <p className="text-sm text-luna-600">Las reglas del foro puedes aceptarlas ahora o cuando publiques por primera vez.</p>
        )}
        <Boton type="submit" cargando={enviando}>
          Aceptar y continuar
        </Boton>
      </form>
    </PaginaPublica>
  );
}
