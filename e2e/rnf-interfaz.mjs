// Verificación de los requisitos no funcionales de la interfaz (RNF-001, 003, 004, 005, 014 y 017).
// No forma parte del CI: informa qué criterios se cumplen hoy, para registrar las ejecuciones de los casos de prueba.
// Ejecutar con la aplicación corriendo: node e2e/rnf-interfaz.mjs
// Variables: BASE_URL (por defecto http://localhost:5173), DEMO_PASSWORD y CHROME_PATH (navegador Chrome o Edge instalado, opcional).
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const CLAVE = process.env.DEMO_PASSWORD ?? 'HuertoDemo2026';
const ANCHOS = [360, 768, 1024, 1366, 1920];
const resultados = [];
const anotar = (caso, rnf, criterio, cumple, detalle) => resultados.push({ caso, rnf, criterio, cumple, detalle });

const PUBLICAS = [
  '/',
  '/mapa',
  '/ranking',
  '/estadisticas',
  '/plantas',
  '/saberes',
  '/jugar',
  '/foro',
  '/solicitar',
  '/puntos',
  '/privacidad',
  '/login',
];
const ROLES = {
  'demo@nexo.test': [
    '/panel',
    '/panel/ciclos',
    '/panel/registrar',
    '/panel/voluntarios',
    '/panel/plantas',
    '/panel/virtual',
    '/panel/misiones',
    '/panel/bodega',
    '/panel/produccion',
    '/panel/huerto',
  ],
  'tecnico@nexo.test': [
    '/panel',
    '/panel/solicitudes',
    '/panel/evidencias',
    '/panel/catalogo',
    '/panel/niveles',
    '/panel/registro',
    '/panel/moderacion',
  ],
  'admin@nexo.test': ['/panel', '/panel/usuarios'],
};

const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

/** Abre un contexto (con sesión si se da un correo) y devuelve la página y los fallos que observe. */
async function abrir(ancho, correo, escala = 1, tema = null) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 800 }, deviceScaleFactor: escala, locale: 'es-EC' });
  if (tema) await ctx.addInitScript((t) => localStorage.setItem('nexo.tema', t), tema);
  const page = await ctx.newPage();
  const fallos = [];
  page.on(
    'console',
    (m) =>
      m.type() === 'error' &&
      !/tile\.openstreetmap|ERR_TUNNEL|ERR_CONNECTION|Failed to load resource/.test(m.text()) &&
      fallos.push(`consola: ${m.text().slice(0, 120)}`),
  );
  page.on('pageerror', (e) => fallos.push(`excepción: ${e.message.slice(0, 120)}`));
  page.on('response', (r) => r.status() >= 500 && fallos.push(`${r.status()} ${r.url()}`));
  if (correo) {
    await page.goto(BASE + '/login');
    await page.getByLabel('Correo').fill(correo);
    await page.getByLabel('Contraseña', { exact: true }).fill(CLAVE);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForURL(/\/panel$/);
  }
  return { ctx, page, fallos };
}

async function visitar(page, ruta) {
  await page.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);
}

const desborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function axeGraves(page) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.leaflet-container').analyze();
  return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id);
}

// ── RNF-014 y RNF-004: anchos de pantalla, ampliación al 200 % y axe; RNF-005: errores en la consola ──
const desbordes = [];
const violaciones = [];
const fallosTotales = [];
let visitas = 0;
for (const ancho of ANCHOS) {
  for (const [correo, rutas] of [[null, PUBLICAS], ...Object.entries(ROLES)]) {
    const { ctx, page, fallos } = await abrir(ancho, correo);
    for (const ruta of rutas) {
      await visitar(page, ruta);
      visitas++;
      const d = await desborde(page);
      if (d > 0) desbordes.push(`${ruta} a ${ancho} px (+${d} px)`);
      if (ancho === 360 || ancho === 1366) for (const v of await axeGraves(page)) violaciones.push(`${ruta} a ${ancho} px: ${v}`);
    }
    fallosTotales.push(...fallos);
    await ctx.close();
  }
}
anotar(
  'P-049',
  'RNF-014',
  `Sin desborde horizontal en ${ANCHOS.join(', ')} px (${visitas} pantallas)`,
  desbordes.length === 0,
  desbordes.join('; ') || 'ninguno',
);
anotar(
  'P-039',
  'RNF-004',
  'axe sin violaciones serias ni críticas en todas las pantallas (360 y 1366 px)',
  violaciones.length === 0,
  violaciones.join('; ') || 'ninguna',
);
anotar(
  'P-040',
  'RNF-005',
  'Sin errores de consola, excepciones ni respuestas 500 al recorrer los cuatro perfiles',
  fallosTotales.length === 0,
  [...new Set(fallosTotales)].slice(0, 8).join('; ') || 'ninguno',
);

