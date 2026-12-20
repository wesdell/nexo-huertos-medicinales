import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  CONSEJOS_ANCESTRALES,
  MAX_SUBTIPOS,
  MENSAJES_ACEPTACION,
  MENSAJES_SOLICITUD as M,
  NOMBRE_DISENO,
  NOMBRE_VARIANTE,
  VARIANTES_POR_DISENO,
  errorCedula,
  errorCelular,
  normalizarCelular,
  coordenadasEnEcuador,
  type TipoDiseno,
  type VarianteDiseno,
} from '@nexo/shared';
import { CheckCircle2, LocateFixed } from 'lucide-react';
import { AYUDA_ALTITUD, useAltitudAutomatica } from '../altitud';
import { api } from '../api';
import { useDatos, type Provincia } from '../datos';
import { useEnvio } from '../formulario';
import { SelectorUbicacion } from '../Mapa';
import {
  Banner,
  Boton,
  Campo,
  CampoCedula,
  CampoCelular,
  Casilla,
  Encabezado,
  EnlaceBoton,
  ResumenErrores,
  Selector,
  Tarjeta,
} from '../ui';
import { CasillasAceptacion } from './Terminos';

const VACIO = {
  nombreHuerto: '',
  tipo: '' as TipoDiseno | '',
  subtipos: [] as VarianteDiseno[],
  provinciaId: '',
  parroquiaId: '',
  direccion: '',
  latitud: '',
  longitud: '',
  altitud: '',
  nombreResponsable: '',
  cedula: '',
  email: '',
  celular: '',
  aceptaPrivacidad: false,
  aceptaTerminos: false,
  aceptaReglasForo: false,
};

