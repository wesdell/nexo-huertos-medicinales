import { useState, type FormEvent } from 'react';
import { NOMBRE_ROL, type Rol } from '@nexo/shared';
import { Database, Download, HardDrive, Mail, Server, Upload, UserPlus } from 'lucide-react';
import { api, ApiError, token } from '../api';
import { formato, numero, useDatos } from '../datos';
import { useEnvio } from '../formulario';
import { useSesion } from '../sesion';
import { Banner, Boton, Campo, Cargando, Casilla, Chip, Cifra, Dialogo, Encabezado, ResumenErrores, Tarjeta, useToast } from '../ui';

interface EstadoSistema {
  baseDatos: { latenciaMs: number; bytes: number; tablas: { tabla: string; filas: number }[] };
  archivos: { cantidad: number; bytes: number };
  memoriaMb: number;
}
const mb = (b: number) => `${(b / 1048576).toLocaleString(formato(), { maximumFractionDigits: 1 })} MB`;

/** Administrador técnico del sistema: respaldos, base de datos y soporte (distinto del técnico del MSP). */
export function PanelAdmin() {
  const { datos: e, error, recargar } = useDatos<EstadoSistema>('/admin/estado');
  const [descargando, setDescargando] = useState(false);
  const [errorRespaldo, setErrorRespaldo] = useState('');
  const toast = useToast();
  const { yo, salir } = useSesion();
  // Correo de prueba: revisa la configuración SMTP sin aprobar ninguna solicitud.
  const [paraPrueba, setParaPrueba] = useState(yo?.email ?? '');
  const [probando, setProbando] = useState(false);
  const [resultadoCorreo, setResultadoCorreo] = useState<{ tipo: 'exito' | 'aviso' | 'error'; texto: string } | null>(null);
  // Restaurar: archivo elegido, diálogo de confirmación y casilla «ya descargué un respaldo».
  const [archivo, setArchivo] = useState<File | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [descargado, setDescargado] = useState(false);
  const [restaurando, setRestaurando] = useState(false);
  const [errorRestaurar, setErrorRestaurar] = useState('');

  async function restaurar() {
    if (!archivo) return;
    setRestaurando(true);
    setErrorRestaurar('');
    const f = new FormData();
    f.append('respaldo', archivo);
    try {
      await api('/admin/restaurar', { body: f });
      setConfirmar(false);
      setArchivo(null);
      toast('Respaldo restaurado. Vuelve a ingresar para seguir.');
      // Las cuentas ahora son las del respaldo: se cierra la sesión para ingresar con ellas.
      salir();
    } catch (x) {
      setConfirmar(false);
      setErrorRestaurar(
        x instanceof ApiError ? (x.errores.find((c) => c.campo === 'respaldo')?.mensaje ?? x.message) : (x as Error).message,
      );
    } finally {
      setRestaurando(false);
    }
  }

  async function correoPrueba(ev: FormEvent) {
    ev.preventDefault();
    setProbando(true);
    setResultadoCorreo(null);
    try {
      const r = await api<{ prueba: boolean; mensaje: string }>('/admin/correo-prueba', { body: { email: paraPrueba.trim() } });
      setResultadoCorreo({ tipo: r.prueba ? 'aviso' : 'exito', texto: r.mensaje });
    } catch (x) {
      setResultadoCorreo({
        tipo: 'error',
        texto: x instanceof ApiError ? (x.errores.find((c) => c.campo === 'email')?.mensaje ?? x.message) : (x as Error).message,
      });
    } finally {
      setProbando(false);
    }
  }

  async function respaldo() {
    setDescargando(true);
    setErrorRespaldo('');
    try {
      const res = await fetch('/api/admin/respaldo', { headers: { Authorization: `Bearer ${token.leer()}` } });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message ?? 'No se pudo generar el respaldo.');
      const nombre = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'respaldo-nexo.sql';
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = nombre;
      a.click();
      URL.revokeObjectURL(url);
    } catch (x) {
      setErrorRespaldo((x as Error).message);
    } finally {
      setDescargando(false);
    }
  }

  if (error) return <Banner tipo="error">{error}</Banner>;
  if (!e) return <Cargando />;
  return (
    <div className="space-y-6">
      <Encabezado
        titulo="Estado del sistema"
        accion={
          <Boton variante="secundario" onClick={() => void recargar()}>
            Actualizar
          </Boton>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Cifra valor={`${e.baseDatos.latenciaMs} ms`} etiqueta="Respuesta de la base" Icono={Database} />
        <Cifra valor={mb(e.baseDatos.bytes)} etiqueta="Tamaño de la base" Icono={HardDrive} />
        <Cifra valor={`${numero(e.archivos.cantidad)} · ${mb(e.archivos.bytes)}`} etiqueta="Fotos y videos" Icono={HardDrive} />
        <Cifra valor={`${e.memoriaMb} MB`} etiqueta="Memoria de la API" Icono={Server} />
      </div>
      <Tarjeta className="space-y-3">
        <h2 className="text-2xl">Respaldo</h2>
        <p>
          Descarga un respaldo completo de la base de datos y guárdalo fuera del servidor. Las fotos y videos se respaldan copiando el
          volumen de archivos.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Boton onClick={() => void respaldo()} cargando={descargando} textoCargando="Generando respaldo…">
            <Download aria-hidden="true" className="size-5" />
            Descargar respaldo
          </Boton>
          <label className="presionable inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-luna-800 bg-papel px-6 font-bold text-luna-800 hover:bg-tierra-100 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-oro">
            <Upload aria-hidden="true" className="size-5" />
            Restaurar respaldo
            <input
              type="file"
              accept=".sql,application/sql"
              className="sr-only"
              onChange={(ev) => {
                const f = ev.target.files?.[0] ?? null;
                ev.target.value = '';
                if (!f) return;
                setErrorRestaurar('');
                setArchivo(f);
                setDescargado(false);
                setConfirmar(true);
              }}
            />
          </label>
        </div>
        {errorRespaldo && <Banner tipo="error">{errorRespaldo}</Banner>}
        {errorRestaurar && <Banner tipo="error">{errorRestaurar}</Banner>}
      </Tarjeta>
      <Tarjeta className="space-y-3">
        <h2 className="text-2xl">Correo</h2>
        <p>Las contraseñas temporales se envían por correo. Envía una prueba para comprobar que llegan.</p>
        <form onSubmit={correoPrueba} noValidate className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Campo
            etiqueta="Enviar a"
            type="email"
            autoComplete="email"
            value={paraPrueba}
            onChange={(ev) => setParaPrueba(ev.target.value)}
          />
          <Boton type="submit" cargando={probando} textoCargando="Enviando…">
            <Mail aria-hidden="true" className="size-5" />
            Enviar correo de prueba
          </Boton>
        </form>
        {resultadoCorreo && <Banner tipo={resultadoCorreo.tipo}>{resultadoCorreo.texto}</Banner>}
      </Tarjeta>
      <Dialogo
        abierto={confirmar}
        titulo="¿Restaurar este respaldo?"
        onCerrar={() => !restaurando && setConfirmar(false)}
        acciones={
          <>
            <Boton variante="secundario" data-foco onClick={() => setConfirmar(false)} disabled={restaurando}>
              Cancelar
            </Boton>
            <Boton onClick={() => void restaurar()} disabled={!descargado} cargando={restaurando} textoCargando="Restaurando…">
              Sí, restaurar
            </Boton>
          </>
        }
      >
        <p>
          Se reemplazarán <strong>todos los datos actuales</strong> (huertos, cuentas, actividades y bitácora) por los del archivo{' '}
          <strong translate="no">{archivo?.name}</strong>. No se puede deshacer. Las fotos y videos no cambian.
        </p>
        <p>Si el archivo no es un respaldo válido, no se cambia nada. Al terminar se cierra tu sesión.</p>
        <Casilla
          etiqueta="Ya descargué un respaldo de los datos actuales."
          checked={descargado}
          onChange={(ev) => setDescargado(ev.target.checked)}
        />
      </Dialogo>
      <Tarjeta className="space-y-3">
        <h2 className="text-2xl">Tablas</h2>
        <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {e.baseDatos.tablas.map((t) => (
            <li key={t.tabla} className="flex justify-between border-b border-tierra-100 py-1">
              <span>{t.tabla}</span>
              <span className="font-bold tabular-nums">{numero(t.filas)}</span>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </div>
  );
}

interface Cuenta {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  activo: boolean;
  debeCambiarClave: boolean;
  creadoEn: string;
  _count: { huertos: number };
}

export function Usuarios() {
  const { yo } = useSesion();
  const { datos, cargando, recargar } = useDatos<Cuenta[]>('/admin/usuarios');
  const toast = useToast();
  const { errores, setErrores, enviando, enviar, resumen } = useEnvio();
  const [d, setD] = useState({ nombre: '', email: '' });
  const [error, setError] = useState('');
  const [editando, setEditando] = useState<Cuenta | null>(null);
  const [nombre, setNombre] = useState('');
  const edicion = useEnvio();

  async function guardarNombre() {
    if (!nombre.trim()) return edicion.setErrores({ nombre: 'El nombre es obligatorio.' });
    await edicion.enviar(async () => {
      await api(`/admin/usuarios/${editando!.id}`, { method: 'PATCH', body: { nombre } });
      setEditando(null);
      toast('Nombre actualizado.');
      void recargar();
    });
  }

  async function crear(e: FormEvent) {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (!d.nombre.trim()) f.nombre = 'El nombre es obligatorio.';
    if (!/^\S+@\S+\.\S+$/.test(d.email)) f.email = 'Escribe un correo válido.';
    if (Object.keys(f).length) return setErrores(f);
    await enviar(async () => {
      await api('/admin/tecnicos', { body: d });
      toast(`Cuenta de técnico creada. La contraseña temporal se envió a ${d.email}.`);
      setD({ nombre: '', email: '' });
      void recargar();
    });
  }
  async function alternar(c: Cuenta) {
    setError('');
    try {
      await api(`/admin/usuarios/${c.id}/${c.activo ? 'desactivar' : 'activar'}`, { method: 'POST' });
      void recargar();
    } catch (x) {
      setError(x instanceof ApiError ? x.message : 'No se pudo cambiar.');
    }
  }

  return (
    <div className="space-y-6">
      <Encabezado titulo="Cuentas" texto="Crea cuentas para los técnicos del MSP. Las de responsables nacen al aprobar un huerto." />
      <Tarjeta>
        <form onSubmit={crear} noValidate className="space-y-4">
          <h2 className="text-xl">Nuevo técnico del MSP</h2>
          <ResumenErrores errores={resumen} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre" value={d.nombre} error={errores.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} />
            <Campo
              etiqueta="Correo"
              type="email"
              value={d.email}
              error={errores.email}
              onChange={(e) => setD({ ...d, email: e.target.value })}
            />
          </div>
          <Boton type="submit" cargando={enviando}>
            <UserPlus aria-hidden="true" className="size-5" />
            Crear cuenta
          </Boton>
        </form>
      </Tarjeta>
      {error && <Banner tipo="error">{error}</Banner>}
      {cargando && !datos ? (
        <Cargando />
      ) : (
        <Tarjeta className="p-0 sm:p-0">
          <ul className="divide-y divide-tierra-100">
            {datos?.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <span>
                  <strong>{c.nombre}</strong>
                  <span className="block text-sm text-luna-600">
                    {c.email} · {NOMBRE_ROL[c.rol]}
                    {c.rol === 'RESPONSABLE' && ` · ${c._count.huertos} huerto${c._count.huertos === 1 ? '' : 's'}`}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {c.debeCambiarClave && <Chip tono="aviso">Clave temporal</Chip>}
                  {!c.activo && <Chip tono="error">Inactiva</Chip>}
                  <Boton
                    variante="texto"
                    onClick={() => {
                      setNombre(c.nombre);
                      edicion.setErrores({});
                      setEditando(c);
                    }}
                  >
                    Editar
                  </Boton>
                  {c.id !== yo?.id && (
                    <Boton variante="texto" onClick={() => void alternar(c)}>
                      {c.activo ? 'Desactivar' : 'Activar'}
                    </Boton>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
      <Dialogo
        abierto={!!editando}
        titulo={`Editar cuenta: ${editando?.email ?? ''}`}
        onCerrar={() => setEditando(null)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setEditando(null)} data-foco>
              Cancelar
            </Boton>
            <Boton onClick={() => void guardarNombre()} cargando={edicion.enviando}>
              Guardar
            </Boton>
          </>
        }
      >
        <ResumenErrores errores={edicion.resumen} />
        <Campo etiqueta="Nombre" value={nombre} error={edicion.errores.nombre} onChange={(e) => setNombre(e.target.value)} />
      </Dialogo>
    </div>
  );
}