// Tema oscuro: axe (contraste incluido) en todas las pantallas, y la rueda guarda el tema elegido.
{
  const oscuro = [];
  for (const ancho of [360, 1366]) {
    for (const [correo, rutas] of [[null, PUBLICAS], ...Object.entries(ROLES)]) {
      const { ctx, page } = await abrir(ancho, correo, 1, 'oscuro');
      for (const ruta of rutas) {
        await visitar(page, ruta);
        for (const v of await axeGraves(page)) oscuro.push(`${ruta} a ${ancho} px: ${v}`);
      }
      await ctx.close();
    }
  }
  anotar(
    'P-039',
    'RNF-004',
    'Tema oscuro: axe sin violaciones serias ni críticas (contraste incluido) en todas las pantallas (360 y 1366 px)',
    oscuro.length === 0,
    oscuro.join('; ') || 'ninguna',
  );

  const { ctx, page } = await abrir(1366, null);
  await visitar(page, '/');
  await page.getByRole('button', { name: 'Idioma y tema' }).click();
  await page.getByRole('radio', { name: 'Oscuro' }).check();
  await page.reload();
  const tema = await page.evaluate(() => document.documentElement.dataset.tema);
  const fondo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  anotar(
    'P-039',
    'RNF-004',
    'La rueda «Idioma y tema» cambia a tema oscuro y lo mantiene al volver a cargar',
    tema === 'oscuro' && fondo !== 'rgb(251, 246, 238)',
    `tema ${tema}, fondo ${fondo}`,
  );
  await ctx.close();
}

// La barra superior pública tiene los mismos elementos, en una fila y sin desbordes, en los tres idiomas.
{
  const diferencias = [];
  for (const ancho of [360, 1280, 1440]) {
    const vistas = {};
    for (const idioma of ['es', 'en', 'qu']) {
      const { ctx, page } = await abrir(ancho, null);
      await page.addInitScript((i) => localStorage.setItem('nexo.idioma', i), idioma);
      await visitar(page, '/');
      vistas[idioma] = await page.evaluate(() => {
        const fila = document.querySelector('header > div');
        const visibles = [...fila.querySelectorAll('a, button')].filter((e) => e.getClientRects().length > 0);
        // Orden de los controles: rutas de los enlaces, «menu» para el botón Menú y «rueda» para Idioma y tema.
        const orden = visibles.map((e) =>
          e.tagName === 'A' ? e.getAttribute('href') : e.getAttribute('aria-controls') === 'menu-publico' ? 'menu' : 'rueda',
        );
        return {
          controles: visibles.length,
          orden: orden.join(' '),
          // «Ingresar» lleva el ícono de usuario, decorativo para que su nombre siga siendo el texto.
          icono: Boolean(fila.querySelector('a[href="/login"] svg[aria-hidden="true"]')),
          alto: Math.round(fila.getBoundingClientRect().height),
          // Lo que sobresale del borde interior (también cuenta si invade el margen interno de la fila).
          sobra: Math.max(
            fila.scrollWidth - fila.clientWidth,
            Math.round(
              Math.max(...visibles.map((e) => e.getBoundingClientRect().right)) -
                (fila.getBoundingClientRect().right - parseFloat(getComputedStyle(fila).paddingRight)),
            ),
          ),
        };
      });
      await ctx.close();
    }
    for (const idioma of ['en', 'qu']) {
      const a = vistas.es;
      const v = vistas[idioma];
      if (v.controles !== a.controles || v.orden !== a.orden || !v.icono || v.alto !== a.alto || v.sobra > 0)
        diferencias.push(`${idioma} a ${ancho} px: ${JSON.stringify(v)} frente a es ${JSON.stringify(a)}`);
    }
    // A la derecha van «Ingresar», «Solicitar huerto» y la rueda (en celular: «Menú» y la rueda).
    const derecha = ancho >= 1280 ? '/login /solicitar rueda' : 'menu rueda';
    if (!vistas.es.icono) diferencias.push(`«Ingresar» sin ícono a ${ancho} px`);
    if (!vistas.es.orden.endsWith(derecha)) diferencias.push(`orden a ${ancho} px: ${vistas.es.orden}`);
  }
  anotar(
    'P-049',
    'RNF-014',
    'La barra superior pública es igual en español, inglés y kichwa (mismos controles en el orden Ingresar con ícono de usuario, Solicitar huerto y rueda; misma altura; sin desborde) a 360, 1280 y 1440 px',
    diferencias.length === 0,
    diferencias.join('; ') || 'igual en los tres idiomas',
  );
}

// Ampliación al 200 %: una pantalla de 1366 px vista al 200 % equivale a 683 px con escala 2.
{
  const zoom = [];
  for (const [correo, rutas] of [
    [null, PUBLICAS],
    ['demo@nexo.test', ROLES['demo@nexo.test']],
  ]) {
    const { ctx, page } = await abrir(683, correo, 2);
    for (const ruta of rutas) {
      await visitar(page, ruta);
      const d = await desborde(page);
      if (d > 0) zoom.push(`${ruta} (+${d} px)`);
    }
    await ctx.close();
  }
  anotar('P-039', 'RNF-004', 'Con ampliación al 200 % no hay desplazamiento horizontal', zoom.length === 0, zoom.join('; ') || 'ninguno');
}

