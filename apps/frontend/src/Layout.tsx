import {
  Archive,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Gamepad2,
  Flower2,
  House,
  Leaf,
  ListChecks,
  LogOut,
  Map,
  Medal,
  Menu,
  MessagesSquare,
  Package,
  Plus,
  ScrollText,
  ShieldCheck,
  Sprout,
  Trophy,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { NOMBRE_ROL, type Rol } from '@nexo/shared';
import { Ajustes } from './ajustes';
import { useSesion } from './sesion';
import { EnlaceBoton } from './ui';

interface Destino {
  a: string;
  texto: string;
  Icono: LucideIcon;
}

const DESTINOS: Record<Rol, Destino[]> = {
  RESPONSABLE: [
    { a: '/panel', texto: 'Inicio', Icono: House },
    { a: '/panel/ciclos', texto: 'Actividades', Icono: ListChecks },
    { a: '/panel/registrar', texto: 'Registrar', Icono: Plus },
    { a: '/panel/voluntarios', texto: 'Voluntarios', Icono: Users },
    { a: '/panel/plantas', texto: 'Plantas', Icono: Leaf },
    { a: '/panel/virtual', texto: 'Huerto virtual', Icono: Flower2 },
    { a: '/panel/misiones', texto: 'Misiones y puntos', Icono: Medal },
    { a: '/panel/bodega', texto: 'Bodega', Icono: Archive },
    { a: '/panel/produccion', texto: 'Producción', Icono: Package },
    { a: '/panel/huerto', texto: 'Datos del huerto', Icono: Sprout },
    { a: '/panel/foro', texto: 'Foro', Icono: MessagesSquare },
  ],
  TECNICO_MSP: [
    { a: '/panel', texto: 'Resumen', Icono: House },
    { a: '/panel/solicitudes', texto: 'Solicitudes', Icono: ClipboardCheck },
    { a: '/panel/evidencias', texto: 'Evidencias', Icono: ShieldCheck },
    { a: '/panel/catalogo', texto: 'Catálogo', Icono: Leaf },
    { a: '/panel/niveles', texto: 'Niveles', Icono: Medal },
    { a: '/panel/registro', texto: 'Registro de huertos', Icono: FileSpreadsheet },
    { a: '/panel/moderacion', texto: 'Moderación del foro', Icono: MessagesSquare },
    { a: '/panel/bitacora', texto: 'Bitácora', Icono: ScrollText },
    { a: '/panel/estadisticas', texto: 'Estadísticas', Icono: BarChart3 },
  ],
  ADMIN: [
    { a: '/panel', texto: 'Estado del sistema', Icono: Database },
    { a: '/panel/usuarios', texto: 'Cuentas', Icono: Users },
    { a: '/panel/bitacora', texto: 'Bitácora', Icono: ScrollText },
  ],
};

export function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/logo.svg" alt="" className="size-9" />
      <span className={`font-display text-2xl font-black tracking-tight ${claro ? 'text-white' : 'text-luna-800'}`}>Hampi Yura</span>
    </span>
  );
}

function SaltarContenido() {
  return (
    <a
      href="#contenido"
      className="sr-only z-50 rounded-xl bg-papel font-bold shadow-flotante focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:px-4 focus:py-3"
    >
      Saltar al contenido
    </a>
  );
}

// Todos los enlaces del menú tienen el mismo estilo; el de la página abierta se resalta.
const claseEnlace = ({ isActive }: { isActive: boolean }) =>
  `presionable flex min-h-12 items-center gap-3 rounded-2xl px-4 font-bold ${
    isActive ? 'bg-primary-50 text-primary-700' : 'text-luna-600 hover:bg-tierra-100 hover:text-luna-800'
  }`;

