// Verificación de los requisitos no funcionales (RNF) que se pueden comprobar contra la API en ejecución.
// No forma parte del CI: informa qué criterios se cumplen hoy y cuáles faltan, para registrar las ejecuciones de los casos P-036 a P-052.
// Ejecutar con la aplicación corriendo: node apps/backend/test/rnf.verificacion.mjs
// Variables: API_URL (por defecto http://localhost:3000/api), DEMO_PASSWORD.

const API = process.env.API_URL ?? 'http://localhost:3000/api';
const CLAVE = process.env.DEMO_PASSWORD ?? 'HuertoDemo2026';
const resultados = [];

/** Registra el resultado de un criterio: caso, RNF, criterio, si se cumple y el detalle observado. */
function anotar(caso, rnf, criterio, cumple, detalle) {
  resultados.push({ caso, rnf, criterio, cumple, detalle });
}

async function pedir(ruta, { metodo, body, token, headers = {}, crudo } = {}) {
  const inicio = performance.now();
  const res = await fetch(API + ruta, {
    method: metodo ?? (body ? 'POST' : 'GET'),
    headers: {
      ...(body && !crudo ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: crudo ?? (body ? JSON.stringify(body) : undefined),
  });
  const ms = performance.now() - inicio;
  const texto = await res.text();
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    datos = texto;
  }
  return { status: res.status, datos, headers: res.headers, ms, texto };
}

const login = async (email, password) => pedir('/auth/login', { body: { email, password } });

// ── RNF-002 · Mensajes de error completos ──
{
  const r = await pedir('/publico/solicitudes', {
    body: { nombreHuerto: '', tipo: 'X', subtipos: [], cedula: '123', email: 'correo', celular: '12' },
  });
  const errores = Array.isArray(r.datos?.errores) ? r.datos.errores : [];
  anotar(
    'P-037',
    'RNF-002',
    'Todos los campos con error se informan a la vez, cada uno con campo y mensaje',
    r.status === 400 && errores.length >= 5 && errores.every((e) => e.campo && e.mensaje),
    `${r.status}, ${errores.length} errores`,
  );
  const conEjemplo = errores.filter((e) => /por ejemplo|ej\.|\d{2}|marca la casilla/i.test(e.mensaje)).length;
  anotar(
    'P-037',
    'RNF-002',
    'Cada mensaje incluye un ejemplo o la regla que no se cumple',
    conEjemplo === errores.length,
    `${conEjemplo} de ${errores.length} mensajes con ejemplo o regla: ${errores.map((e) => `«${e.mensaje}»`).join(' ')}`,
  );
}

// ── RNF-005 · Ausencia de fallos no controlados ──
{
  const r404 = await pedir('/no-existe');
  anotar(
    'P-040',
    'RNF-005',
    'Una ruta inexistente responde 404 en JSON, sin traza',
    r404.status === 404 && !/at .*\.js/.test(r404.texto),
    `${r404.status} ${r404.texto.slice(0, 80)}`,
  );
  const json = await pedir('/auth/login', { metodo: 'POST', crudo: '{"email": ', headers: { 'Content-Type': 'application/json' } });
  anotar(
    'P-040',
    'RNF-005',
    'Un JSON mal formado responde 400 sin traza ni detalles internos',
    json.status === 400 && !/at .*\.js|SyntaxError/.test(json.texto),
    `${json.status} ${json.texto.slice(0, 100)}`,
  );
  const uuid = await pedir('/publico/huertos/no-es-un-uuid');
  anotar(
    'P-040',
    'RNF-005',
    'Un identificador inválido responde 400 o 404, nunca 500',
    uuid.status === 400 || uuid.status === 404,
    `${uuid.status} ${uuid.texto.slice(0, 80)}`,
  );
}

// ── RNF-006 · Disponibilidad ──
{
  const s = await pedir('/salud');
  anotar(
    'P-041',
    'RNF-006',
    '/api/salud responde en menos de 1 s',
    s.status === 200 && s.ms < 1000,
    `${s.status} en ${Math.round(s.ms)} ms`,
  );
  anotar(
    'P-041',
    'RNF-006',
    '/api/salud informa el estado de la base de datos',
    typeof s.datos === 'object' && Object.keys(s.datos).some((k) => /^base/i.test(k)),
    JSON.stringify(s.datos),
  );
}

const tDemo = (await login('demo@nexo.test', CLAVE)).datos.token;
const tTecnico = (await login('tecnico@nexo.test', CLAVE)).datos.token;
const huertoDemo = (await pedir('/auth/yo', { token: tDemo })).datos.huertos[0].id;
const huertos = (await pedir('/msp/huertos', { token: tTecnico })).datos;
const otroHuerto = huertos.find((h) => h.id !== huertoDemo && h.responsable.email !== 'demo@nexo.test');

// ── RNF-007 · Confidencialidad ──
{
  const PROHIBIDAS = ['cedula', 'email', 'celular', 'fechaNacimiento', 'passwordHash'];
  const publicas = ['/publico/huertos', `/publico/huertos/${huertoDemo}`, '/publico/ranking', '/publico/estadisticas', '/foro'];
  const encontradas = [];
  for (const ruta of publicas) {
    const r = await pedir(ruta);
    for (const clave of PROHIBIDAS) if (new RegExp(`"${clave}"`).test(r.texto)) encontradas.push(`${ruta}: ${clave}`);
  }
  anotar(
    'P-042',
    'RNF-007',
    'Las respuestas públicas no contienen cédula, correo, celular, fecha de nacimiento ni hash',
    encontradas.length === 0,
    encontradas.join(', ') || `${publicas.length} rutas revisadas`,
  );
  const ajeno = await pedir(`/huertos/${otroHuerto.id}/voluntarios`, { token: tDemo });
  const inexistente = await pedir('/huertos/00000000-0000-0000-0000-000000000000/voluntarios', { token: tDemo });
  anotar(
    'P-042',
    'RNF-007',
    'Un responsable no ve los voluntarios de otro huerto y no se revela si existe',
    ajeno.status === 403 && inexistente.status === ajeno.status,
    `otro huerto: ${ajeno.status}; huerto inexistente: ${inexistente.status}`,
  );
  const yo = await pedir('/auth/yo', { token: tDemo });
  anotar('P-042', 'RNF-007', 'Ninguna respuesta incluye el hash de la contraseña', !/passwordHash/.test(yo.texto), 'GET /auth/yo');
}

// ── RNF-008 · Integridad ──
{
  const antes = (await pedir(`/huertos/${huertoDemo}`, { token: tDemo })).datos;
  const r = await pedir(`/huertos/${huertoDemo}`, {
    metodo: 'PATCH',
    body: { puntosTotales: 999999, responsableId: 'x', activo: false },
    token: tDemo,
  });
  const despues = (await pedir(`/huertos/${huertoDemo}`, { token: tDemo })).datos;
  anotar(
    'P-043',
    'RNF-008',
    'Los campos no permitidos en la petición se descartan',
    despues.puntosTotales === antes.puntosTotales && despues.activo === antes.activo,
    `PATCH ${r.status}; puntos ${antes.puntosTotales} → ${despues.puntosTotales}`,
  );
  const planta = await pedir('/msp/plantas', {
    body: {
      nombreComun: `RNF ${Date.now()}`,
      nombreCientifico: `Rnf prueba ${Date.now()}`,
      ciclo: 'CORTO',
      cualidad: 'FRIA',
      usosMedicinales: 'Prueba.',
      esMedicinal: true,
    },
    token: tTecnico,
  });
  const f = new FormData();
  f.append('foto', new Blob(['esto no es una imagen'], { type: 'image/png' }), 'falsa.png');
  const subida = await fetch(`${API}/msp/plantas/${planta.datos.id}/foto`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tTecnico}` },
    body: f,
  });
  anotar(
    'P-043',
    'RNF-008',
    'Un archivo cuyo contenido no es imagen se rechaza aunque diga image/png',
    subida.status === 400,
    `respuesta ${subida.status}`,
  );
  await pedir(`/msp/plantas/${planta.datos.id}`, { metodo: 'DELETE', token: tTecnico });
}

// ── RNF-009 · Autenticidad y resistencia ──
{
  const inexistente = await login('nadie@nexo.test', 'cualquier-clave-1');
  const errada = await login('demo@nexo.test', 'clave-errada-1');
  anotar(
    'P-044',
    'RNF-009',
    'El mismo mensaje para un correo inexistente y para una contraseña errada',
    inexistente.datos.message === errada.datos.message,
    `«${inexistente.datos.message}» / «${errada.datos.message}»`,
  );
  const alterado = tDemo.slice(0, -3) + (tDemo.endsWith('aaa') ? 'bbb' : 'aaa');
  const r401 = await pedir('/auth/yo', { token: alterado });
  anotar('P-044', 'RNF-009', 'Un token alterado recibe 401', r401.status === 401, `${r401.status}`);
  const carga = JSON.parse(Buffer.from(tDemo.split('.')[1], 'base64url').toString());
  const horas = (carga.exp - carga.iat) / 3600;
  anotar('P-044', 'RNF-009', 'La sesión vence a las 8 horas', horas <= 8, `vence a las ${horas} horas`);
  let ultimo;
  // Correo inventado: así el bloqueo no deja fuera a las cuentas demo durante 15 minutos.
  const inventado = `fuerza-bruta-${Date.now()}@nexo.test`;
  for (let i = 0; i < 6; i++) ultimo = await login(inventado, `intento-fallido-${i}`);
  anotar(
    'P-044',
    'RNF-009',
    'Tras 5 intentos fallidos el sexto se bloquea (429)',
    ultimo.status === 429,
    `sexto intento: ${ultimo.status}`,
  );
  const h = (await pedir('/salud')).headers;
  anotar(
    'P-044',
    'RNF-009',
    'Cabeceras de seguridad (X-Content-Type-Options, Strict-Transport-Security)',
    !!h.get('x-content-type-options') && !!h.get('strict-transport-security'),
    `x-content-type-options=${h.get('x-content-type-options')}; hsts=${h.get('strict-transport-security')}; x-powered-by=${h.get('x-powered-by')}`,
  );
  const cors = await pedir('/salud', { headers: { Origin: 'https://sitio-ajeno.example' } });
  anotar(
    'P-044',
    'RNF-009',
    'CORS no permite un dominio ajeno',
    cors.headers.get('access-control-allow-origin') !== 'https://sitio-ajeno.example',
    `access-control-allow-origin=${cors.headers.get('access-control-allow-origin')}`,
  );
}

// ── RNF-010 · Trazabilidad ──
{
  const r = await pedir('/msp/auditoria', { token: tTecnico });
  anotar(
    'P-045',
    'RNF-010',
    'Existe una bitácora consultable de las decisiones del MSP',
    r.status === 200,
    `GET /msp/auditoria → ${r.status}`,
  );
  const ev = (await pedir('/msp/evidencias?estado=APROBADA', { token: tTecnico })).datos;
  const lista = Array.isArray(ev) ? ev : (ev?.items ?? []);
  anotar(
    'P-045',
    'RNF-010',
    'Cada evidencia revisada guarda quién la revisó y cuándo',
    lista.length > 0 && lista.every((a) => a.revisadaEn || a.revisadaPor),
    `${lista.length} evidencias aprobadas revisadas`,
  );
  const fila = r.datos?.items?.[0];
  const borrar = fila ? await pedir(`/msp/auditoria/${fila.id}`, { token: tTecnico, metodo: 'DELETE' }) : { status: 0 };
  anotar(
    'P-045',
    'RNF-010',
    'La bitácora guarda usuario, fecha, registro y motivo, y no se puede borrar desde la API',
    !!fila && !!fila.usuarioId && !!fila.creadoEn && 'motivo' in fila && borrar.status === 404,
    fila ? `${r.datos.total} registros; DELETE → ${borrar.status}` : 'bitácora vacía',
  );
}

// ── RNF-015 · Escalabilidad ──
{
  const foro = await pedir('/foro?pagina=2');
  const evid = await pedir('/msp/evidencias?pagina=2', { token: tTecnico });
  const paginado = (r) => typeof r.datos === 'object' && !Array.isArray(r.datos) && 'total' in r.datos;
  anotar(
    'P-050',
    'RNF-015',
    'Los listados que crecen se piden por páginas (respuesta con total y página)',
    paginado(foro) && paginado(evid),
    `foro: ${Array.isArray(foro.datos) ? 'lista sin paginar' : 'paginada'}; evidencias: ${Array.isArray(evid.datos) ? 'lista sin paginar' : 'paginada'}`,
  );
}

// ── RNF-016 · Tiempo de respuesta ──
{
  const rutas = ['/publico/resumen', '/publico/huertos', '/publico/ranking', '/publico/plantas', '/foro'];
  const tiempos = [];
  for (let i = 0; i < 20; i++) for (const r of rutas) tiempos.push((await pedir(r)).ms);
  tiempos.sort((a, b) => a - b);
  const p95 = tiempos[Math.floor(tiempos.length * 0.95)];
  anotar(
    'P-051',
    'RNF-016',
    'Percentil 95 de las consultas frecuentes menor a 500 ms',
    p95 < 500,
    `p95 = ${Math.round(p95)} ms en ${tiempos.length} peticiones`,
  );
}

// ── RNF-017 · Advertencias de salud ──
{
  const plantas = (await pedir('/publico/plantas')).datos;
  const conContra = plantas.filter((p) => p.contraindicaciones?.trim()).length;
  anotar(
    'P-052',
    'RNF-017',
    'La API pública entrega dosis y contraindicaciones de cada planta',
    conContra === plantas.length,
    `${conContra} de ${plantas.length} plantas con contraindicaciones`,
  );
}

// ── Resumen ──
for (const r of resultados) console.log(`${r.cumple ? 'CUMPLE   ' : 'NO CUMPLE'} | ${r.caso} | ${r.rnf} | ${r.criterio} | ${r.detalle}`);
const ok = resultados.filter((r) => r.cumple).length;
console.log(`\n${ok} de ${resultados.length} criterios se cumplen.`);