// Objetivos táctiles de al menos 44 × 44 px en celular.
{
  const pequenos = [];
  for (const [correo, rutas] of [
    [null, PUBLICAS],
    ['demo@nexo.test', ROLES['demo@nexo.test']],
  ]) {
    const { ctx, page } = await abrir(360, correo);
    for (const ruta of rutas) {
      await visitar(page, ruta);
      const n = await page.evaluate(
        () =>
          [...document.querySelectorAll('button, [role=button], input[type=checkbox], input[type=radio], select, nav a, header a')]
            // Excepciones de WCAG 2.5.8: un enlace dentro de una frase no cuenta, y en una casilla
            // la zona táctil es la etiqueta que la envuelve.
            .filter((e) => e.offsetParent !== null && !(e.tagName === 'A' && e.closest('p')))
            .map((e) =>
              ((e.type === 'checkbox' || e.type === 'radio') && e.closest('label') ? e.closest('label') : e).getBoundingClientRect(),
            )
            .filter((r) => r.width > 0 && (r.width < 44 || r.height < 44)).length,
      );
      if (n) pequenos.push(`${ruta}: ${n}`);
    }
    await ctx.close();
  }
  anotar(
    'P-039',
    'RNF-004',
    'Botones, casillas y enlaces de navegación de al menos 44 × 44 px a 360 px',
    pequenos.length === 0,
    pequenos.join('; ') || 'ninguno',
  );
}

// ── RNF-001: tareas frecuentes a un toque del menú del responsable ──
{
  const { ctx, page } = await abrir(1366, 'demo@nexo.test');
  // El menú se dibuja después de leer la sesión: se espera a que aparezca antes de contar.
  await page.getByRole('navigation').getByRole('link', { name: 'Inicio' }).first().waitFor();
  const faltan = [];
  for (const nombre of ['Registrar', 'Misiones y puntos', 'Voluntarios'])
    if (!(await page.getByRole('navigation').getByRole('link', { name: nombre }).count())) faltan.push(nombre);
  anotar(
    'P-036',
    'RNF-001',
    'Registrar, ver los puntos y agregar voluntarios están a un toque desde el menú del panel',
    faltan.length === 0,
    faltan.length ? `faltan: ${faltan.join(', ')}` : 'los tres en el menú principal',
  );
  // Cada pantalla del panel tiene un título h1 y una frase de propósito.
  const sinProposito = [];
  for (const ruta of ROLES['demo@nexo.test']) {
    await visitar(page, ruta);
    const tiene = await page.evaluate(() => {
      const h1 = document.querySelector('main h1');
      const p = h1?.parentElement?.querySelector('p') ?? h1?.nextElementSibling;
      return !!h1 && !!p && (p.textContent ?? '').trim().length > 20;
    });
    if (!tiene) sinProposito.push(ruta);
  }
  anotar(
    'P-036',
    'RNF-001',
    'Cada pantalla del panel tiene título y una frase que dice para qué sirve',
    sinProposito.length === 0,
    sinProposito.join(', ') || 'todas',
  );

  // ── RNF-003: progreso visible de misiones y niveles ──
  await visitar(page, '/panel/misiones');
  const barras = await page.getByRole('progressbar').count();
  const textoProgreso = await page.getByText(/\d+ de \d+/).count();
  anotar(
    'P-038',
    'RNF-003',
    'Las misiones muestran su progreso (barra o «N de M»)',
    barras + textoProgreso > 0,
    `${barras} barras, ${textoProgreso} textos «N de M»`,
  );
  await visitar(page, '/panel');
  const novedades = await page.getByText(/desde tu último ingreso|novedades/i).count();
  anotar(
    'P-038',
    'RNF-003',
    'El panel avisa los puntos e insignias nuevos desde el último ingreso',
    novedades > 0,
    novedades ? 'aviso visible' : 'no hay aviso de novedades',
  );
  await ctx.close();
}

// ── RNF-017: aviso de salud en la ficha de una planta ──
{
  const { ctx, page } = await abrir(1366, null);
  await visitar(page, '/plantas');
  await page.locator('a[href^="/plantas/"]').first().click();
  await page.waitForURL(/\/plantas\/.+/);
  // La ficha carga los datos después de montar: se espera el título de la planta.
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page
    .getByRole('link', { name: /^Fuente/ })
    .first()
    .waitFor()
    .catch(() => undefined);
  const aviso = await page.getByText(/no reemplaza la consulta/i).count();
  const contra = await page.getByText(/contraindicaciones/i).count();
  anotar(
    'P-052',
    'RNF-017',
    'La ficha de la planta muestra el aviso «no reemplaza la consulta con un profesional de salud»',
    aviso > 0,
    aviso ? 'aviso visible' : 'sin aviso',
  );
  anotar('P-052', 'RNF-017', 'La ficha pública muestra las contraindicaciones', contra > 0, contra ? 'visibles' : 'no se muestran');
  await ctx.close();
}

await navegador.close();
for (const r of resultados) console.log(`${r.cumple ? 'CUMPLE   ' : 'NO CUMPLE'} | ${r.caso} | ${r.rnf} | ${r.criterio} | ${r.detalle}`);
console.log(`\n${resultados.filter((r) => r.cumple).length} de ${resultados.length} criterios se cumplen.`);