/** Panel privado. Móvil: un solo menú desplegable arriba; escritorio: menú lateral. */
export function Layout() {
  const { yo, salir, huertoId, elegirHuerto } = useSesion();
  const navegar = useNavigate();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [loc.pathname]);
  if (!yo) return null;
  const destinos = DESTINOS[yo.rol];
  const cerrar = () => {
    salir();
    navegar('/login');
  };
  const huerto = yo.huertos.find((h) => h.id === huertoId);

  const iniciales = yo.nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  // Bloque de la cuenta: separado del menú por una línea, con las iniciales, el rol y
  // «Cerrar sesión» con el mismo estilo que los enlaces del menú.
  const pie = (
    <div className="mt-4 space-y-2 border-t border-tierra-300 pt-4">
      <div className="flex items-center gap-3 px-2">
        <span
          aria-hidden="true"
          translate="no"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-50 font-bold text-primary-700"
        >
          {iniciales}
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold" translate="no">
            {yo.nombre}
          </p>
          <p className="text-sm text-luna-600">{NOMBRE_ROL[yo.rol]}</p>
        </div>
      </div>
      {yo.rol === 'RESPONSABLE' && yo.huertos.length > 1 && (
        <label className="block px-2 text-sm font-bold">
          Huerto
          <select
            value={huertoId ?? ''}
            onChange={(e) => elegirHuerto(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border-2 border-tierra-300 bg-papel px-3"
          >
            {yo.huertos.map((h) => (
              <option key={h.id} value={h.id}>
                {h.nombre}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        onClick={cerrar}
        className="presionable flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 font-bold text-luna-600 hover:bg-tierra-100 hover:text-luna-800"
      >
        <LogOut aria-hidden="true" className="size-5" />
        Cerrar sesión
      </button>
    </div>
  );

  return (
    <div className="min-h-dvh md:flex">
      <SaltarContenido />
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto border-r border-tierra-300 bg-papel px-5 py-6 md:flex">
        {/* La rueda de idioma y tema va arriba a la derecha en todas las pantallas. */}
        <div className="flex items-center justify-between gap-2">
          <Link to="/" aria-label="Hampi Yura, ir a la portada pública" className="inline-flex min-h-11 items-center">
            <Marca />
          </Link>
          <Ajustes lugar="lateral" estrecho />
        </div>
        {huerto && <p className="mt-3 text-sm font-bold text-luna-600">{huerto.nombre}</p>}
        <nav aria-label="Principal" className="mt-6 flex flex-1 flex-col gap-1">
          {destinos.map(({ a, texto, Icono }) => (
            <NavLink key={a} to={a} end={a === '/panel'} className={claseEnlace}>
              <Icono aria-hidden="true" className="size-5" />
              {texto}
            </NavLink>
          ))}
        </nav>
        {pie}
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 px-4 pt-4 md:hidden">
          <Link to="/" aria-label="Hampi Yura, ir a la portada pública" className="inline-flex min-h-11 items-center">
            <Marca />
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-controls="menu-movil"
              className="presionable flex min-h-11 items-center gap-2 rounded-2xl bg-papel px-4 font-bold shadow-tarjeta"
            >
              {menu ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
              <span className="max-[400px]:sr-only">Menú</span>
            </button>
            <Ajustes lugar="movil" />
          </div>
        </header>
        {menu && (
          <div id="menu-movil" className="aparecer mx-4 mt-3 space-y-3 rounded-tarjeta bg-papel p-3 shadow-flotante md:hidden">
            <nav aria-label="Menú completo" className="grid gap-1">
              {destinos.map(({ a, texto, Icono }) => (
                <NavLink key={a} to={a} end={a === '/panel'} className={claseEnlace}>
                  <Icono aria-hidden="true" className="size-5" />
                  {texto}
                </NavLink>
              ))}
            </nav>
            {pie}
          </div>
        )}

        <main id="contenido" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12 pt-5 md:px-10 md:pt-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const PUBLICOS: Destino[] = [
  { a: '/mapa', texto: 'Mapa', Icono: Map },
  { a: '/ranking', texto: 'Ranking', Icono: Trophy },
  { a: '/estadisticas', texto: 'Estadísticas', Icono: BarChart3 },
  { a: '/plantas', texto: 'Plantas', Icono: Leaf },
  { a: '/saberes', texto: 'Saberes', Icono: BookOpen },
  { a: '/jugar', texto: 'Jugar', Icono: Gamepad2 },
  { a: '/foro', texto: 'Foro', Icono: MessagesSquare },
];

/** Parte pública (sin iniciar sesión): consulta de huertos, estadísticas, saberes y solicitud de huerto. */
export function LayoutPublico() {
  const { yo } = useSesion();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [loc.pathname]);

  const enlaces = PUBLICOS.map(({ a, texto, Icono }) => (
    <NavLink
      key={a}
      to={a}
      className={({ isActive }) =>
        `presionable flex min-h-11 items-center gap-2 rounded-2xl px-3 font-bold whitespace-nowrap xl:px-1.5 ${isActive ? 'bg-primary-50 text-primary-700' : 'text-luna-600 hover:bg-tierra-100 hover:text-luna-800'}`
      }
    >
      <Icono aria-hidden="true" className="size-5 xl:hidden min-[1600px]:block" />
      {texto}
    </NavLink>
  ));
  const cuenta = yo ? (
    <EnlaceBoton to="/panel" variante="secundario" className="pl-4">
      <UserRound aria-hidden="true" className="size-5 shrink-0" />
      Mi panel
    </EnlaceBoton>
  ) : (
    <EnlaceBoton to="/login" variante="secundario" className="pl-4">
      <UserRound aria-hidden="true" className="size-5 shrink-0" />
      Ingresar
    </EnlaceBoton>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <SaltarContenido />
      <header className="sticky top-0 z-40 border-b border-tierra-300 bg-papel/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" aria-label="Hampi Yura, inicio" className="inline-flex min-h-11 shrink-0 items-center">
            <Marca />
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-0.5 xl:flex">
            {enlaces}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 xl:flex">
              {cuenta}
              <EnlaceBoton to="/solicitar">Solicitar huerto</EnlaceBoton>
            </div>
            <button
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-controls="menu-publico"
              className="presionable flex min-h-11 items-center gap-2 rounded-2xl px-3 font-bold xl:hidden"
            >
              {menu ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
              <span className="max-[400px]:sr-only">Menú</span>
            </button>
            <Ajustes />
          </div>
        </div>
        {menu && (
          <div id="menu-publico" className="aparecer border-t border-tierra-300 px-4 pb-4 xl:hidden">
            <nav aria-label="Principal" className="grid gap-1 py-3">
              {enlaces}
            </nav>
            <div className="grid gap-2 sm:grid-cols-2">
              {cuenta}
              <EnlaceBoton to="/solicitar">Solicitar huerto</EnlaceBoton>
            </div>
          </div>
        )}
      </header>
      <main id="contenido" className="mx-auto min-h-dvh w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-tierra-300 bg-papel">
        {/* Pie centrado: igual en los tres idiomas y en todos los anchos. */}
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-3 text-center text-sm text-luna-600">
          <nav aria-label="Pie de página">
            <ul className="flex flex-col items-center sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6">
              {[
                ['/puntos', 'Cómo funcionan los puntos'],
                ['/terminos', 'Términos y condiciones'],
                ['/privacidad', 'Política de privacidad'],
              ].map(([to, texto]) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="inline-flex min-h-11 items-center font-bold text-luna-800 underline underline-offset-4 hover:text-primary-700"
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Igual en los tres idiomas: no se traduce. */}
          <p className="pb-1" translate="no">
            © 2026 Hampi Yura · Nexo
          </p>
        </div>
      </footer>
    </div>
  );
}