/** Reunión MSP: «Solicitar crear huerto» pide lo mínimo: ubicación, tipo y subtipo, nombre, cédula, correo y celular. */
export function Solicitar() {
  const provincias = useDatos<Provincia[]>('/provincias');
  const { errores, setErrores, enviando, enviar, resumen, revisarCampo } = useEnvio();
  const [d, setD] = useState(VACIO);
  const [enviada, setEnviada] = useState(false);
  const [gps, setGps] = useState('');
  // La altitud se calcula sola desde el punto; si la persona la escribe, se respeta lo que escribió.
  const [altitudManual, setAltitudManual] = useState(false);
  const estadoAltitud = useAltitudAutomatica(d.latitud, d.longitud, altitudManual, (m) => setD((x) => ({ ...x, altitud: String(m) })));
  const parroquias = provincias.datos?.find((p) => String(p.id) === d.provinciaId)?.parroquias ?? [];
  const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) => setD({ ...d, [campo]: e.target.value });

  function usarGps() {
    if (!navigator.geolocation) return setGps('Tu navegador no permite obtener la ubicación. Márcala en el mapa.');
    setGps('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setD((x) => ({
          ...x,
          latitud: p.coords.latitude.toFixed(6),
          longitud: p.coords.longitude.toFixed(6),
        }));
        setGps('Ubicación tomada del GPS. Revisa el punto en el mapa.');
      },
      () => setGps('No se pudo obtener la ubicación. Márcala en el mapa.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function alternarSubtipo(v: VarianteDiseno) {
    setD((x) => ({ ...x, subtipos: x.subtipos.includes(v) ? x.subtipos.filter((s) => s !== v) : [...x.subtipos, v] }));
  }

  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (!d.nombreHuerto.trim()) f.nombreHuerto = M.nombreHuerto;
    if (!d.tipo) f.tipo = M.tipo;
    if (!d.subtipos.length) f.subtipos = M.subtiposMin;
    else if (d.subtipos.length > MAX_SUBTIPOS) f.subtipos = M.subtiposMax;
    if (!d.provinciaId) f.provinciaId = M.provincia;
    if (!d.parroquiaId) f.parroquiaId = M.parroquia;
    if (!d.latitud || !d.longitud) f.latitud = M.ubicacion;
    else if (!coordenadasEnEcuador(Number(d.latitud), Number(d.longitud))) f.latitud = M.fueraDeEcuador;
    if (!d.altitud) f.altitud = M.altitud;
    if (!d.nombreResponsable.trim()) f.nombreResponsable = M.nombreResponsable;
    const cedula = errorCedula(d.cedula);
    if (cedula) f.cedula = cedula;
    if (!/^\S+@\S+\.\S+$/.test(d.email)) f.email = M.email;
    const celular = errorCelular(d.celular);
    if (celular) f.celular = celular;
    if (!d.aceptaPrivacidad) f.aceptaPrivacidad = M.privacidad;
    if (!d.aceptaTerminos) f.aceptaTerminos = MENSAJES_ACEPTACION.terminos;
    // Una sola casilla acepta ambos: un solo mensaje.
    else if (!d.aceptaReglasForo) f.aceptaReglasForo = MENSAJES_ACEPTACION.reglasForo;
    if (Object.keys(f).length) return setErrores(f);
    await enviar(async () => {
      await api('/publico/solicitudes', {
        body: {
          ...d,
          provinciaId: Number(d.provinciaId),
          parroquiaId: Number(d.parroquiaId),
          celular: normalizarCelular(d.celular),
          latitud: Number(d.latitud),
          longitud: Number(d.longitud),
          altitud: Number(d.altitud),
          direccion: d.direccion || undefined,
        },
      });
      setEnviada(true);
      window.scrollTo({ top: 0 });
    });
  }

  if (enviada)
    return (
      <div className="mx-auto max-w-xl space-y-5 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-16 text-primary-600" />
        <h1 className="text-3xl">Solicitud enviada</h1>
        <p className="text-lg">
          Un técnico del Ministerio de Salud Pública te contactará al celular o correo que registraste. Si se aprueba, recibirás por correo
          tu usuario y una contraseña temporal.
        </p>
        <p className="text-luna-600">Mientras tanto, aprende los pasos del huerto medicinal.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <EnlaceBoton to="/saberes">Ver los saberes</EnlaceBoton>
          <EnlaceBoton to="/plantas" variante="secundario">
            Conocer las plantas
          </EnlaceBoton>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Encabezado
        titulo="Solicitar un huerto"
        texto="Un huerto puede empezar con una sola persona: tú serás la persona responsable. Después de la aprobación podrás registrar a tus voluntarios."
      />
      <form onSubmit={alEnviar} noValidate className="space-y-6">
        <ResumenErrores errores={resumen} />
        <Tarjeta className="space-y-4">
          <h2 className="text-xl">El huerto</h2>
          <Campo
            etiqueta="Nombre del huerto"
            value={d.nombreHuerto}
            error={errores.nombreHuerto}
            onChange={cambiar('nombreHuerto')}
            maxLength={120}
          />
          <Selector
            etiqueta="Tipo de huerto"
            opciones={NOMBRE_DISENO}
            value={d.tipo}
            error={errores.tipo}
            onChange={(e) => setD({ ...d, tipo: e.target.value as TipoDiseno, subtipos: [] })}
          />
          {d.tipo && (
            <fieldset aria-describedby="ayuda-subtipos">
              <legend className="font-bold">Subtipos</legend>
              <p id="ayuda-subtipos" className="text-sm text-luna-600">
                Hasta {MAX_SUBTIPOS}, con el mismo grupo de voluntarios y el mismo responsable.
              </p>
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                {VARIANTES_POR_DISENO[d.tipo].map((v) => (
                  <Casilla
                    key={v}
                    etiqueta={NOMBRE_VARIANTE[v]}
                    checked={d.subtipos.includes(v)}
                    disabled={!d.subtipos.includes(v) && d.subtipos.length >= MAX_SUBTIPOS}
                    onChange={() => alternarSubtipo(v)}
                  />
                ))}
              </div>
              {errores.subtipos && <p className="mt-1 text-sm font-bold text-error-800">{errores.subtipos}</p>}
            </fieldset>
          )}
        </Tarjeta>

        <Tarjeta className="space-y-4">
          <h2 className="text-xl">Ubicación</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Selector
              etiqueta="Provincia"
              opciones={Object.fromEntries((provincias.datos ?? []).map((p) => [p.id, p.nombre]))}
              value={d.provinciaId}
              error={errores.provinciaId}
              onChange={(e) => setD({ ...d, provinciaId: e.target.value, parroquiaId: '' })}
            />
            <Selector
              etiqueta="Parroquia"
              opciones={Object.fromEntries(parroquias.map((p) => [p.id, p.nombre]))}
              value={d.parroquiaId}
              error={errores.parroquiaId}
              disabled={!d.provinciaId}
              onChange={cambiar('parroquiaId')}
            />
          </div>
          <Campo etiqueta="Dirección o referencia (opcional)" value={d.direccion} onChange={cambiar('direccion')} maxLength={200} />
          <div className="space-y-2">
            <p className="font-bold">Marca el huerto en el mapa</p>
            <p className="text-sm text-luna-600">
              Toca el lugar exacto. También puedes usar el GPS de tu teléfono o escribir las coordenadas.
            </p>
            <SelectorUbicacion
              lat={d.latitud ? Number(d.latitud) : undefined}
              lng={d.longitud ? Number(d.longitud) : undefined}
              onElegir={(lat, lng) => setD((x) => ({ ...x, latitud: String(lat), longitud: String(lng) }))}
            />
            <Boton type="button" variante="secundario" onClick={usarGps}>
              <LocateFixed aria-hidden="true" className="size-5" />
              Usar mi ubicación
            </Boton>
            {gps && <p role="status">{gps}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Latitud" inputMode="decimal" value={d.latitud} error={errores.latitud} onChange={cambiar('latitud')} />
            <Campo etiqueta="Longitud" inputMode="decimal" value={d.longitud} onChange={cambiar('longitud')} />
            <Campo
              etiqueta="Altitud (m)"
              ayuda={AYUDA_ALTITUD[estadoAltitud]}
              inputMode="numeric"
              value={d.altitud}
              error={errores.altitud}
              onChange={(e) => {
                setAltitudManual(e.target.value !== '');
                setD({ ...d, altitud: e.target.value });
              }}
            />
          </div>
          <Banner tipo="info">{CONSEJOS_ANCESTRALES.ubicacion.join(' ')}</Banner>
        </Tarjeta>

        <Tarjeta className="space-y-4">
          <h2 className="text-xl">Persona responsable</h2>
          <Campo
            etiqueta="Nombre completo"
            autoComplete="name"
            value={d.nombreResponsable}
            error={errores.nombreResponsable}
            onChange={cambiar('nombreResponsable')}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CampoCedula
              valor={d.cedula}
              error={errores.cedula}
              alCambiar={(cedula) => setD((x) => ({ ...x, cedula }))}
              alSalir={(v) => revisarCampo('cedula', v, errorCedula)}
            />
            <CampoCelular
              valor={d.celular}
              error={errores.celular}
              alCambiar={(celular) => setD((x) => ({ ...x, celular }))}
              alSalir={(v) => revisarCampo('celular', v, errorCelular)}
            />
          </div>
          <Campo
            etiqueta="Correo"
            type="email"
            autoComplete="email"
            ayuda="Aquí recibirás tu usuario y contraseña si se aprueba."
            value={d.email}
            error={errores.email}
            onChange={cambiar('email')}
          />
          <Casilla
            checked={d.aceptaPrivacidad}
            error={errores.aceptaPrivacidad}
            onChange={(e) => setD({ ...d, aceptaPrivacidad: e.target.checked })}
            etiqueta={
              <>
                Acepto el tratamiento de mis datos personales según la{' '}
                <Link to="/privacidad" target="_blank" className="font-bold text-primary-700 underline decoration-2">
                  política de privacidad
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </Link>
                , conforme a la Ley Orgánica de Protección de Datos Personales.
              </>
            }
          />
          <CasillasAceptacion valores={d} errores={errores} onCambio={(c) => setD({ ...d, ...c })} />
        </Tarjeta>
        <Boton type="submit" cargando={enviando} textoCargando="Enviando…" className="w-full sm:w-auto">
          Enviar solicitud
        </Boton>
      </form>
    </div>
  );
}
