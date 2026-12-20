# Requisitos no funcionales

Hampi Yura · Huertos medicinales comunitarios · v2.0.0.

Especificación de los requisitos de calidad que salen de la priorización ISO/IEC 25010:2023 de [requisitos-de-calidad.md](requisitos-de-calidad.md). Son requisitos del sistema, no historias de usuario: cada uno dice lo que el sistema **deberá** cumplir y cómo se mide. Las historias de usuario funcionales están en [historias-de-usuario.md](../historias-de-usuario/historias-de-usuario.md).

Cada requisito tiene:

- **Característica y subcaracterísticas** de la norma que cubre.
- **Prioridad:** Alta, Media o Baja, según los criterios de [requisitos-de-calidad.md](requisitos-de-calidad.md#1-criterios-de-priorización).
- **Descripción:** lo que el sistema deberá hacer.
- **Criterios de verificación:** condiciones medibles para darlo por cumplido.
- **Estado en v2.0.0:** lo que el código ya cumple y lo que falta.
- **Verificación:** cómo se prueba.

## Resumen

| ID | Requisito | Característica ISO 25010 | Prioridad |
| --- | --- | --- | :-: |
| RNF-001 | Facilidad de operación | Capacidad de interacción | Alta |
| RNF-002 | Mensajes de error completos y protección contra errores | Capacidad de interacción | Alta |
| RNF-003 | Retroalimentación inmediata de la gamificación | Capacidad de interacción | Alta |
| RNF-004 | Accesibilidad e inclusividad | Capacidad de interacción | Alta |
| RNF-005 | Ausencia de fallos no controlados | Fiabilidad | Alta |
| RNF-006 | Disponibilidad y recuperación | Fiabilidad | Alta |
| RNF-007 | Confidencialidad de los datos personales | Seguridad | Alta |
| RNF-008 | Integridad de los datos y los puntos | Seguridad | Alta |
| RNF-009 | Autenticidad y resistencia a ataques | Seguridad | Alta |
| RNF-010 | Trazabilidad de las decisiones | Seguridad | Media |
| RNF-011 | Modularidad y facilidad de análisis del código | Mantenibilidad | Alta |
| RNF-012 | Facilidad de modificación y configuración | Mantenibilidad | Alta |
| RNF-013 | Capacidad de ser probado | Mantenibilidad | Alta |
| RNF-014 | Adaptabilidad a navegadores y dispositivos | Flexibilidad | Alta |
| RNF-015 | Escalabilidad | Flexibilidad | Alta |
| RNF-016 | Tiempo de respuesta y uso de recursos | Eficiencia de desempeño | Media |
| RNF-017 | Advertencias de salud sobre las plantas | Protección (*safety*) | Media |

## 1. Capacidad de interacción

### RNF-001 · Facilidad de operación

- **Característica:** capacidad de interacción · operabilidad, capacidad de aprendizaje, capacidad de reconocer su adecuación, asistencia al usuario y autodescriptividad.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá permitir que una persona con poca experiencia digital complete las tareas frecuentes sin capacitación previa, con pantallas que expliquen su propósito y con el estado de cada acción siempre visible.
- **Criterios de verificación:**
  1. Registrar un paso, ver los puntos y agregar un voluntario se alcanzan en tres toques o menos desde el inicio del panel.
  2. Cada pantalla del panel tiene un título y una frase que dice para qué sirve; cada campo tiene una etiqueta visible y un ejemplo del formato.
  3. Toda acción que tarda más de 1 segundo muestra un indicador de carga, y el botón queda deshabilitado para evitar el doble envío.
  4. En una prueba con tres personas que nunca usaron Hampi Yura, al menos dos registran un paso con evidencia sin ayuda en menos de 5 minutos.
- **Estado en v2.0.0:** navegación por rol, menú inferior en móvil, «cuándo» y «cómo» de cada paso y juego de práctica en `/jugar`. Falta revisar el doble envío en todos los formularios y hacer la prueba con usuarios.
- **Verificación:** prueba de usabilidad documentada y pruebas e2e de Playwright.
- **Caso de prueba:** P-036 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-002 · Mensajes de error completos y protección contra errores

- **Característica:** capacidad de interacción · protección contra errores de usuario.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá prevenir los errores de usuario y, cuando ocurran, informar qué pasó, qué regla no se cumple y cómo corregirlo, sin perder los datos ingresados.
- **Criterios de verificación:**
  1. Cada mensaje de validación dice el problema, la regla y un ejemplo de un valor correcto (por ejemplo, una cédula inválida, una fecha futura o más de 24 horas de un voluntario en un día).
  2. Con varios errores, se marcan todos los campos, el foco va al primero y un lector de pantalla anuncia cuántos errores hay.
  3. Ante un error de validación o de conexión, el formulario conserva lo escrito y las fotos elegidas.
  4. Las acciones que no se pueden deshacer (borrar, anular un paso, rechazar una evidencia) piden confirmación y dicen qué se va a perder.
  5. Un error inesperado de la API se muestra en lenguaje sencillo, nunca como código técnico o traza.
- **Estado en v2.0.0:** las mismas validaciones en la interfaz y en la API (`@nexo/shared`), con el formato `{ errores: [{ campo, mensaje }] }`, y confirmación antes de borrar. Falta revisar que todos los mensajes estén completos y que se conserven los datos ante un fallo de red.
- **Avance después de v2.0.0 (17/12/2026):** Los mensajes de la solicitud dicen la regla y un ejemplo y son los mismos en la interfaz y en la API (`MENSAJES_SOLICITUD`); la API traduce al español las reglas sin mensaje propio (`errores.ts`).
- **Verificación:** casos de prueba con valores límite por cada mensaje, pruebas de API y e2e.
- **Caso de prueba:** P-037 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-003 · Retroalimentación inmediata de la gamificación

- **Característica:** capacidad de interacción · involucramiento del usuario.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá mostrar de forma inmediata y visible los puntos, las insignias, el avance de las misiones y los niveles que gana una comunidad, y el progreso hacia la siguiente meta.
- **Criterios de verificación:**
  1. Cuando el MSP valida una evidencia, el responsable ve en su siguiente ingreso los puntos ganados, las misiones que avanzaron, las insignias nuevas y el nivel de cada voluntario que participó.
  2. Cada misión y nivel sin completar muestra su progreso (por ejemplo, «3 de 5 ciclos») y lo que falta.
  3. Una evidencia rechazada muestra la causa y explica la segunda oportunidad con el 50 % de los puntos, sin mensajes que culpen.
- **Estado en v2.0.0:** puntos por hora validada, 10 misiones con insignia, niveles, ranking y huerto interactivo. Falta el aviso de novedades desde el último ingreso y las barras de progreso.
- **Avance después de v2.0.0 (18/12/2026):** El panel del responsable muestra «Novedades desde tu último ingreso»: puntos ganados, evidencias aprobadas y rechazadas (con el motivo y la segunda oportunidad al 50 %), insignias nuevas y el nivel de cada voluntario que sumó puntos. Queda hasta que el responsable pulsa «Entendido» (`GET` y `POST /api/huertos/:id/novedades`). Cada misión ya mostraba su barra y «N de M». Caso P-038 aprobado.
- **Verificación:** pruebas e2e del flujo de validación y pruebas unitarias de las reglas de puntos.
- **Caso de prueba:** P-038 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-004 · Accesibilidad e inclusividad

- **Característica:** capacidad de interacción · inclusividad.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá poder usarse con teclado, lector de pantalla, ampliación y en español, inglés y kichwa, cumpliendo las pautas WCAG 2.1 nivel AA.
- **Criterios de verificación:**
  1. axe no reporta violaciones serias ni críticas en todas las pantallas públicas y de los tres roles, en móvil y escritorio.
  2. El contraste del texto es de al menos 4,5:1.
  3. Los flujos principales se completan solo con teclado, con el foco visible y en orden lógico; los diálogos atrapan y devuelven el foco.
  4. Con zoom al 200 % no se pierde contenido ni hace falta desplazarse en horizontal.
  5. En kichwa e inglés no quedan textos en español en la navegación ni en las acciones; una persona hablante revisó el kichwa.
  6. En celular, los botones y enlaces miden al menos 44 × 44 px.
- **Estado en v2.0.0:** axe en los flujos e2e, Lighthouse con accesibilidad 100, tres idiomas y «reducir movimiento». Falta cubrir todas las pantallas con axe, la prueba manual con lector de pantalla y la revisión del kichwa.
- **Avance después de v2.0.0 (17/12/2026):** Botones, casillas y enlaces de navegación de al menos 44 × 44 px en todas las pantallas; kichwa de la navegación y las acciones, marcado para revisión de una persona hablante. El 19/12/2026 se tradujo al kichwa el resto de la interfaz de los cuatro perfiles (1.026 textos, también por revisar) y las fechas con los meses kichwa; los datos de la base siguen en español. Ese día se agregó el tema oscuro, elegido con la rueda «Idioma y tema», con axe sin violaciones de contraste en todas las pantallas.
- **Verificación:** axe con Playwright, prueba manual con NVDA o TalkBack y Lighthouse.
- **Caso de prueba:** P-039 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 2. Fiabilidad

### RNF-005 · Ausencia de fallos no controlados

- **Característica:** fiabilidad · ausencia de fallos y tolerancia a fallos.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá manejar todo error inesperado sin cerrarse, sin pantallas en blanco y sin exponer detalles técnicos, y deberá seguir funcionando en lo demás cuando falle un servicio externo.
- **Criterios de verificación:**
  1. Un filtro global de la API responde a cualquier excepción no prevista con un código HTTP correcto y un mensaje sencillo, y registra el detalle en el log del servidor.
  2. Un límite de errores en React muestra una página amable con un botón para volver al inicio.
  3. Si el servidor de correo o la base de datos no responden, la función afectada informa que el servicio no está disponible y las demás pantallas siguen funcionando.
  4. Los recorridos e2e de los cuatro perfiles terminan sin errores en la consola del navegador ni respuestas 500.
- **Estado en v2.0.0:** 68 pruebas unitarias, 15 de API y 10 e2e en verde; el correo informa cuando no está disponible. Falta el filtro global de excepciones y el límite de errores en React.
- **Verificación:** pruebas e2e con control de la consola y de las respuestas, y prueba con el correo detenido.
- **Caso de prueba:** P-040 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-006 · Disponibilidad y recuperación

- **Característica:** fiabilidad · disponibilidad y capacidad de recuperación.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá estar disponible durante la evaluación, reiniciarse solo ante un fallo y permitir restaurar sus datos desde un respaldo.
- **Criterios de verificación:**
  1. `/api/salud` responde en menos de 1 segundo con el estado de la API y de la base de datos.
  2. Si un contenedor se detiene por un fallo, se reinicia solo y la app vuelve a responder sin intervención.
  3. Un respaldo generado desde el panel del administrador se restaura en una base vacía siguiendo el procedimiento documentado, y los huertos, los puntos y las evidencias quedan iguales.
  4. El enlace desplegado responde en al menos el 99 % de las revisiones horarias durante la semana de evaluación.
- **Estado en v2.0.0:** `/api/salud`, *healthchecks* en Docker Compose y respaldo con `pg_dump`. Falta la política de reinicio, comprobar la base en `/api/salud`, el procedimiento de restauración probado y el monitoreo del despliegue.
- **Avance después de v2.0.0 (17/12/2026):** `/api/salud` revisa la base de datos (503 si no responde) y los servicios de Docker Compose se reinician solos. El 19/12/2026 se agregó «Restaurar respaldo» en el panel del administrador: sube el .sql descargado, pide confirmación, revisa que sea un respaldo de Hampi Yura sin órdenes peligrosas y lo aplica en una sola transacción (si falla, la base queda como estaba); queda en la bitácora. Falta el monitoreo del despliegue.
- **Verificación:** prueba de restauración documentada, prueba de caída del contenedor y monitoreo del enlace.
- **Caso de prueba:** P-041 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 3. Seguridad

### RNF-007 · Confidencialidad de los datos personales

- **Característica:** seguridad · confidencialidad.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá mostrar los datos personales de los voluntarios y responsables solo a quienes tienen derecho a verlos, conforme a la LOPDP, y deberá proteger los secretos y las comunicaciones.
- **Criterios de verificación:**
  1. La ficha pública, el ranking y el foro no muestran cédulas, fechas de nacimiento, correos ni teléfonos.
  2. Un responsable que pide los datos de otro huerto recibe 403, sin revelar si el huerto existe.
  3. Ni el repositorio ni las respuestas de la API contienen contraseñas, hashes, secretos JWT ni claves; los secretos viven solo en variables de entorno.
  4. El producto desplegado redirige de HTTP a HTTPS.
- **Estado en v2.0.0:** contraseñas con bcrypt, roles verificados en el servidor, voluntarios sin cuenta y consentimiento LOPDP. Falta revisar las respuestas públicas campo por campo y probar el acceso entre huertos.
- **Avance después de v2.0.0 (17/12/2026):** Un huerto ajeno o inexistente responde el mismo 403.
- **Verificación:** pruebas de API por rol y entre huertos, y revisión del repositorio.
- **Caso de prueba:** P-042 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-008 · Integridad de los datos y los puntos

- **Característica:** seguridad · integridad.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá impedir que los datos de los huertos, los puntos y el ranking cambien por fuera de las reglas definidas.
- **Criterios de verificación:**
  1. La API descarta los campos no permitidos en una petición (por ejemplo, `puntos`, `estado: VALIDADA` o `rol: ADMIN`).
  2. Un paso no validado por el MSP no suma puntos ni cambia el ranking.
  3. Se rechaza un archivo cuyo contenido real no corresponde a su extensión o que supera el tamaño permitido, con un mensaje que dice los tipos y el tamaño aceptados.
  4. Un aporte del foro con HTML o `<script>` se muestra como texto y no se ejecuta.
  5. La validación de una evidencia y el otorgamiento de puntos ocurren en una sola transacción.
- **Estado en v2.0.0:** `ValidationPipe` con `whitelist`, puntos solo al validar, historia validada protegida y límite de tamaño por tipo MIME. Falta verificar el tipo real del archivo por su firma y las pruebas con peticiones manipuladas.
- **Avance después de v2.0.0 (17/12/2026):** Los archivos se revisan por su firma (primeros bytes), no solo por el tipo que dice el navegador.
- **Verificación:** pruebas de API con peticiones manipuladas y archivos falsos, y prueba de HTML en el foro.
- **Caso de prueba:** P-043 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-009 · Autenticidad y resistencia a ataques

- **Característica:** seguridad · autenticidad y resistencia.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá asegurar que solo el dueño de una cuenta pueda usarla y deberá resistir los intentos de adivinar contraseñas y otros ataques comunes.
- **Criterios de verificación:**
  1. La sesión vence a las 8 horas; si la contraseña es temporal, se obliga a cambiarla antes de continuar.
  2. Después de cinco intentos fallidos seguidos para la misma cuenta o desde el mismo origen, el ingreso se bloquea 15 minutos con un mensaje que dice cuándo reintentar.
  3. Un token modificado, vencido o de una cuenta desactivada recibe 401, y la interfaz vuelve al ingreso con un mensaje claro.
  4. El mensaje es el mismo para un correo inexistente y para una contraseña errada.
  5. Las respuestas incluyen las cabeceras de seguridad de `helmet`, y CORS solo permite el dominio del frontend.
  6. Una contraseña más corta que el mínimo o sin letras y números se rechaza con la regla que no cumple.
- **Estado en v2.0.0:** JWT de 7 días, contraseña temporal obligatoria de cambiar y longitud mínima de la contraseña. Falta el límite de intentos (`@nestjs/throttler`), `helmet`, el CORS restringido, la sesión más corta y el manejo del 401 en la interfaz.
- **Avance después de v2.0.0 (17/12/2026):** Sesión de 8 horas, bloqueo de 15 minutos tras 5 intentos fallidos por correo (20 por origen), cabeceras de `helmet` y CORS limitado a `CORS_ORIGIN` o `APP_URL`.
- **Verificación:** pruebas de API de fuerza bruta, de token alterado y de cabeceras.
- **Caso de prueba:** P-044 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-010 · Trazabilidad de las decisiones

- **Característica:** seguridad · responsabilidad (rendición de cuentas) y no repudio.
- **Prioridad:** Media.
- **Descripción:** El sistema deberá registrar quién, cuándo y con qué motivo se validó una evidencia, se aprobó un huerto, se moderó un aporte o se cambió una cuenta, y ese registro no deberá poder alterarse.
- **Criterios de verificación:**
  1. Cada decisión del técnico del MSP o del administrador deja un registro con el usuario, la fecha, el registro afectado y el motivo.
  2. El técnico y el administrador pueden filtrar la bitácora por huerto, usuario o fecha.
  3. Ningún rol puede editar ni borrar la bitácora, ni desde la interfaz ni desde la API.
- **Estado en v2.0.0:** las actividades y las solicitudes guardan quién las registró y quién las revisó, y hay historial de responsables. Falta la bitácora general y su consulta.
- **Avance después de v2.0.0 (18/12/2026):** Bitácora de decisiones (tabla `bitacora`): las 23 acciones del técnico y del administrador (solicitudes, evidencias, catálogo, niveles, huertos, contraseñas, moderación del foro y cuentas) guardan usuario, rol, fecha, registro, huerto y motivo. El técnico y el administrador la consultan en `/panel/bitacora` (`GET /api/msp/auditoria`) con filtros por huerto, persona, acción y fecha. No hay ruta para editarla y un disparador de PostgreSQL rechaza `UPDATE`, `DELETE` y `TRUNCATE`. Límite conocido: el dueño de la base de datos, fuera de la aplicación, podría desactivar el disparador; en producción conviene que la API use un usuario sin ese permiso. Caso P-045 aprobado.
- **Verificación:** pruebas de API.
- **Caso de prueba:** P-045 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 4. Mantenibilidad

### RNF-011 · Modularidad y facilidad de análisis del código

- **Característica:** mantenibilidad · modularidad y capacidad de ser analizado.
- **Prioridad:** Alta.
- **Descripción:** El código deberá estar organizado en módulos por dominio, con nombres consistentes y comentarios que permitan a un desarrollador nuevo entender cualquier funcionalidad.
- **Criterios de verificación:**
  1. Cada dominio del backend (huertos, actividades, MSP, foro, gamificación y administración) tiene su controlador, su servicio y sus DTO separados.
  2. Ningún archivo de código pasa de 400 líneas.
  3. Cada función y componente exportado tiene un comentario que explica qué hace y a qué HU responde.
  4. `pnpm lint`, `pnpm typecheck` y Prettier terminan sin errores ni advertencias.
- **Estado en v2.0.0:** monorepo con `@nexo/shared`, TypeScript estricto, ESLint y Prettier. Hay archivos grandes: `Msp.tsx` (1.040 líneas), `huertos.ts` (751), `Equipo.tsx` (641), `Publico.tsx` (623) y `Gestion.tsx` (547).
- **Verificación:** análisis estático en CI y conteo de líneas por archivo.
- **Caso de prueba:** P-046 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-012 · Facilidad de modificación y configuración

- **Característica:** mantenibilidad · capacidad de ser modificado; flexibilidad · instalabilidad; compatibilidad · interoperabilidad.
- **Prioridad:** Alta.
- **Descripción:** Las reglas de negocio, los textos y la configuración deberán cambiarse en un solo lugar, y la documentación para desarrolladores deberá permitir instalar y modificar el sistema sin ayuda.
- **Criterios de verificación:**
  1. Cambiar los puntos por hora, una misión o un nivel en `@nexo/shared` se refleja en la API y en la interfaz sin tocar otros archivos.
  2. Toda la configuración se hace con variables de entorno, documentadas en `.env.example`.
  3. Siguiendo el README, un desarrollador nuevo levanta el proyecto y ejecuta las pruebas en menos de 30 minutos.
  4. Los formatos CSV del catálogo y del registro centralizado están documentados con sus columnas y un ejemplo.
- **Estado en v2.0.0:** reglas y enumeraciones centralizadas en `@nexo/shared` y guía `como-ejecutar.md`. Falta el README para desarrolladores y la documentación de los formatos CSV.
- **Avance después de v2.0.0 (17/12/2026):** `.env.example` documenta todas las variables que lee el código. El 19/12/2026 se agregaron `DATABASE_URL`, `API_PROXY`, `SEED_DEMO`, `PG_VERSION` y `HOST`, y la guía `docs/desplegar-en-railway.md` con las variables y secretos del despliegue.
- **Verificación:** prueba de instalación con una persona del equipo que no participó en el desarrollo.
- **Caso de prueba:** P-047 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-013 · Capacidad de ser probado

- **Característica:** mantenibilidad · capacidad de ser probado; adecuación funcional · corrección funcional.
- **Prioridad:** Alta.
- **Descripción:** Cada historia de usuario y cada requisito no funcional deberá tener casos de prueba automáticos o documentados, que se ejecuten completos en cada versión.
- **Criterios de verificación:**
  1. Toda HU implementada y todo RNF tiene al menos un caso de prueba (matriz de trazabilidad).
  2. La cobertura de líneas de `@nexo/shared` es de al menos el 80 %.
  3. Las reglas de gamificación tienen casos para 0 horas, 24 horas, más de 24 horas, la segunda oportunidad al 50 % y el cambio exacto de nivel.
  4. Cada ejecución sobre v2.0.0 queda registrada con fecha, responsable, resultado obtenido, aprobado o reprobado y captura, en la plantilla de la materia.
  5. GitHub Actions ejecuta tipos, lint, pruebas unitarias, de API y e2e en cada pull request.
- **Estado en v2.0.0:** Vitest, pruebas de API, Playwright con axe y CI. Falta medir la cobertura, la matriz de trazabilidad y los casos de los RNF (agregados después de la release, el 17/12/2026: ver P-048).
- **Verificación:** reporte de cobertura en CI y documento de casos de prueba.
- **Caso de prueba:** P-048 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 5. Flexibilidad

### RNF-014 · Adaptabilidad a navegadores y dispositivos

- **Característica:** flexibilidad · adaptabilidad; compatibilidad · coexistencia.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá funcionar en cualquier navegador moderno desde un computador, una laptop, una tableta o un celular.
- **Criterios de verificación:**
  1. Con anchos de 360, 768, 1024, 1366 y 1920 px no hay desbordes horizontales, textos cortados ni controles inaccesibles en las pantallas de los cuatro perfiles.
  2. Los flujos e2e pasan en Chrome, Edge, Firefox y Safari (WebKit).
  3. Al girar un celular o una tableta, el contenido se reacomoda sin perder lo escrito.
  4. Con una conexión 3G simulada, el contenido principal de la portada aparece en menos de 5 segundos.
- **Estado en v2.0.0:** diseño adaptable probado en Chromium móvil y escritorio, y Lighthouse con Edge. Falta Firefox, WebKit y la vista de tableta.
- **Avance después de v2.0.0 (17/12/2026):** Sin desbordes en 360, 768, 1024, 1366 y 1920 px.
- **Verificación:** Playwright con varios navegadores y prueba manual en dispositivos reales.
- **Caso de prueba:** P-049 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

### RNF-015 · Escalabilidad

- **Característica:** flexibilidad · escalabilidad; eficiencia de desempeño · capacidad.
- **Prioridad:** Alta.
- **Descripción:** El sistema deberá mantener sus tiempos de respuesta cuando participen cientos de huertos y poder ejecutarse en más de una instancia.
- **Criterios de verificación:**
  1. Los listados que crecen (foro, evidencias, solicitudes, registro centralizado y ranking) se piden por páginas.
  2. Con 500 huertos, 5.000 voluntarios y 50.000 actividades de prueba, el mapa, el ranking y las bandejas del MSP responden en menos de 2 segundos.
  3. Dos instancias de la API detrás de un balanceador funcionan igual, porque la sesión vive en el token y los archivos en un almacenamiento configurable.
- **Estado en v2.0.0:** API sin estado (JWT), 17 índices en la base de datos y topes de 50 o 100 en algunos listados, sin paginación. Falta la paginación, la prueba con datos masivos y el almacenamiento de archivos configurable.
- **Avance después de v2.0.0 (17/12/2026):** El foro, las evidencias, las solicitudes y el registro centralizado aceptan `?pagina=N`; la interfaz aún pide la primera página con tope.
- **Verificación:** script de datos masivos y medición de tiempos.
- **Caso de prueba:** P-050 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 6. Eficiencia de desempeño

### RNF-016 · Tiempo de respuesta y uso de recursos

- **Característica:** eficiencia de desempeño · comportamiento temporal y utilización de recursos.
- **Prioridad:** Media.
- **Descripción:** El sistema deberá cargar rápido y consumir pocos datos móviles, pensando en comunidades rurales con conexión lenta.
- **Criterios de verificación:**
  1. Las pantallas públicas del producto desplegado tienen un puntaje de rendimiento de Lighthouse en móvil de al menos 90.
  2. El percentil 95 del tiempo de respuesta de las consultas frecuentes de la API es menor a 500 ms.
  3. Las fotos de evidencia se muestran en las listas como miniaturas con carga diferida.
- **Estado en v2.0.0:** Lighthouse de 90 a 100 en local y traducciones con carga diferida. Falta medir en el despliegue y generar miniaturas.
- **Verificación:** Lighthouse sobre el enlace desplegado y medición de tiempos de la API.
- **Caso de prueba:** P-051 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## 7. Protección (*safety*)

### RNF-017 · Advertencias de salud sobre las plantas

- **Característica:** protección · advertencia de peligros e identificación de riesgos.
- **Prioridad:** Media.
- **Descripción:** El sistema deberá advertir de forma destacada los riesgos del uso de las plantas medicinales y aclarar que su información es educativa.
- **Criterios de verificación:**
  1. Las fichas de las plantas y los saberes con usos medicinales muestran el aviso «Esta información es educativa y no reemplaza la consulta con un profesional de salud», en los tres idiomas.
  2. Las contraindicaciones aparecen destacadas junto a la dosis en la ficha pública y en la etiqueta de cada paquete.
  3. Un paquete con la fecha de caducidad vencida se marca como caducado y no se cuenta como disponible.
- **Estado en v2.0.0:** las plantas tienen contraindicaciones y los paquetes tienen fecha de caducidad (máximo 12 meses). Falta el aviso general y la marca de caducado.
- **Avance después de v2.0.0 (17/12/2026):** Aviso «no reemplaza la consulta con un profesional de salud» en la ficha de cada planta y en «Saberes», en los tres idiomas.
- **Verificación:** pruebas e2e de la ficha y prueba unitaria de la caducidad.
- **Caso de prueba:** P-052 (ver [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md)).

## Referencias

1. ISO/IEC 25010:2023. *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*. ISO, 2023.
2. ISWD652 Calidad de Software. *Retroalimentación general versión 1 del proyecto «Huertos medicinales comunitarios»*. Período 2026B.
3. W3C. *Web Content Accessibility Guidelines (WCAG) 2.1*. 2018.
4. Asamblea Nacional del Ecuador. *Ley Orgánica de Protección de Datos Personales*. 2021.
