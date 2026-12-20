// Pruebas de la API de punta a punta contra el backend en ejecución (docker compose up).
// Ejecutar: pnpm --filter backend test:e2e
// API_URL por defecto http://localhost:3000/api; MAILPIT_URL por defecto http://localhost:8025 (lee la clave temporal).
import assert from 'node:assert/strict';
import { test } from 'node:test';

const API = process.env.API_URL ?? 'http://localhost:3000/api';
const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8025';
const CLAVE_DEMO = process.env.DEMO_PASSWORD ?? 'HuertoDemo2026';
const sello = Date.now();
const email = `e2e+${sello}@nexo.test`;
const tokens = {};
const ctx = {};

/** Cédula válida aleatoria (provincia 17, módulo 10). */
function cedula() {
  // El tercer dígito debe ser menor que 6 (personas naturales).
  const base = `17${Math.floor(Math.random() * 6)}${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;
  const suma = [...base].reduce((s, c, i) => {
    const n = Number(c) * (i % 2 === 0 ? 2 : 1);
    return s + (n > 9 ? n - 9 : n);
  }, 0);
  return base + ((10 - (suma % 10)) % 10);
}

async function pedir(ruta, { body, metodo, como, form } = {}) {
  const res = await fetch(API + ruta, {
    method: metodo ?? (body || form ? 'POST' : 'GET'),
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(como ? { Authorization: `Bearer ${tokens[como]}` } : {}) },
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  return { status: res.status, datos: await res.json().catch(() => ({})) };
}

const login = async (correo, password) => (await pedir('/auth/login', { body: { email: correo, password } })).datos;
const foto = () => new Blob([Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])], { type: 'image/png' });
function multipart(datos, conFoto = true) {
  const f = new FormData();
  f.append('datos', JSON.stringify(datos));
  if (conFoto) f.append('evidencias', foto(), 'evidencia.png');
  return f;
}

/** Último correo con clave temporal enviado a una dirección (Mailpit). */
async function claveDelCorreo(correo) {
  let lista = { messages: [] };
  for (let i = 0; i < 20 && !lista.messages.length; i++) {
    if (i) await new Promise((r) => setTimeout(r, 500));
    lista = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${correo}`)}`).then((r) => r.json());
  }
  const msg = await fetch(`${MAILPIT}/api/v1/message/${lista.messages[0].ID}`).then((r) => r.json());
  const clave = /Contraseña temporal: (\S+)/.exec(msg.Text)[1];
  // Texto plano y HTML con la misma clave, para que se vea bien en cualquier cliente de correo.
  assert.ok(msg.HTML.includes(`>${clave}</strong>`), 'el HTML del correo resalta la clave temporal');
  return clave;
}

const solicitud = {
  nombreHuerto: `Huerto E2E ${sello}`,
  tipo: 'EN_TIERRA',
  subtipos: ['SURCO'],
  provinciaId: 17,
  parroquiaId: 1701,
  latitud: -0.18,
  longitud: -78.47,
  altitud: 300, // baja a propósito: la manzanilla (1500–3500 m) queda fuera de rango
  nombreResponsable: 'Persona E2E',
  cedula: cedula(),
  email,
  celular: '0991234567',
  aceptaPrivacidad: true,
  aceptaTerminos: true,
  aceptaReglasForo: true,
};

test('setup: cuentas demo del MSP', async () => {
  tokens.tecnico = (await login('tecnico@nexo.test', CLAVE_DEMO)).token;
  tokens.admin = (await login('admin@nexo.test', CLAVE_DEMO)).token;
  assert.ok(tokens.tecnico && tokens.admin);
});

test('Solicitud pública: valida cédula, celular, subtipos y consentimiento', async () => {
  const r = await pedir('/publico/solicitudes', {
    body: { ...solicitud, cedula: '1234567890', celular: '022345678', subtipos: ['PARED'], aceptaPrivacidad: false },
  });
  assert.equal(r.status, 400);
  const campos = r.datos.errores.map((e) => e.campo);
  assert.ok(campos.includes('cedula') && campos.includes('celular') && campos.includes('aceptaPrivacidad'));
  // Cada mensaje dice qué regla falla, igual que en la interfaz.
  const mensaje = (campo) => r.datos.errores.find((e) => e.campo === campo).mensaje;
  assert.equal(mensaje('cedula'), 'El último dígito de la cédula no coincide: revisa que esté bien escrita, por ejemplo 1710034065.');
  assert.equal(mensaje('celular'), 'Ese número parece un teléfono fijo: escribe un celular que empiece con 09, por ejemplo 0991234567.');
  const corta = await pedir('/publico/solicitudes', { body: { ...solicitud, cedula: '798465132' } });
  assert.equal(
    corta.datos.errores.find((e) => e.campo === 'cedula').mensaje,
    'La cédula debe tener 10 dígitos, sin guiones ni espacios, por ejemplo 1710034065.',
  );
  const sub = await pedir('/publico/solicitudes', { body: { ...solicitud, subtipos: ['PARED'] } });
  assert.equal(sub.status, 400);
  assert.equal(sub.datos.errores[0].campo, 'subtipos');
});

test('Solicitud pública: se crea y no se duplica mientras está pendiente', async () => {
  // El celular con prefijo +593 se acepta y se guarda en formato nacional.
  assert.equal(
    (await pedir('/publico/solicitudes', { body: { ...solicitud, celular: `+593 ${solicitud.celular.slice(1)}` } })).status,
    201,
  );
  const guardada = (await pedir('/msp/solicitudes', { como: 'tecnico' })).datos.find((x) => x.email === solicitud.email);
  assert.equal(guardada.celular, solicitud.celular);
  assert.equal((await pedir('/publico/solicitudes', { body: solicitud })).status, 409);
});

test('Roles: sin token 401; el público no entra al panel del MSP', async () => {
  assert.equal((await pedir('/msp/resumen')).status, 401);
  assert.equal((await pedir('/admin/estado', { como: 'tecnico' })).status, 403);
});

test('Técnico aprueba: llega la clave temporal por correo y obliga a cambiarla', async () => {
  const pendientes = (await pedir('/msp/solicitudes', { como: 'tecnico' })).datos;
  const s = pendientes.find((x) => x.email === email);
  const ap = await pedir(`/msp/solicitudes/${s.id}/aprobar`, { metodo: 'POST', como: 'tecnico' });
  assert.equal(ap.status, 200);
  assert.equal(ap.datos.cuentaNueva, true);
  ctx.huertoId = ap.datos.huertoId;

  const temporal = await claveDelCorreo(email);
  const l = await login(email, temporal);
  assert.equal(l.debeCambiarClave, true);
  tokens.resp = l.token;
  assert.equal((await pedir(`/huertos/${ctx.huertoId}`, { como: 'resp' })).status, 403);
  const corta = await pedir('/auth/clave', { body: { actual: temporal, nueva: 'corta' }, como: 'resp' });
  assert.equal(corta.datos.errores[0].campo, 'nueva');
  assert.equal((await pedir('/auth/clave', { body: { actual: temporal, nueva: 'clave-e2e-segura' }, como: 'resp' })).status, 200);
  assert.equal((await pedir(`/huertos/${ctx.huertoId}`, { como: 'resp' })).status, 200);
});

test('Responsable: voluntarios sin cuenta y nivel por experiencia', async () => {
  const sinNombre = await pedir(`/huertos/${ctx.huertoId}/voluntarios`, {
    body: { fechaNacimiento: '1990-01-01', genero: 'OTRO' },
    como: 'resp',
  });
  assert.equal(sinNombre.status, 400);
  const v = await pedir(`/huertos/${ctx.huertoId}/voluntarios`, {
    body: {
      nombre: 'Voluntaria E2E',
      fechaNacimiento: '1990-01-01',
      genero: 'FEMENINO',
      nivelSolicitado: 'OFICIAL',
      justificacion: 'Cultiva plantas medicinales hace diez años en su comunidad.',
    },
    como: 'resp',
  });
  assert.equal(v.status, 201);
  ctx.voluntarioId = v.datos.id;
  const niveles = (await pedir('/msp/niveles', { como: 'tecnico' })).datos;
  assert.ok(niveles.some((n) => n.voluntario.nombre === 'Voluntaria E2E'));
});

test('Responsable: planta de otra altitud pide confirmación', async () => {
  const cat = (await pedir(`/huertos/${ctx.huertoId}/catalogo`, { como: 'resp' })).datos;
  const manzanilla = cat.plantas.find((p) => p.nombreComun === 'Manzanilla');
  assert.equal(manzanilla.apta, false);
  const aviso = await pedir(`/huertos/${ctx.huertoId}/plantas`, { body: { plantaId: manzanilla.id }, como: 'resp' });
  assert.equal(aviso.status, 409);
  assert.equal(aviso.datos.advertencias[0].codigo, 'ALTITUD');
  const ok = await pedir(`/huertos/${ctx.huertoId}/plantas`, { body: { plantaId: manzanilla.id, confirmarAltitud: true }, como: 'resp' });
  assert.equal(ok.status, 201);
  assert.equal(ok.datos.fueraDeAltitud, true);
  const c = await pedir(`/huertos/${ctx.huertoId}/ciclos`, { body: { plantaId: manzanilla.id }, como: 'resp' });
  assert.equal(c.status, 201);
  ctx.cicloId = c.datos.id;
});

test('Actividades: orden de los pasos, evidencia obligatoria y máximo 24 h por día', async () => {
  const p = (h) => [{ voluntarioId: ctx.voluntarioId, horas: h }];
  const prep = {
    tipo: 'PREPARACION_TIERRA',
    fecha: '2024-04-08',
    participantes: p(2),
    detalle: { retiroMaleza: true, esparcido: true, remocion: true },
  };
  const fueraDeOrden = await pedir(`/ciclos/${ctx.cicloId}/actividades`, { form: multipart({ ...prep, tipo: 'SIEMBRA' }), como: 'resp' });
  assert.equal(fueraDeOrden.status, 409);
  const sinFoto = await pedir(`/ciclos/${ctx.cicloId}/actividades`, { form: multipart(prep, false), como: 'resp' });
  assert.equal(sinFoto.datos.errores[0].campo, 'evidencias');
  const muchas = await pedir(`/ciclos/${ctx.cicloId}/actividades`, { form: multipart({ ...prep, participantes: p(25) }), como: 'resp' });
  assert.match(muchas.datos.errores[0].mensaje, /24 horas/);
  const ok = await pedir(`/ciclos/${ctx.cicloId}/actividades`, { form: multipart(prep), como: 'resp' });
  assert.equal(ok.status, 201);
  assert.equal(ok.datos.conBono, true);
  assert.equal(ok.datos.siguiente.tipo, 'ESTRUCTURA_SIEMBRA');
  ctx.actividadId = ok.datos.id;
});

test('Evidencia: rechazo, segunda oportunidad y puntos a la mitad (+10 % de bono)', async () => {
  const sinMotivo = await pedir(`/msp/evidencias/${ctx.actividadId}/rechazar`, { body: {}, como: 'tecnico' });
  assert.equal(sinMotivo.status, 400);
  const r = await pedir(`/msp/evidencias/${ctx.actividadId}/rechazar`, {
    body: { motivo: 'La foto no muestra el huerto.' },
    como: 'tecnico',
  });
  assert.equal(r.datos.puedeReenviar, true);
  const f = new FormData();
  f.append('evidencias', foto(), 'nueva.png');
  const re = await pedir(`/actividades/${ctx.actividadId}/evidencia`, { form: f, como: 'resp' });
  assert.equal(re.datos.intento, 2);
  const ap = await pedir(`/msp/evidencias/${ctx.actividadId}/aprobar`, { metodo: 'POST', como: 'tecnico' });
  assert.equal(ap.datos.puntos, 11); // 2 h × 10 × 50 % × 1,1
  const vols = (await pedir(`/huertos/${ctx.huertoId}/voluntarios`, { como: 'resp' })).datos;
  assert.equal(vols[0].puntos, 11);
  assert.equal(vols[0].horas, 2);
});

test('P-038 El panel avisa los puntos y evidencias nuevas desde la última visita (RNF-003)', async () => {
  const n = await pedir(`/huertos/${ctx.huertoId}/novedades`, { como: 'resp' });
  assert.equal(n.status, 200);
  assert.equal(n.datos.hayNovedades, true);
  assert.equal(n.datos.puntos, 11); // la evidencia aprobada en el segundo intento
  assert.equal(n.datos.evidenciasAprobadas, 1);
  assert.equal(n.datos.voluntarios[0].puntos, 11);
  assert.ok(Array.isArray(n.datos.insignias));
  // Otro rol no ve las novedades del huerto.
  assert.equal((await pedir(`/huertos/${ctx.huertoId}/novedades`, { como: 'tecnico' })).status, 403);
  // Al cerrar el aviso, la siguiente visita empieza de cero.
  assert.equal((await pedir(`/huertos/${ctx.huertoId}/novedades/vistas`, { metodo: 'POST', como: 'resp' })).status, 204);
  const despues = (await pedir(`/huertos/${ctx.huertoId}/novedades`, { como: 'resp' })).datos;
  assert.equal(despues.hayNovedades, false);
  assert.equal(despues.puntos, 0);
  assert.deepEqual(despues.insignias, []);
});

test('Paso no cumplido y ciclo fallido con causa', async () => {
  const om = await pedir(`/ciclos/${ctx.cicloId}/omitir`, { body: { tipo: 'ESTRUCTURA_SIEMBRA' }, como: 'resp' });
  assert.equal(om.status, 200);
  assert.equal(om.datos.siguiente.tipo, 'RITUAL_SIEMBRA');
  const sinCausa = await pedir(`/ciclos/${ctx.cicloId}/fracaso`, { body: { justificacion: 'x' }, como: 'resp' });
  assert.equal(sinCausa.status, 400);
  const f = await pedir(`/ciclos/${ctx.cicloId}/fracaso`, { body: { causa: 'HELADA', justificacion: 'Helada nocturna.' }, como: 'resp' });
  assert.equal(f.datos.estado, 'FALLIDO');
  const ciclos = (await pedir(`/huertos/${ctx.huertoId}/ciclos`, { como: 'resp' })).datos;
  assert.equal(ciclos[0].actividades.find((a) => a.tipo === 'ESTRUCTURA_SIEMBRA').cumplida, false);
});

test('Público: ficha, ranking normalizado y estadísticas sin datos personales', async () => {
  const ficha = await pedir(`/publico/huertos/${ctx.huertoId}`);
  assert.equal(ficha.status, 200);
  assert.equal(ficha.datos.email, undefined);
  assert.equal(ficha.datos.latitud, -0.18);
  const ranking = (await pedir('/publico/ranking?tipo=EN_TIERRA')).datos;
  const fila = ranking.find((r) => r.id === ctx.huertoId);
  assert.equal(fila.indice, Math.round((fila.puntos / Math.sqrt(fila.voluntarios + 1)) * 10) / 10);
  const stats = (await pedir('/publico/estadisticas')).datos;
  assert.equal(stats.porProvincia.length, 24);
  assert.equal((await pedir('/publico/ranking?tipo=OTRO')).status, 400);
});

test('Foro: reglas aceptadas al registrarse, reporte y moderación del MSP con la regla incumplida', async () => {
  // P-054, paso 2: la responsable aceptó las reglas en la solicitud, así que publica sin marcarlas otra vez.
  const a = await pedir('/foro', { body: { categoria: 'SABERES', titulo: 'Ruda', contenido: 'La ruda protege el huerto.' }, como: 'resp' });
  assert.equal(a.status, 201);
  assert.equal((await pedir(`/foro/${a.datos.id}/reportar`, { metodo: 'POST', como: 'resp' })).status, 200);
  assert.equal((await pedir(`/foro/${a.datos.id}/retirar`, { body: { motivo: 'Prueba de moderación' }, como: 'resp' })).status, 403);
  const reglaMala = await pedir(`/foro/${a.datos.id}/retirar`, { body: { motivo: 'Prueba', regla: 9 }, como: 'tecnico' });
  assert.equal(reglaMala.datos.errores[0].campo, 'regla');
  assert.equal(
    (await pedir(`/foro/${a.datos.id}/retirar`, { body: { motivo: 'Prueba de moderación', regla: 5 }, como: 'tecnico' })).status,
    200,
  );
  const hilo = (await pedir(`/foro/${a.datos.id}`)).datos;
  assert.equal(hilo.retirado, true);
  assert.equal(hilo.contenido, '');
  assert.equal(hilo.reglaRetiro, 5);
});

test('CRUD del responsable: editar voluntario, borrar ciclo, anular el último paso y quitar planta', async () => {
  const base = `/huertos/${ctx.huertoId}`;
  const futura = await pedir(`${base}/voluntarios/${ctx.voluntarioId}`, {
    metodo: 'PATCH',
    body: { fechaNacimiento: '2999-01-01' },
    como: 'resp',
  });
  assert.equal(futura.status, 400);
  const ed = await pedir(`${base}/voluntarios/${ctx.voluntarioId}`, {
    metodo: 'PATCH',
    body: { nombre: 'Voluntaria E2E Editada' },
    como: 'resp',
  });
  assert.equal(ed.status, 200);
  const vols = (await pedir(`${base}/voluntarios`, { como: 'resp' })).datos;
  assert.ok(vols.some((v) => v.nombre === 'Voluntaria E2E Editada'));

  const cat = (await pedir(`${base}/catalogo`, { como: 'resp' })).datos;
  const toronjil = cat.plantas.find((p) => p.nombreComun === 'Toronjil');
  assert.equal((await pedir(`${base}/plantas`, { body: { plantaId: toronjil.id, confirmarAltitud: true }, como: 'resp' })).status, 201);
  const c1 = (await pedir(`${base}/ciclos`, { body: { plantaId: toronjil.id }, como: 'resp' })).datos;
  assert.equal((await pedir(`/ciclos/${c1.id}`, { metodo: 'DELETE', como: 'resp' })).status, 204);

  const c2 = (await pedir(`${base}/ciclos`, { body: { plantaId: toronjil.id }, como: 'resp' })).datos;
  const prep = {
    tipo: 'PREPARACION_TIERRA',
    fecha: '2024-04-08',
    participantes: [{ voluntarioId: ctx.voluntarioId, horas: 1 }],
    detalle: { retiroMaleza: true, esparcido: true, remocion: true },
  };
  const a = await pedir(`/ciclos/${c2.id}/actividades`, { form: multipart(prep), como: 'resp' });
  assert.equal(a.status, 201);
  assert.equal((await pedir(`/ciclos/${c2.id}`, { metodo: 'DELETE', como: 'resp' })).status, 409);
  assert.equal((await pedir(`${base}/plantas/${toronjil.id}`, { metodo: 'DELETE', como: 'resp' })).status, 409);
  assert.equal((await pedir(`/actividades/${a.datos.id}`, { metodo: 'DELETE', como: 'resp' })).status, 204);
  assert.equal((await pedir(`/ciclos/${c2.id}`, { metodo: 'DELETE', como: 'resp' })).status, 204);
  assert.equal((await pedir(`${base}/plantas/${toronjil.id}`, { metodo: 'DELETE', como: 'resp' })).status, 204);
  assert.equal((await pedir(`/actividades/${ctx.actividadId}`, { metodo: 'DELETE', como: 'resp' })).status, 409);
});

test('CRUD del foro, del catálogo y de cuentas', async () => {
  const a = await pedir('/foro', { body: { categoria: 'PRACTICAS', titulo: 'Riego', contenido: 'Regamos al atardecer.' }, como: 'resp' });
  assert.equal(
    (await pedir(`/foro/${a.datos.id}`, { metodo: 'PATCH', body: { titulo: 'Riego', contenido: 'Regamos temprano.' }, como: 'tecnico' }))
      .status,
    403,
  );
  assert.equal(
    (await pedir(`/foro/${a.datos.id}`, { metodo: 'PATCH', body: { titulo: 'Riego suave', contenido: 'Regamos temprano.' }, como: 'resp' }))
      .status,
    200,
  );
  assert.equal((await pedir(`/foro/${a.datos.id}`)).datos.titulo, 'Riego suave');
  assert.equal((await pedir(`/foro/${a.datos.id}`, { metodo: 'DELETE', como: 'resp' })).status, 204);
  assert.equal((await pedir(`/foro/${a.datos.id}`)).status, 404);

  const plantas = (await pedir('/publico/plantas')).datos;
  const manzanilla = plantas.find((p) => p.nombreComun === 'Manzanilla');
  assert.equal((await pedir(`/msp/plantas/${manzanilla.id}`, { metodo: 'DELETE', como: 'tecnico' })).status, 409);
  const nueva = await pedir('/msp/plantas', {
    body: {
      nombreComun: `Planta E2E ${sello}`,
      nombreCientifico: `Planta e2e ${sello}`,
      ciclo: 'CORTO',
      cualidad: 'FRIA',
      usosMedicinales: 'Prueba.',
      esMedicinal: true,
    },
    como: 'tecnico',
  });
  assert.equal(nueva.status, 201);
  assert.equal((await pedir(`/msp/plantas/${nueva.datos.id}`, { metodo: 'DELETE', como: 'tecnico' })).status, 204);

  const usuarios = (await pedir('/admin/usuarios', { como: 'admin' })).datos;
  const yo = usuarios.find((u) => u.email === email);
  assert.equal(
    (await pedir(`/admin/usuarios/${yo.id}`, { metodo: 'PATCH', body: { nombre: 'Persona E2E Editada' }, como: 'admin' })).status,
    200,
  );
});

test('Administrador: estado del sistema y respaldo con pg_dump', async () => {
  const e = await pedir('/admin/estado', { como: 'admin' });
  assert.equal(e.status, 200);
  assert.ok(e.datos.baseDatos.tablas.length > 10);
  const res = await fetch(`${API}/admin/respaldo`, { headers: { Authorization: `Bearer ${tokens.admin}` } });
  assert.equal(res.status, 200);
  assert.match(await res.text(), /PostgreSQL database dump/);
});

test('Administrador: correo de prueba (solo ADMIN, dice a qué servidor fue)', async () => {
  assert.equal((await pedir('/admin/correo-prueba', { body: { email: 'prueba@nexo.test' }, como: 'tecnico' })).status, 403);
  assert.equal((await pedir('/admin/correo-prueba', { body: { email: 'no-es-correo' }, como: 'admin' })).status, 400);
  // En las pruebas el SMTP es Mailpit: la respuesta avisa que el correo no sale a Internet.
  const r = await pedir('/admin/correo-prueba', { body: { email: 'prueba@nexo.test' }, como: 'admin' });
  assert.equal(r.status, 200);
  assert.equal(r.datos.prueba, true);
  assert.match(r.datos.mensaje, /Mailpit/);
});

test('Administrador: restaurar un respaldo (solo ADMIN, valida el archivo y lo registra en la bitácora)', async () => {
  const subir = (texto, como = 'admin') => {
    const f = new FormData();
    f.append('respaldo', new Blob([texto], { type: 'application/sql' }), 'respaldo.sql');
    return fetch(`${API}/admin/restaurar`, { method: 'POST', body: f, headers: { Authorization: `Bearer ${tokens[como]}` } });
  };
  const dump = await (await fetch(`${API}/admin/respaldo`, { headers: { Authorization: `Bearer ${tokens.admin}` } })).text();
  assert.equal((await subir(dump, 'tecnico')).status, 403);
  // Un archivo que no es respaldo, o que trae órdenes de psql o PROGRAM, se rechaza sin tocar la base.
  const malo = await subir('SELECT 1;');
  assert.equal(malo.status, 400);
  assert.match((await malo.json()).errores[0].mensaje, /no es un respaldo de Hampi Yura/);
  assert.equal((await subir(`${dump}\n\\! touch /tmp/x\n`)).status, 400);
  assert.equal((await subir(`${dump}\nCOPY (SELECT 1) TO PROGRAM 'true';\n`)).status, 400);
  // Uno cortado (en cualquier punto, también a mitad de los datos de una tabla) se rechaza antes de tocar la base.
  const filas = (await pedir('/admin/estado', { como: 'admin' })).datos.baseDatos.tablas.find((t) => t.tabla === 'usuarios').filas;
  for (const parte of [0.3, 0.5, 0.9, 0.99]) {
    const cortado = await subir(dump.slice(0, Math.floor(dump.length * parte)));
    assert.equal(cortado.status, 400);
    assert.match((await cortado.json()).errores[0].mensaje, /incompleto|no es un respaldo/);
  }
  assert.equal((await pedir('/admin/estado', { como: 'admin' })).datos.baseDatos.tablas.find((t) => t.tabla === 'usuarios').filas, filas);
  assert.equal((await pedir('/admin/estado', { como: 'admin' })).status, 200);
  // El respaldo completo se restaura y queda en la bitácora.
  const ok = await subir(dump);
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).restaurado, true);
  const b = await pedir('/msp/auditoria?accion=RESPALDO_RESTAURADO', { como: 'admin' });
  assert.equal(b.status, 200);
  assert.ok((b.datos.items ?? b.datos).length >= 1);
});

// ─────────── Correcciones de v2.0.0: historias que no tenían prueba (P-026 a P-029) ───────────

test('P-026 Datos del huerto: diseño, cerca, área, suelo, agua y abono (HU-011 a HU-013)', async () => {
  const ruta = `/huertos/${ctx.huertoId}`;
  const malo = await pedir(ruta, {
    metodo: 'PATCH',
    body: { subtipos: [], tipoCerca: 'LADRILLO', areaM2: 0, tipoSuelo: 'ROCOSO', tipoAgua: 'LLUVIA', tipoAbono: 'QUIMICO' },
    como: 'resp',
  });
  assert.equal(malo.status, 400);
  assert.ok(malo.datos.errores.length >= 1 && malo.datos.errores.every((e) => e.campo && e.mensaje));
  const datos = {
    subtipos: ['SURCO', 'TERRAZA'],
    tipoCerca: 'VIVA',
    materialCerca: 'Higuerilla y lavanda',
    areaM2: 45.5,
    tipoSuelo: 'MARGOSO',
    tipoAgua: 'CANAL',
    detalleAgua: 'Acequia comunitaria',
    tipoAbono: 'COMPOST',
  };
  assert.equal((await pedir(ruta, { metodo: 'PATCH', body: datos, como: 'resp' })).status, 200);
  const h = (await pedir(ruta, { como: 'resp' })).datos;
  assert.deepEqual(h.subtipos, datos.subtipos);
  assert.equal(h.tipoCerca, 'VIVA');
  assert.equal(Number(h.areaM2), 45.5);
  assert.equal(h.tipoSuelo, 'MARGOSO');
  assert.equal(h.tipoAgua, 'CANAL');
  assert.equal(h.tipoAbono, 'COMPOST');
  // Otro responsable no puede editar este huerto.
  tokens.demo = (await login('demo@nexo.test', CLAVE_DEMO)).token;
  assert.equal((await pedir(ruta, { metodo: 'PATCH', body: { tipoSuelo: 'ARENOSO' }, como: 'demo' })).status, 403);
});

test('P-027 Bodega: herramientas, semillas y abonos (HU-015)', async () => {
  const ruta = `/huertos/${ctx.huertoId}/bodega`;
  const malo = await pedir(ruta, { body: { espacio: 'COCINA', nombre: '', cantidad: -1, unidad: '' }, como: 'resp' });
  assert.equal(malo.status, 400);
  const items = [
    { espacio: 'HERRAMIENTAS', nombre: 'Azadón', cantidad: 2, unidad: 'unidades' },
    { espacio: 'SEMILLAS_PLANTULAS', nombre: 'Esquejes de toronjil', cantidad: 12, unidad: 'esquejes' },
    { espacio: 'ABONOS', nombre: 'Compost', cantidad: 25, unidad: 'kg' },
  ];
  const ids = [];
  for (const it of items) {
    const r = await pedir(ruta, { body: it, como: 'resp' });
    assert.equal(r.status, 201);
    ids.push(r.datos.id);
  }
  assert.equal((await pedir(`${ruta}/${ids[2]}`, { metodo: 'PATCH', body: { ...items[2], cantidad: 20 }, como: 'resp' })).status, 200);
  const lista = (await pedir(ruta, { como: 'resp' })).datos;
  assert.deepEqual(new Set(lista.map((i) => i.espacio)), new Set(['HERRAMIENTAS', 'SEMILLAS_PLANTULAS', 'ABONOS']));
  assert.equal(lista.find((i) => i.id === ids[2]).cantidad, 20);
  assert.equal((await pedir(`${ruta}/${ids[0]}`, { metodo: 'DELETE', como: 'resp' })).status, 204);
  assert.equal((await pedir(ruta, { como: 'demo' })).status, 403);
});

test('P-028 Puntos, insignias, nivel y talentos del huerto y de cada voluntario (HU-034)', async () => {
  const yo = (await pedir('/auth/yo', { como: 'demo' })).datos;
  const h = yo.huertos[0].id;
  const puntos = (await pedir(`/huertos/${h}/puntos`, { como: 'demo' })).datos;
  assert.ok(puntos.puntosTotales > 0);
  assert.ok(puntos.ranking.posicion >= 1 && puntos.ranking.posicion <= puntos.ranking.total);
  assert.equal(puntos.movimientos.reduce((s, m) => s + m.puntos, 0) <= puntos.puntosTotales, true);
  const misiones = (await pedir(`/huertos/${h}/misiones`, { como: 'demo' })).datos;
  assert.ok(misiones.length >= 10);
  assert.ok(misiones.every((m) => m.insignia && m.meta > 0 && m.cumplida === m.actual >= m.meta));
  const vols = (await pedir(`/huertos/${h}/voluntarios`, { como: 'demo' })).datos;
  const v = vols[0];
  assert.ok(['APRENDIZ', 'OFICIAL', 'MAESTRO'].includes(v.nivel));
  assert.ok(Array.isArray(v.talentos));
  assert.ok(v.siguiente === null || (v.siguiente.progreso >= 0 && v.siguiente.progreso <= 100));
});

test('P-029 Registro centralizado y cambio de responsable (HU-050)', async () => {
  const lista = (await pedir('/msp/huertos', { como: 'tecnico' })).datos;
  const h = lista.find((x) => x.id === ctx.huertoId);
  assert.equal(h.responsable.email, email);
  const csv = await fetch(`${API}/msp/registro.csv`, { headers: { Authorization: `Bearer ${tokens.tecnico}` } });
  assert.equal(csv.status, 200);
  const texto = await csv.text();
  assert.match(texto, /Huerto/);
  assert.ok(texto.includes(solicitud.nombreHuerto));
  assert.equal((await pedir('/msp/huertos', { como: 'resp' })).status, 403);
  const nuevo = `e2e-nuevo+${sello}@nexo.test`;
  const malo = await pedir(`/msp/huertos/${ctx.huertoId}/responsable`, {
    body: { nombre: 'Nueva Responsable', email: nuevo, cedula: '1234567890', celular: '0991112233' },
    como: 'tecnico',
  });
  assert.equal(malo.status, 400);
  const ok = await pedir(`/msp/huertos/${ctx.huertoId}/responsable`, {
    body: { nombre: 'Nueva Responsable', email: nuevo, cedula: cedula(), celular: '0991112233', motivo: 'Cambio de dirigencia' },
    como: 'tecnico',
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.datos.cuentaNueva, true);
  const despues = (await pedir('/msp/huertos', { como: 'tecnico' })).datos.find((x) => x.id === ctx.huertoId);
  assert.equal(despues.responsable.email, nuevo);
  // La responsable anterior ya no puede editar el huerto.
  assert.equal((await pedir(`/huertos/${ctx.huertoId}`, { metodo: 'PATCH', body: { tipoSuelo: 'ARENOSO' }, como: 'resp' })).status, 403);
});

test('Ficha pública de una planta con dosis, contraindicaciones y fuentes (HU-056)', async () => {
  const plantas = (await pedir('/publico/plantas')).datos;
  const p = (await pedir(`/publico/plantas/${plantas[0].id}`)).datos;
  assert.ok(p.dosificacion && p.contraindicaciones);
  assert.ok(Array.isArray(p.fuentes) && p.fuentes.length > 0);
});

test('P-037 Mensajes de validación en español, uno por campo (RNF-002)', async () => {
  const vacia = await pedir('/publico/solicitudes', { body: {} });
  assert.equal(vacia.status, 400);
  const porCampo = Object.fromEntries(vacia.datos.errores.map((e) => [e.campo, e.mensaje]));
  assert.equal(porCampo.nombreResponsable, 'Escribe tu nombre completo, por ejemplo «Rosa Cachimuel».');
  assert.ok(
    vacia.datos.errores.every((e) => !/\b(must|should|each value)\b/.test(e.mensaje)),
    'ningún mensaje en inglés',
  );
  const larga = await pedir('/publico/solicitudes', { body: { nombreHuerto: 'x'.repeat(130), altitud: 'alta' } });
  const m = Object.fromEntries(larga.datos.errores.map((e) => [e.campo, e.mensaje]));
  assert.equal(m.nombreHuerto, 'Usa como máximo 120 caracteres.');
  assert.match(m.altitud, /número/);
});

// ─────────── Requisitos no funcionales implementados (P-041 a P-050) ───────────

test('P-041 /api/salud informa el estado de la base de datos (RNF-006)', async () => {
  const r = await pedir('/salud');
  assert.equal(r.status, 200);
  assert.equal(r.datos.baseDeDatos, 'ok');
});

test('P-042 Un huerto inexistente responde igual que uno ajeno: 403 (RNF-007)', async () => {
  const inexistente = await pedir('/huertos/00000000-0000-0000-0000-000000000000/voluntarios', { como: 'resp' });
  assert.equal(inexistente.status, 403);
});

test('P-043 Un archivo que no es imagen se rechaza aunque diga image/png (RNF-008)', async () => {
  const f = new FormData();
  f.append('foto', new Blob(['esto no es una imagen'], { type: 'image/png' }), 'falsa.png');
  const planta = await pedir('/msp/plantas', {
    body: {
      nombreComun: `Firma ${sello}`,
      nombreCientifico: `Firma prueba ${sello}`,
      ciclo: 'CORTO',
      cualidad: 'FRIA',
      usosMedicinales: 'Prueba.',
      esMedicinal: true,
    },
    como: 'tecnico',
  });
  assert.equal(planta.status, 201);
  const r = await pedir(`/msp/plantas/${planta.datos.id}/foto`, { form: f, como: 'tecnico' });
  assert.equal(r.status, 400);
  assert.match(r.datos.errores[0].mensaje, /no es una foto/);
  const buena = new FormData();
  buena.append('foto', foto(), 'buena.png');
  assert.equal((await pedir(`/msp/plantas/${planta.datos.id}/foto`, { form: buena, como: 'tecnico' })).status, 200);
  assert.equal((await pedir(`/msp/plantas/${planta.datos.id}`, { metodo: 'DELETE', como: 'tecnico' })).status, 204);
});

test('P-044 Cabeceras de seguridad, CORS restringido y límite de intentos de ingreso (RNF-009)', async () => {
  const salud = await fetch(`${API}/salud`, { headers: { Origin: 'https://sitio-ajeno.example' } });
  assert.equal(salud.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(salud.headers.get('x-powered-by'), null);
  assert.notEqual(salud.headers.get('access-control-allow-origin'), 'https://sitio-ajeno.example');
  // Un correo inventado para no bloquear las cuentas demo.
  const correo = `fuerza-bruta-${sello}@nexo.test`;
  const estados = [];
  for (let i = 0; i < 6; i++) estados.push((await pedir('/auth/login', { body: { email: correo, password: `intento-${i}` } })).status);
  assert.deepEqual(estados, [401, 401, 401, 401, 401, 429]);
  const bloqueo = await pedir('/auth/login', { body: { email: correo, password: 'otro-intento' } });
  assert.match(bloqueo.datos.message, /Vuelve a intentarlo en 15 minutos/);
});

test('P-050 Los listados que crecen se piden por páginas (RNF-015)', async () => {
  const foro = await pedir('/foro?pagina=1&porPagina=2');
  assert.equal(foro.status, 200);
  assert.ok(foro.datos.items.length <= 2 && foro.datos.total >= foro.datos.items.length && foro.datos.pagina === 1);
  const evid = await pedir('/msp/evidencias?estado=APROBADA&pagina=2&porPagina=5', { como: 'tecnico' });
  assert.equal(evid.datos.pagina, 2);
  assert.ok(Array.isArray(evid.datos.items) && typeof evid.datos.paginas === 'number');
  // Sin «pagina» se mantiene la lista para la interfaz actual.
  assert.ok(Array.isArray((await pedir('/foro')).datos));
});

test('P-045 Bitácora de decisiones del MSP: quién, cuándo, registro y motivo; sin edición (RNF-010)', async () => {
  // El rechazo y la aprobación de la evidencia de este recorrido quedaron registrados.
  const b = await pedir(`/msp/auditoria?huertoId=${ctx.huertoId}&porPagina=50`, { como: 'tecnico' });
  assert.equal(b.status, 200);
  const acciones = b.datos.items.map((r) => r.accion);
  for (const a of ['SOLICITUD_APROBADA', 'EVIDENCIA_RECHAZADA', 'EVIDENCIA_APROBADA']) assert.ok(acciones.includes(a), `falta ${a}`);
  const rechazo = b.datos.items.find((r) => r.accion === 'EVIDENCIA_RECHAZADA' && r.entidadId === ctx.actividadId);
  assert.equal(rechazo.motivo, 'La foto no muestra el huerto.');
  assert.equal(rechazo.rol, 'TECNICO_MSP');
  assert.ok(rechazo.usuario.nombre && rechazo.creadoEn && rechazo.huerto);
  assert.ok(b.datos.items.every((r) => r.huertoId === ctx.huertoId));
  // Filtros por acción, persona y fecha (hora de Ecuador).
  const hoy = new Date(Date.now() - 5 * 3_600_000).toISOString().slice(0, 10);
  const f = await pedir(`/msp/auditoria?accion=EVIDENCIA_RECHAZADA&usuarioId=${rechazo.usuarioId}&desde=${hoy}&hasta=${hoy}`, {
    como: 'admin',
  });
  assert.ok(f.datos.items.some((r) => r.id === rechazo.id));
  assert.equal((await pedir('/msp/auditoria?desde=ayer', { como: 'tecnico' })).status, 400);
  // La moderación del foro y los cambios de cuenta también quedan.
  assert.ok((await pedir('/msp/auditoria?accion=APORTE_RETIRADO', { como: 'tecnico' })).datos.total >= 1);
  const edicion = (await pedir('/msp/auditoria?accion=CUENTA_EDITADA', { como: 'admin' })).datos.items[0];
  assert.deepEqual(edicion.detalle, { campos: ['nombre'] }); // solo el nombre del campo, sin el valor
  // Solo el MSP y el administrador la consultan, y nadie la puede editar ni borrar.
  assert.equal((await pedir('/msp/auditoria', { como: 'resp' })).status, 403);
  assert.equal((await pedir(`/msp/auditoria/${rechazo.id}`, { metodo: 'DELETE', como: 'admin' })).status, 404);
  assert.equal((await pedir(`/msp/auditoria/${rechazo.id}`, { metodo: 'PATCH', body: { motivo: 'x' }, como: 'admin' })).status, 404);
});

// ─────────── Retroalimentación de v1.0.0 (P-053 a P-055) ───────────

test('P-053 Términos y condiciones en la solicitud y en el primer ingreso (HU-057)', async () => {
  // 1. Sin aceptar los términos: 400 con el campo y el mensaje.
  const sin = await pedir('/publico/solicitudes', {
    body: { ...solicitud, cedula: cedula(), email: `t+${sello}@nexo.test`, aceptaTerminos: false },
  });
  assert.equal(sin.status, 400);
  const e = sin.datos.errores.find((x) => x.campo === 'aceptaTerminos');
  assert.equal(e.mensaje, 'Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.');
  // 2. La solicitud aprobada guardó la fecha y la versión, y pasaron a la cuenta.
  const aprobadas = (await pedir('/msp/solicitudes?estado=APROBADA', { como: 'tecnico' })).datos;
  const s = aprobadas.find((x) => x.email === email);
  assert.ok(s.terminosAceptadosEn && s.versionTerminos && s.reglasForoAceptadasEn);
  // 4. Cuenta nueva creada por el administrador: no usa el panel hasta cambiar la clave y aceptar.
  const correo = `tecnico-e2e+${sello}@nexo.test`;
  assert.equal((await pedir('/admin/tecnicos', { body: { nombre: 'Técnica E2E', email: correo }, como: 'admin' })).status, 201);
  tokens.nuevo = (await login(correo, await claveDelCorreo(correo))).token;
  const yo = (await pedir('/auth/yo', { como: 'nuevo' })).datos;
  assert.equal(yo.debeAceptarTerminos, true);
  assert.equal(yo.reglasForoAceptadas, false);
  const sinAceptar = await pedir('/auth/clave', { body: { actual: 'x', nueva: 'clave-tecnica-e2e' }, como: 'nuevo' });
  assert.equal(sinAceptar.status, 400);
  const campos = sinAceptar.datos.errores.map((x) => x.campo);
  assert.ok(campos.includes('aceptaTerminos') && campos.includes('aceptaReglasForo'));
  // 5. Al aceptar junto con el cambio de clave, el panel abre.
  const temporal = await claveDelCorreo(correo);
  const ok = await pedir('/auth/clave', {
    body: { actual: temporal, nueva: 'clave-tecnica-e2e', aceptaTerminos: true, aceptaReglasForo: true },
    como: 'nuevo',
  });
  assert.equal(ok.status, 200);
  assert.equal((await pedir('/msp/resumen', { como: 'nuevo' })).status, 200);
  const despues = (await pedir('/auth/yo', { como: 'nuevo' })).datos;
  assert.equal(despues.debeAceptarTerminos, false);
  assert.equal(despues.reglasForoAceptadas, true);
});

test('P-053 y P-054 Cuenta anterior: acepta los términos al entrar y las reglas al publicar (HU-057 y HU-058)', async (t) => {
  tokens.anterior = (await login('ambato@nexo.test', CLAVE_DEMO)).token;
  const yo = (await pedir('/auth/yo', { como: 'anterior' })).datos;
  if (!yo.debeAceptarTerminos) return t.skip('la cuenta ya aceptó en una ejecución anterior: vuelve a cargar los datos demo');
  const h = yo.huertos[0].id;
  const bloqueado = await pedir(`/huertos/${h}`, { como: 'anterior' });
  assert.equal(bloqueado.status, 403);
  assert.equal(bloqueado.datos.message, 'Acepta los términos y condiciones para continuar.');
  assert.equal((await pedir('/auth/aceptaciones', { body: { aceptaTerminos: false }, como: 'anterior' })).status, 400);
  assert.equal((await pedir('/auth/aceptaciones', { body: { aceptaTerminos: true }, como: 'anterior' })).status, 200);
  assert.equal((await pedir(`/huertos/${h}`, { como: 'anterior' })).status, 200);
  // P-054, paso 3: sin las reglas del foro no publica; las acepta una vez y ya no se le piden.
  const aporte = { categoria: 'PRACTICAS', titulo: 'Abono de cuy', contenido: 'El abono de cuy madura en tres semanas.' };
  const sinReglas = await pedir('/foro', { body: aporte, como: 'anterior' });
  assert.equal(sinReglas.status, 403);
  assert.equal(sinReglas.datos.message, 'Acepta las reglas del foro para publicar.');
  assert.equal((await pedir('/foro', { body: { ...aporte, aceptaReglas: true }, como: 'anterior' })).status, 201);
  assert.equal((await pedir('/foro', { body: { ...aporte, titulo: 'Abono de cuy (2)' }, como: 'anterior' })).status, 201);
  assert.equal((await pedir('/auth/yo', { como: 'anterior' })).datos.reglasForoAceptadas, true);
});

test('P-054 Sin aceptar las reglas del foro no se envía la solicitud (HU-058)', async () => {
  const r = await pedir('/publico/solicitudes', {
    body: { ...solicitud, cedula: cedula(), email: `r+${sello}@nexo.test`, aceptaReglasForo: false },
  });
  assert.equal(r.status, 400);
  const e = r.datos.errores.find((x) => x.campo === 'aceptaReglasForo');
  assert.equal(e.mensaje, 'Marca la casilla para aceptar las reglas de participación del foro: sin ella no se puede continuar.');
});

test('P-055 El huerto virtual trae el tipo, los subtipos y la cerca (HU-059)', async () => {
  tokens.demo ??= (await login('demo@nexo.test', CLAVE_DEMO)).token;
  const h = (await pedir('/auth/yo', { como: 'demo' })).datos.huertos[0].id;
  const v = (await pedir(`/huertos/${h}/virtual`, { como: 'demo' })).datos;
  assert.ok(v.tipo && Array.isArray(v.subtipos) && v.subtipos.length >= 1);
  assert.ok('tipoCerca' in v);
  assert.ok(v.plantas.every((p) => p.planta.nombreComun && p.etapa.nombre));
  // Cambiar la cerca se refleja en el huerto virtual y en la ficha pública.
  const antes = v.tipoCerca;
  assert.equal((await pedir(`/huertos/${h}`, { metodo: 'PATCH', body: { tipoCerca: 'METALICA' }, como: 'demo' })).status, 200);
  assert.equal((await pedir(`/huertos/${h}/virtual`, { como: 'demo' })).datos.tipoCerca, 'METALICA');
  assert.equal((await pedir(`/publico/huertos/${h}`)).datos.espejo.tipoCerca, 'METALICA');
  if (antes) await pedir(`/huertos/${h}`, { metodo: 'PATCH', body: { tipoCerca: antes }, como: 'demo' });
  // Un huerto sin cerca registrada responde igual, con tipoCerca en null.
  const sinCerca = (await pedir('/publico/huertos')).datos.find((x) => x.nombre === 'Balcón Medicinal El Vecino');
  const ficha = (await pedir(`/publico/huertos/${sinCerca.id}`)).datos;
  assert.equal(ficha.espejo.tipoCerca, null);
  assert.equal(ficha.espejo.tipo, 'EN_PISO');
});
