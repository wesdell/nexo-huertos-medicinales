import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Requiere la aplicación con los datos demo: docker compose up --build
const CLAVE = process.env.DEMO_PASSWORD ?? 'HuertoDemo2026';

/** Falla si axe encuentra violaciones serias o críticas de WCAG 2.1 AA en la página actual. */
async function sinViolaciones(page: Page) {
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    // Los mosaicos de OpenStreetMap son contenido de terceros.
    .exclude('.leaflet-container')
    .analyze();
  const graves = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

async function ingresar(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(CLAVE);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/panel$/);
}

test('público: portada, mapa, ranking, estadísticas, plantas, saberes, foro y solicitud', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Huertos medicinales comunitarios');
  await expect(page.getByText('Huertos activos')).toBeVisible();
  await sinViolaciones(page);

  for (const [ruta, titulo] of [
    ['/mapa', 'Mapa de huertos'],
    ['/ranking', 'Ranking de huertos'],
    ['/estadisticas', 'Estadísticas'],
    ['/plantas', 'Catálogo de plantas medicinales'],
    ['/saberes', 'Saberes ancestrales del huerto'],
    ['/foro', 'Foro de saberes'],
    ['/puntos', 'Cómo funcionan los puntos'],
  ]) {
    await page.goto(ruta);
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
    await sinViolaciones(page);
  }

  // Ficha pública con espejo digital
  await page.goto('/ranking');
  await page.getByRole('link', { name: 'Huerto Sumak Kawsay' }).first().click();
  await expect(page.getByRole('heading', { name: 'Huerto virtual' })).toBeVisible();
  await sinViolaciones(page);

  // Ficha de una planta: dosis, contraindicaciones y fuentes (antes la página quedaba en blanco)
  await page.goto('/plantas');
  // Cada tarjeta del catálogo muestra la foto real de la planta, con texto alternativo
  const fotoTarjeta = page.getByRole('img', { name: 'Foto de Albahaca (Ocimum basilicum)' });
  await fotoTarjeta.scrollIntoViewIfNeeded();
  await expect(fotoTarjeta).toBeVisible();
  expect(await fotoTarjeta.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await page
    .getByRole('link', { name: /Albahaca/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Albahaca' })).toBeVisible();
  await expect(page.getByText('Contraindicaciones')).toBeVisible();
  // Las fuentes se muestran solo como «Fuente 1», «Fuente 2», y abren la fuente en otra pestaña
  const fuente = page.getByRole('link', { name: /^Fuente 1/ });
  await expect(fuente).toHaveAttribute('target', '_blank');
  await expect(fuente).toHaveAttribute('href', /^https:\/\//);
  // La ficha muestra la foto con el autor, la licencia y el enlace a Wikimedia Commons
  await expect(page.getByRole('img', { name: 'Foto de Albahaca (Ocimum basilicum)' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver en Wikimedia Commons' })).toHaveAttribute('href', /commons\.wikimedia\.org/);
  await sinViolaciones(page);

  // Solicitud: errores claros y envío
  await page.goto('/solicitar');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByRole('alert')).toContainText('Escribe el nombre del huerto, por ejemplo');
  await sinViolaciones(page);
});

test('responsable: panel, actividades y registro de un paso con evidencia', async ({ page }) => {
  await ingresar(page, 'demo@nexo.test');
  await expect(page.getByRole('heading', { name: /Hola, Rosa/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Qué sigue en cada planta' })).toBeVisible();
  // Aviso de lo nuevo desde la última visita (RNF-003): puntos e insignia que aún no había visto.
  await expect(page.getByRole('heading', { name: 'Novedades desde tu último ingreso' })).toBeVisible();
  await expect(page.getByText('Botica comunitaria', { exact: false }).first()).toBeVisible();
  await sinViolaciones(page);

  // El foro se abre dentro del panel y conserva el menú; el hilo y el regreso también.
  if (!(await page.getByRole('link', { name: 'Foro', exact: true }).first().isVisible()))
    await page.getByRole('button', { name: 'Menú' }).click();
  await page.getByRole('link', { name: 'Foro', exact: true }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/panel\/foro$/);
  await expect(page.getByRole('heading', { name: 'Foro de saberes' })).toBeVisible();
  await page.locator('main a[href^="/panel/foro/"]').first().click();
  await expect(page).toHaveURL(/\/panel\/foro\/.+/);
  await page.getByRole('link', { name: 'Foro', exact: true }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/panel\/foro$/);

  for (const [ruta, titulo] of [
    ['/panel/ciclos', 'Actividades'],
    ['/panel/voluntarios', 'Voluntarios'],
    ['/panel/plantas', 'Plantas del huerto'],
    ['/panel/misiones', 'Misiones y puntos'],
    ['/panel/bodega', 'Bodega'],
    ['/panel/produccion', 'Producción'],
    ['/panel/huerto', 'Datos del huerto'],
  ]) {
    await page.goto(ruta);
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
    await sinViolaciones(page);
  }

  // Registrar un riego (repetible) en el ciclo de toronjil
  await page.goto('/panel/registrar');
  await page.getByRole('link', { name: /Toronjil/ }).click();
  await page.getByLabel(/^Riego/).check();
  await page.getByRole('button', { name: 'Registrar actividad' }).click();
  await expect(page.getByRole('alert')).toContainText('Marca quién participó');
  await page.getByLabel('Método de riego').selectOption('REGADERA');
  await page.getByLabel('Rosa Cachimuel').fill('1');
  await page.locator('input[type=file]').setInputFiles({
    name: 'riego.png',
    mimeType: 'image/png',
    buffer: Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000', 'hex'),
  });
  await sinViolaciones(page);
  await page.getByRole('button', { name: 'Registrar actividad' }).click();
  const aviso = page.getByRole('button', { name: 'Registrar de todas formas' });
  // Según la hora en que corra la prueba puede haber recomendaciones del calendario: se confirman.
  await Promise.race([aviso.waitFor().then(() => aviso.click()), page.waitForURL(/\/panel\/virtual/)]).catch(() => undefined);
  await expect(page).toHaveURL(/\/panel\/virtual/);
  await expect(page.getByText(/Los puntos llegarán cuando el MSP valide/)).toBeVisible();
  await sinViolaciones(page);
});

test('técnico del MSP: bandejas y validación de una evidencia', async ({ page }) => {
  await ingresar(page, 'tecnico@nexo.test');
  await expect(page.getByRole('heading', { name: 'Panel del MSP' })).toBeVisible();
  await sinViolaciones(page);
  for (const [ruta, titulo] of [
    ['/panel/solicitudes', 'Solicitudes de huerto'],
    ['/panel/catalogo', 'Catálogo de plantas'],
    ['/panel/niveles', 'Niveles por experiencia'],
    ['/panel/registro', 'Registro de huertos'],
    ['/panel/moderacion', 'Moderación del foro'],
    ['/panel/estadisticas', 'Estadísticas'],
    ['/panel/evidencias', 'Evidencias'],
  ]) {
    await page.goto(ruta);
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
    await sinViolaciones(page);
  }
  // Ningún destino del menú del técnico saca del panel (Estadísticas y Foro se abren dentro).
  for (const href of await page
    .getByRole('navigation', { name: /^(Principal|Menú completo)$/ })
    .getByRole('link')
    .evaluateAll((enlaces) => enlaces.map((e) => e.getAttribute('href'))))
    expect(href).toMatch(/^\/panel/);
  const validar = page.getByRole('button', { name: 'Evidencia válida' }).first();
  if (await validar.isVisible()) {
    await validar.click();
    await expect(page.getByText(/Evidencia aprobada: \+\d+ puntos/)).toBeVisible();
    // La decisión queda en la bitácora (RNF-010).
    await page.goto('/panel/bitacora');
    await expect(page.getByRole('heading', { level: 1, name: 'Bitácora de decisiones' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Aprobó una evidencia' }).first()).toBeVisible();
    await sinViolaciones(page);
  }
});

test('administrador: estado del sistema y cuentas', async ({ page }) => {
  await ingresar(page, 'admin@nexo.test');
  await expect(page.getByRole('heading', { name: 'Estado del sistema' })).toBeVisible();
  // Sin versión ni aviso de Mailpit; restaurar pide confirmación y no avanza sin la casilla.
  await expect(page.getByText(/en línea desde|Mailpit/)).toHaveCount(0);
  await sinViolaciones(page);
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'respaldo.sql', mimeType: 'application/sql', buffer: Buffer.from('SELECT 1;') });
  const dialogo = page.getByRole('dialog', { name: '¿Restaurar este respaldo?' });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('button', { name: 'Sí, restaurar' })).toBeDisabled();
  await sinViolaciones(page);
  await dialogo.getByRole('checkbox').check();
  await dialogo.getByRole('button', { name: 'Sí, restaurar' }).click();
  // El archivo no es un respaldo: la base no cambia y se explica por qué.
  await expect(page.getByText(/no es un respaldo de Hampi Yura/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Estado del sistema' })).toBeVisible();
  // Correo de prueba: en desarrollo va a Mailpit y la pantalla lo dice.
  const probar = page.getByRole('button', { name: 'Enviar correo de prueba' });
  await probar.click();
  await expect(page.getByText(/servidor de prueba Mailpit/)).toBeVisible();
  // axe mide el contraste del botón cuando terminó su transición de color (160 ms) al salir de «Enviando…».
  await expect(probar).toBeEnabled();
  await page.waitForTimeout(300);
  await sinViolaciones(page);
  await page.goto('/panel/usuarios');
  await expect(page.getByRole('heading', { name: 'Cuentas' })).toBeVisible();
  await sinViolaciones(page);
  await page.goto('/panel/bitacora');
  await expect(page.getByRole('heading', { level: 1, name: 'Bitácora de decisiones' })).toBeVisible();
  await sinViolaciones(page);
});

test('idiomas y juego: inglés y kichwa, y el juego guía el orden de los pasos', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('idioma-puesto')) {
      localStorage.setItem('nexo.idioma', 'en');
      sessionStorage.setItem('idioma-puesto', '1');
    }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Community medicinal gardens');

  await page.goto('/jugar');
  await expect(page.getByText('Step 1 of 13', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Watering can' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not yet. Next up: Soil preparation.' })).toBeAttached();
  await page.getByRole('button', { name: 'Hoe' }).click();
  await expect(page.getByText('Step 2 of 13', { exact: true })).toBeVisible();
  await sinViolaciones(page);

  await page.evaluate(() => localStorage.setItem('nexo.idioma', 'qu'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'qu');
  await expect(page.getByText('Yurata akllay')).toBeVisible();
});

test('rueda de idioma y tema: tres idiomas y tema oscuro guardado, sin violaciones de contraste', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Idioma y tema' }).click();
  const idiomas = page.getByRole('group', { name: 'Idioma y tema' }).getByRole('radio');
  await expect(idiomas).toHaveCount(5);
  for (const nombre of ['Español', 'English', 'Kichwa', 'Claro', 'Oscuro'])
    await expect(page.getByRole('radio', { name: nombre, exact: true })).toBeAttached();
  await page.getByRole('radio', { name: 'Oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
  await page.keyboard.press('Escape');
  await sinViolaciones(page);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
  await page.getByRole('button', { name: 'Idioma y tema' }).click();
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // El panel sigue abierto después de cambiar de idioma.
  await expect(page.getByRole('radio', { name: 'Light' })).toBeVisible();
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  await page.evaluate(() => localStorage.removeItem('nexo.idioma'));
});

test('retroalimentación de v1.0.0: términos, reglas del foro y huerto virtual con tipo y cerca (P-053 a P-055)', async ({
  page,
  request,
}) => {
  // P-053, paso 3: los términos son públicos, sin la fecha de versión a la vista, y con las reglas del foro numeradas.
  await page.goto('/terminos');
  await expect(page.getByRole('heading', { level: 1, name: 'Términos y condiciones' })).toBeVisible();
  await expect(page.getByText(/Versión del/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Reglas de participación del foro' })).toBeVisible();
  await sinViolaciones(page);

  // P-053 y P-054, paso 1: la solicitud no se envía sin aceptar los términos ni las reglas.
  await page.goto('/solicitar');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.',
  );
  // Las reglas del foro son parte de los términos: una sola casilla y un solo mensaje.
  await expect(page.getByRole('checkbox', { name: /^Acepto los términos y condiciones.*de Hampi Yura\.$/ })).toBeVisible();
  await expect(page.getByRole('alert')).not.toContainText('reglas de participación del foro');

  // La altitud se calcula sola desde el punto (servicio de elevación simulado) y, si falla, se escribe a mano.
  await page.route('https://api.open-meteo.com/v1/elevation**', (r) =>
    r.fulfill({ json: { elevation: [2849.6] }, headers: { 'access-control-allow-origin': '*' } }),
  );
  await page.getByLabel('Latitud').fill('-0.2987');
  await page.getByLabel('Longitud').fill('-78.45');
  await expect(page.getByLabel('Altitud (m)')).toHaveValue('2850');
  await expect(page.getByText('Calculada según el punto del mapa. Puedes corregirla.')).toBeVisible();
  await page.unroute('https://api.open-meteo.com/v1/elevation**');
  await page.route('https://api.open-meteo.com/v1/elevation**', (r) => r.abort());
  await page.getByLabel('Altitud (m)').fill('');
  await page.getByLabel('Longitud').fill('-78.46');
  await expect(page.getByText('No se pudo calcular la altitud. Escríbela a mano.')).toBeVisible();
  await page.getByLabel('Altitud (m)').fill('2800');
  await expect(page.getByLabel('Altitud (m)')).toHaveValue('2800');
  await expect(page.getByText('Sirve para sugerir plantas.')).toHaveCount(0);
  await expect(page.getByText('10 dígitos, por ejemplo 1710034065')).toHaveCount(0);

  // P-001: la cédula y el celular de Ecuador se revisan al salir del campo, y los dos campos quedan alineados.
  const cedula = page.getByLabel('Cédula');
  const celular = page.getByLabel('Celular');
  await cedula.fill('798465132');
  await celular.fill('+593 99 123 4567');
  await cedula.focus();
  await expect(celular).toHaveValue('0991234567');
  await page.getByLabel('Correo').focus();
  await expect(page.getByText('La cédula debe tener 10 dígitos, sin guiones ni espacios, por ejemplo 1710034065.').first()).toBeVisible();
  const [a, b] = [await cedula.boundingBox(), await celular.boundingBox()];
  if ((page.viewportSize()?.width ?? 0) >= 640) {
    expect(Math.round(a!.y)).toBe(Math.round(b!.y));
    expect(Math.round(a!.height)).toBe(Math.round(b!.height));
  }

  // P-055: la ficha pública dibuja el huerto con su tipo y su cerca, con la leyenda en texto.
  await page.goto('/ranking');
  await page.getByRole('link', { name: 'Huerto Sumak Kawsay' }).first().click();
  const figura = page.locator('figure').first();
  await expect(figura.getByText('En tierra · surcos y camellones')).toBeVisible();
  await expect(figura.getByText(/^Cerca /)).toBeVisible();
  await sinViolaciones(page);

  // P-053, pasos 4 y 5: una cuenta nueva creada por el administrador acepta los términos en su primer ingreso.
  const admin = await (await request.post('/api/auth/login', { data: { email: 'admin@nexo.test', password: CLAVE } })).json();
  const correo = `tecnica-ui+${Date.now()}@nexo.test`;
  const creada = await request.post('/api/admin/tecnicos', {
    data: { nombre: 'Técnica UI', email: correo },
    headers: { Authorization: `Bearer ${admin.token}` },
  });
  expect(creada.status()).toBe(201);
  const mailpit = process.env.MAILPIT_URL ?? 'http://localhost:8025';
  let mensajes: { ID: string }[] = [];
  for (let i = 0; i < 20 && !mensajes.length; i++) {
    if (i) await page.waitForTimeout(500);
    mensajes = (await (await request.get(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:${correo}`)}`)).json()).messages;
  }
  const texto = (await (await request.get(`${mailpit}/api/v1/message/${mensajes[0]!.ID}`)).json()).Text as string;
  const temporal = /Contraseña temporal: (\S+)/.exec(texto)![1]!;
  await page.goto('/login');
  await page.getByLabel('Correo').fill(correo);
  await page.getByLabel('Contraseña', { exact: true }).fill(temporal);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/panel\/clave$/);
  await page.getByLabel('Contraseña actual (la del correo)').fill(temporal);
  await page.getByLabel('Nueva contraseña', { exact: true }).fill('clave-tecnica-ui');
  await page.getByLabel('Repite la nueva contraseña').fill('clave-tecnica-ui');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.',
  );
  await sinViolaciones(page);
  await page.getByRole('checkbox', { name: /términos y condiciones/ }).check();
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(page).toHaveURL(/\/panel$/);
  await expect(page.getByRole('heading', { name: 'Panel del MSP' })).toBeVisible();

  // P-054, paso 2: quien ya aceptó las reglas publica sin volver a marcarlas.
  await page.goto('/foro');
  // El foro ya no repite las reglas: están en Términos y condiciones.
  await expect(page.getByRole('heading', { level: 1, name: 'Foro de saberes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Reglas de participación/ })).toHaveCount(0);
  await expect(page.getByText('Solo te lo pedimos una vez', { exact: false })).toHaveCount(0);
});

test('enlaces del pie: la página nueva empieza arriba y el ancla baja a su sección', async ({ page }) => {
  for (const [texto, titulo] of [
    ['Cómo funcionan los puntos', 'Cómo funcionan los puntos'],
    ['Términos y condiciones', 'Términos y condiciones'],
    ['Política de privacidad', 'Política de privacidad'],
  ]) {
    await page.goto('/saberes');
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    await page.getByRole('contentinfo').getByRole('link', { name: texto }).click();
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await expect(page.getByRole('contentinfo')).toContainText('© 2026 Hampi Yura · Nexo');
  // El ranking enlaza a la misma página con el mismo nombre que el pie
  await page.goto('/ranking');
  await page.getByRole('main').getByRole('link', { name: 'Cómo funcionan los puntos' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cómo funcionan los puntos' })).toBeVisible();
  // Con ancla, la página baja hasta la sección pedida
  await page.goto('/terminos#reglas-foro');
  await expect(page.getByRole('heading', { name: 'Reglas de participación del foro' })).toBeInViewport();
});

test('formularios con errores: se escribe y se borra seguido sin perder el foco ni saltar arriba', async ({ page }) => {
  /** Escribe una cadena larga tecla por tecla, la borra de una vez y con Retroceso seguido; el foco y la altura no cambian. */
  async function escribirYBorrar(campo: ReturnType<Page['getByLabel']>) {
    await campo.scrollIntoViewIfNeeded();
    await campo.click();
    const altura = await page.evaluate(() => scrollY);
    await page.keyboard.type('textolargoescritoseguido123', { delay: 15 });
    await expect(campo).toHaveValue('textolargoescritoseguido123');
    await expect(campo).toBeFocused();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('abcdef', { delay: 15 });
    for (let i = 0; i < 6; i++) await page.keyboard.press('Backspace');
    await expect(campo).toHaveValue('');
    await expect(campo).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(altura);
  }
  // Ingreso: el resumen de errores recibe el foco solo al enviar, no con cada tecla.
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Revisa estos datos' })).toBeFocused();
  await escribirYBorrar(page.getByLabel('Contraseña', { exact: true }));
  // Solicitud de huerto: un campo de más abajo, con el resumen visible arriba.
  await page.goto('/solicitar');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Revisa estos datos' })).toBeFocused();
  await escribirYBorrar(page.getByLabel('Nombre completo'));
});
