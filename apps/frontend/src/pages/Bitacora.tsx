import { useState } from 'react';
import { ScrollText } from 'lucide-react';
import { NOMBRE_ROL, type Rol } from '@nexo/shared';
import { fechaHora, numero, useDatos } from '../datos';
import { Banner, Boton, Campo, Cargando, Encabezado, EstadoVacio, Selector, Tarjeta } from '../ui';

interface Registro {
  id: string;
  creadoEn: string;
  rol: Rol;
  accion: string;
  accionTexto: string;
  entidad: string;
  entidadId: string | null;
  huerto: string | null;
  motivo: string | null;
  detalle: Record<string, unknown> | null;
  usuario: { nombre: string };
}

interface Filtros {
  usuarios: { id: string; nombre: string; rol: Rol }[];
  huertos: { id: string; nombre: string }[];
  acciones: { valor: string; texto: string }[];
}

interface Pagina<T> {
  items: T[];
  total: number;
  pagina: number;
  paginas: number;
}

const NOMBRE_DETALLE: Record<string, string> = {
  puntos: 'Puntos otorgados',
  cuentaNueva: 'Cuenta nueva',
  creadas: 'Creadas',
  actualizadas: 'Actualizadas',
  lineasConError: 'Líneas con error',
  campos: 'Campos cambiados',
};

const valorDetalle = (v: unknown) =>
  typeof v === 'boolean' ? (v ? 'Sí' : 'No') : Array.isArray(v) ? v.join(', ') : typeof v === 'number' ? numero(v) : String(v);

/**
 * Bitácora de decisiones (RNF-010): quién hizo qué, cuándo, sobre qué registro y con qué motivo.
 * La ven el técnico del MSP y el administrador. Es solo de lectura.
 */
export function Bitacora() {
  const opciones = useDatos<Filtros>('/msp/auditoria/filtros');
  const [f, setF] = useState({ huertoId: '', usuarioId: '', accion: '', desde: '', hasta: '' });
  const [pagina, setPagina] = useState(1);
  const consulta = new URLSearchParams({ pagina: String(pagina), porPagina: '20' });
  for (const [k, v] of Object.entries(f)) if (v) consulta.set(k, v);
  const { datos, cargando, error } = useDatos<Pagina<Registro>>(`/msp/auditoria?${consulta}`);

  const cambiar = (k: keyof typeof f) => (e: { target: { value: string } }) => {
    setF({ ...f, [k]: e.target.value });
    setPagina(1);
  };
  const o = opciones.datos;

  return (
    <div className="space-y-6">
      <Encabezado
        titulo="Bitácora de decisiones"
        texto="Cada aprobación, rechazo, moderación o cambio de cuenta queda registrado con quién lo hizo, cuándo y el motivo. Nadie puede editar ni borrar este registro."
      />
      <Tarjeta>
        <form className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={(e) => e.preventDefault()} aria-label="Filtrar la bitácora">
          <Selector
            etiqueta="Huerto"
            value={f.huertoId}
            onChange={cambiar('huertoId')}
            opciones={Object.fromEntries((o?.huertos ?? []).map((h) => [h.id, h.nombre]))}
          />
          <Selector
            etiqueta="Persona"
            value={f.usuarioId}
            onChange={cambiar('usuarioId')}
            opciones={Object.fromEntries((o?.usuarios ?? []).map((u) => [u.id, `${u.nombre} (${NOMBRE_ROL[u.rol]})`]))}
          />
          <Selector
            etiqueta="Acción"
            value={f.accion}
            onChange={cambiar('accion')}
            opciones={Object.fromEntries((o?.acciones ?? []).map((a) => [a.valor, a.texto]))}
          />
          <Campo etiqueta="Desde" type="date" value={f.desde} onChange={cambiar('desde')} />
          <Campo etiqueta="Hasta" type="date" value={f.hasta} min={f.desde || undefined} onChange={cambiar('hasta')} />
        </form>
      </Tarjeta>

      {error && <Banner tipo="error">{error}</Banner>}
      {cargando && !datos ? (
        <Cargando />
      ) : !datos?.items.length ? (
        <EstadoVacio titulo="No hay registros con estos filtros" texto="Prueba con otra fecha, persona o huerto." />
      ) : (
        <>
          <p className="text-luna-600" aria-live="polite">
            {`${datos.total === 1 ? '1 registro' : `${numero(datos.total)} registros`} · página ${datos.pagina} de ${datos.paginas}`}
          </p>
          <ul className="space-y-3">
            {datos.items.map((r) => (
              <li key={r.id}>
                <Tarjeta className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                      <ScrollText aria-hidden="true" className="size-5 shrink-0 text-luna-600" />
                      {r.accionTexto}
                    </h2>
                    <time dateTime={r.creadoEn} className="text-sm text-luna-600">
                      {fechaHora(r.creadoEn)}
                    </time>
                  </div>
                  <p>
                    {r.usuario.nombre} · {NOMBRE_ROL[r.rol]}
                    {r.huerto && <> · {`Huerto «${r.huerto}»`}</>}
                  </p>
                  {r.motivo && (
                    <p>
                      <strong>Motivo:</strong> {r.motivo}
                    </p>
                  )}
                  {r.detalle && (
                    <p className="text-sm text-luna-600">
                      {Object.entries(r.detalle).map(([k, v], i) => (
                        <span key={k}>
                          {i > 0 && ' · '}
                          {`${NOMBRE_DETALLE[k] ?? k}: ${valorDetalle(v)}`}
                        </span>
                      ))}
                    </p>
                  )}
                  {r.entidadId && <p className="break-all text-xs text-luna-600">{`Registro: ${r.entidadId}`}</p>}
                </Tarjeta>
              </li>
            ))}
          </ul>
          {datos.paginas > 1 && (
            <nav className="flex flex-wrap gap-3" aria-label="Páginas de la bitácora">
              <Boton variante="secundario" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
                Anterior
              </Boton>
              <Boton variante="secundario" disabled={pagina >= datos.paginas} onClick={() => setPagina(pagina + 1)}>
                Siguiente
              </Boton>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
