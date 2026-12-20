# Casos de prueba · v2.0.0

Casos de prueba de Hampi Yura, release [v2.0.0](https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v2.0.0). La primera publicación (05/12/2026, commit `ec366d9`) traía P-001 a P-025; P-026 a P-055 se agregaron del 17 al 18/12/2026 y la etiqueta se actualizó el 20/12/2026 al commit `efbebf7`, que los incluye. La v2.0.0 integra el modelo acordado con el MSP el 06/11/2026 y agrega idiomas, el huerto interactivo, los CRUD completos y el catálogo con fuentes. Cada caso remite a una historia de usuario de [historias-de-usuario.md](../historias-de-usuario/historias-de-usuario.md) o, desde P-036, a un requisito no funcional de [requisitos-no-funcionales.md](../requisitos-de-calidad/requisitos-no-funcionales.md). La relación completa está en la [matriz de trazabilidad](../trazabilidad.md). Los casos siguen la plantilla de la materia (ID, título, descripción, procedimiento, resultados esperados y ejecuciones) y también están en [casos-de-prueba.docx](casos-de-prueba.docx).

## Cómo ejecutarlas

| Nivel | Herramienta | Comando | Casos |
| --- | --- | --- | --- |
| Unitarias (reglas de dominio) | Vitest | `pnpm --filter @nexo/shared test` | 81 (68 en v2.0.0; 5 revisan el diccionario de la interfaz) |
| API de punta a punta | `node:test` + `fetch` contra la API en Docker (lee los correos en Mailpit) | `pnpm --filter backend test:e2e` | 34 (15 en v2.0.0) |
| Interfaz de punta a punta + accesibilidad | Playwright + axe-core (WCAG 2.1 AA) | `pnpm e2e` | 9 flujos × 2 vistas (móvil 412 px y escritorio 1440 px) |
| Estáticas | TypeScript estricto y ESLint con `jsx-a11y` | `pnpm typecheck` y `pnpm lint` | — |
| Auditoría de calidad web | Lighthouse 12 (rendimiento, accesibilidad, buenas prácticas y SEO) | ver P-019 | 13 pantallas × 2 vistas |
| Recorrido del flujo básico con capturas | Playwright | `node e2e/capturas-flujo.mjs` | 35 capturas |
| Verificación de los RNF en la API | `fetch` contra la API | `node apps/backend/test/rnf.verificacion.mjs` | 24 criterios (P-037 a P-052) |
| Verificación de los RNF en la interfaz | Playwright + axe-core, 5 anchos y zoom 200 % | `node e2e/rnf-interfaz.mjs` | 11 criterios (P-036 a P-052) |

Las pruebas de API y de interfaz necesitan la aplicación corriendo con los datos demo (`docker compose up --build -d --wait`). Los dos scripts de RNF no forman parte de CI: imprimen «CUMPLE» o «NO CUMPLE» por criterio y sirven para medir el avance de v2.0.0; con un Chrome instalado se puede indicar su ruta en `CHROME_PATH`.

**Última ejecución:** 20/12/2026 sobre el commit `efbebf7` (release v2.0.0 actual) y una base recién migrada con los datos demo: tipos, lint y formato sin errores; 81/81 unitarias, 34/34 de API, 18/18 de interfaz (9 flujos × 2 vistas) sin violaciones serias ni críticas de axe; RNF 24/24 de API y 14/14 de interfaz.

**Ejecución anterior:** 19/12/2026 por la noche (hora de Ecuador) sobre una base recién migrada con los datos demo, después de las correcciones del día (panel, respaldo y restauración, correo, traducciones, foco de los formularios y preparación para Railway): 81/81 unitarias, 34/34 de API, 18/18 de interfaz (9 flujos × 2 vistas) sin violaciones serias ni críticas de axe, RNF 24/24 de API y 14/14 de interfaz; tipos, lint, formato y compilación sin errores.

**Ejecución anterior:** 19/12/2026 por la tarde (hora de Ecuador), después de la cédula y el celular de Ecuador, el kichwa de toda la interfaz, la rueda «Idioma y tema» con tema oscuro las fotos reales del catálogo de plantas, las fuentes como enlace «Fuente», los nombres unificados el pie de página centrado y cada página nueva empezando arriba: 76/76 unitarias, 16/16 de interfaz (8 flujos × 2 vistas) y 31 de 32 de API con 1 omitida (P-053/P-054 necesita volver a cargar los datos demo; con la base recién cargada pasa), sin violaciones serias ni críticas de axe; tipos, lint, formato (Prettier) y compilación sin errores. La verificación de los RNF cumple 14 de 14 criterios en la interfaz, incluido axe en tema oscuro en todas las pantallas y la barra superior igual en los tres idiomas.

**Ejecución anterior:** 18/12/2026 a las 22:08 (hora de Ecuador) sobre una base recién migrada con los datos demo, después de implementar HU-057 a HU-059 (términos y condiciones, reglas del foro y huerto virtual con tipo y cerca): 73/73 unitarias, 32/32 de API y 12/12 de interfaz, sin violaciones serias ni críticas de axe; tipos, lint, formato (Prettier) y compilación sin errores. La verificación de los RNF cumple 24 de 24 criterios en la API y 11 de 11 en la interfaz.

**Ejecución de la release v2.0.0:** 05/12/2026 sobre un entorno limpio (`docker compose down -v` y `up --build`): 68/68 unitarias, 15/15 de API y 10/10 de interfaz, sin violaciones serias ni críticas de axe. Lighthouse 12 con Microsoft Edge en 10 pantallas públicas × 2 vistas: accesibilidad y SEO 100, rendimiento 90–100, buenas prácticas 96–100.

**Ejecución previa:** 09/11/2026 sobre `docker compose up --build`: 66/66 unitarias, 13/13 de API y 8/8 de interfaz, sin violaciones serias ni críticas de axe; Lighthouse entre 96 y 100 en las cuatro categorías; recorrido completo del flujo básico sin errores.

## Casos

### P-001 · Solicitud de huerto con datos inválidos

- **HU:** HU-037, HU-036
- **Nivel:** API y e2e
- **Descripción:** Se espera que la solicitud pública rechace datos inválidos y explique cada campo, sin guardar nada.
- **Procedimiento:**
  1. Abrir «Solicitar huerto» sin iniciar sesión.
  2. Escribir la cédula 1234567890 y el celular 022345678.
  3. Elegir el tipo «En tierra» y no marcar la política de datos.
  4. Pulsar «Enviar solicitud».
- **Resultados esperados:** Se muestra un resumen de errores con la cédula inválida, el celular que debe empezar con 09, la ubicación faltante y el consentimiento; no se crea la solicitud.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Respuesta 400 con los campos `cedula`, `celular` y `aceptaPrivacidad`; en pantalla, resumen de errores con el foco.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · La cédula y el celular siguen el formato de Ecuador y cada mensaje dice qué regla falla: 1234567890 da «El último dígito de la cédula no coincide…» y 022345678 da «Ese número parece un teléfono fijo…». Una cédula de 9 dígitos se marca al salir del campo; «+593 99 123 4567» se guarda como 0991234567. Los campos Cédula y Celular quedan a la misma altura (la ayuda va debajo del campo). 75/75 unitarias, 32/32 de API y 12/12 de interfaz.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · Sin las ayudas «10 dígitos…» bajo Cédula y Celular (los mensajes de error conservan el ejemplo) ni «Sirve para sugerir plantas.». Al escribir el punto −0,2987, −78,45 la altitud se llena sola con 2850 m (servicio de elevación simulado en la prueba); si el servicio falla aparece «No se pudo calcular la altitud. Escríbela a mano.» y se escribe a mano. Solo se envían las coordenadas.

### P-002 · Solicitud de huerto válida y duplicada

- **HU:** HU-037, HU-010
- **Nivel:** API
- **Descripción:** Se espera que una solicitud válida quede pendiente y que la misma cédula no pueda tener dos solicitudes pendientes.
- **Procedimiento:**
  1. Enviar una solicitud con cédula válida, ubicación en Pichincha, altitud 300 m, subtipo «Surcos» y la política aceptada.
  2. Enviar la misma solicitud otra vez.
- **Resultados esperados:** La primera responde 201 y queda pendiente; la segunda responde 409 «Ya tienes una solicitud pendiente».
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 201 y luego 409.

### P-003 · Aprobación con clave temporal por correo

- **HU:** HU-038, HU-039
- **Nivel:** API
- **Descripción:** Se espera que al aprobar se cree el huerto y la cuenta, llegue el correo con la contraseña temporal y el sistema obligue a cambiarla.
- **Procedimiento:**
  1. Ingresar como técnico del MSP y abrir «Solicitudes».
  2. Pulsar «Aprobar huerto y responsable» en la solicitud de P-002.
  3. Abrir Mailpit (http://localhost:8025) y copiar la contraseña temporal.
  4. Ingresar con ese correo y esa contraseña.
  5. Intentar abrir el huerto; luego cambiar la contraseña por una de 5 caracteres y después por una válida.
- **Resultados esperados:** El correo llega con el usuario y la clave; el ingreso lleva a «Crea tu contraseña»; el huerto responde 403 hasta cambiarla; la clave corta se rechaza; la válida se guarda y el panel se abre.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Correo recibido en Mailpit; 403 antes del cambio y 200 después.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · El correo llega en texto plano y HTML con la misma clave resaltada y el enlace de ingreso; el remitente es `SMTP_FROM` (o `SMTP_USER`). «Enviar correo de prueba» (administrador) dice a qué servidor fue o la causa del fallo; con Gmail y contraseña de aplicación el correo llegó a una cuenta personal.

### P-004 · Rechazo de solicitud con motivo

- **HU:** HU-038
- **Nivel:** API
- **Descripción:** Se espera que no se pueda rechazar sin motivo y que la solicitud quede archivada.
- **Procedimiento:**
  1. En «Solicitudes», pulsar «Rechazar» en una pendiente.
  2. Confirmar con el motivo vacío; luego escribir un motivo y confirmar.
  3. Abrir el filtro «Rechazadas».
- **Resultados esperados:** Con el motivo vacío aparece el error «Escribe el motivo»; con motivo, la solicitud pasa a Rechazadas con su motivo y la persona recibe un correo.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Sin motivo: 400 «El motivo es obligatorio.»; con motivo: estado RECHAZADA.

### P-005 · Permisos por rol

- **HU:** HU-002, HU-051
- **Nivel:** API
- **Descripción:** Se espera que cada rol solo acceda a lo suyo.
- **Procedimiento:**
  1. Pedir `GET /api/msp/resumen` sin token.
  2. Pedir `GET /api/admin/estado` con el token del técnico.
  3. Retirar un aporte del foro con el token de un responsable.
- **Resultados esperados:** 401 sin token; 403 para el técnico en administración; 403 para el responsable al moderar.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 401, 403 y 403.

### P-006 · Voluntario sin cuenta y nivel por experiencia

- **HU:** HU-040, HU-041
- **Nivel:** API
- **Descripción:** Se espera que el responsable registre voluntarios sin cuenta y pueda pedir un nivel mayor con justificación.
- **Procedimiento:**
  1. En «Voluntarios», pulsar «Agregar voluntario» y guardar sin nombre.
  2. Completar nombre, fecha de nacimiento y género; marcar «Tiene experiencia», elegir Oficial y justificar.
  3. Ingresar como técnico y abrir «Niveles».
- **Resultados esperados:** Sin nombre se rechaza; con datos completos el voluntario queda como Aprendiz y su solicitud aparece al técnico.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 400 sin nombre, 201 con datos; la solicitud aparece en «Niveles».

### P-007 · Planta de otra altitud

- **HU:** HU-042
- **Nivel:** API
- **Descripción:** Se espera que el sistema advierta y permita agregar una planta fuera del rango de altitud del huerto.
- **Procedimiento:**
  1. En un huerto a 300 m, abrir «Plantas» y marcar «Mostrar también las de otra altitud».
  2. Agregar Manzanilla (1500–3500 m).
  3. Confirmar «Agregar de todas formas».
- **Resultados esperados:** Aparece «¿Estás seguro?» con el rango de la planta y la altitud del huerto; al confirmar, la planta queda en el huerto marcada como fuera de altitud.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 409 con la advertencia `ALTITUD`; luego 201 con `fueraDeAltitud: true`.

### P-008 · Pasos en orden, evidencia obligatoria y 24 horas

- **HU:** HU-044, HU-028
- **Nivel:** API
- **Descripción:** Se espera que el registro respete el orden de los pasos y las validaciones mínimas.
- **Procedimiento:**
  1. En un ciclo nuevo, registrar una siembra.
  2. Registrar la preparación de la tierra sin evidencia.
  3. Registrarla con 25 horas para un voluntario.
  4. Registrarla el 08/04/2024 (luna nueva) con 2 horas y una foto.
- **Resultados esperados:** La siembra se rechaza con 409 «Ahora corresponde: Preparación de la tierra»; sin evidencia y con 25 horas, 400 con el campo a corregir; la última se registra con bono y el siguiente paso es «Surcos, terrazas, camadas o camellones».
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 409, 400, 400 y 201.

### P-009 · Segunda oportunidad de la evidencia

- **HU:** HU-045
- **Nivel:** API
- **Descripción:** Se espera que una evidencia rechazada pueda reenviarse una vez y valga la mitad.
- **Procedimiento:**
  1. Como técnico, rechazar la evidencia de P-008 con el motivo «La foto no muestra el huerto».
  2. Como responsable, subir una nueva foto desde «Actividades».
  3. Como técnico, aprobarla.
- **Resultados esperados:** El responsable ve el motivo y el botón para reenviar; la actividad pasa al intento 2; al aprobar, el voluntario recibe 11 puntos (2 h × 10 × 50 % × 1,1).
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 11 puntos y 2 horas validadas para el voluntario.

### P-010 · Paso no cumplido y cosecha perdida

- **HU:** HU-046
- **Nivel:** API
- **Descripción:** Se espera que un paso saltado quede como no cumplido y que una cosecha perdida cierre el ciclo con su causa.
- **Procedimiento:**
  1. En el ciclo, pulsar «No lo hicimos» en el paso 2 y confirmar.
  2. Pulsar «Se dañó la cosecha», confirmar sin causa y luego con «Helada» y una justificación.
- **Resultados esperados:** El paso 2 queda «No cumplida» con 0 puntos y se muestra el paso 3; sin causa se pide elegirla; con causa el ciclo queda «Fallido».
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Paso marcado como no cumplido; ciclo fallido por helada.

### P-011 · Ranking normalizado por tipo

- **HU:** HU-048
- **Nivel:** Unitaria y API
- **Descripción:** Se espera que el índice sea puntos ÷ √(voluntarios + 1) y que los empates los gane quien llegó primero.
- **Procedimiento:**
  1. Calcular el índice de 300 puntos con 8 voluntarios y de 100 puntos con 0.
  2. Consultar `GET /api/publico/ranking?tipo=EN_TIERRA` y comparar el índice de un huerto.
  3. Consultar un tipo inexistente.
- **Resultados esperados:** Ambos índices dan 100; el índice de la API coincide con la fórmula; el tipo inexistente responde 400.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Índices iguales a la fórmula; 400 para el tipo inválido.

### P-012 · Niveles automáticos y talentos

- **HU:** HU-047
- **Nivel:** Unitaria
- **Descripción:** Se espera que el nivel suba solo según horas, tipos y ciclos, y que nunca baje.
- **Procedimiento:**
  1. Evaluar 39 h con 9 tipos, 40 h con 4 tipos, 150 h con 8 tipos sin ciclo y con un ciclo.
  2. Evaluar 0 h para alguien que ya es Oficial.
- **Resultados esperados:** Aprendiz, Oficial, Oficial y Maestro; el Oficial sin horas sigue siendo Oficial.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Vitest en verde.

### P-013 · Validación de cada paso según los lineamientos del MSP

- **HU:** HU-044, HU-052
- **Nivel:** Unitaria
- **Descripción:** Se espera que cada paso aplique las reglas de los saberes ancestrales.
- **Procedimiento:**
  1. Señalética roja para una planta fría.
  2. Secado al sol y secado de 20 días.
  3. Empaquetado con caducidad a 13 meses.
  4. Cosecha de raíces en luna llena a las 7:00 sin baño dos días antes.
  5. Riego con aspersor.
- **Resultados esperados:** Error de color; error de lugar y advertencia de días; error de caducidad; tres advertencias (fase, rocío y baño); error de método.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Vitest en verde.

### P-014 · Información pública sin datos personales

- **HU:** HU-049
- **Nivel:** API y e2e
- **Descripción:** Se espera que la ficha pública no exponga datos personales y que la ubicación sea aproximada.
- **Procedimiento:**
  1. Consultar `GET /api/publico/huertos/{id}` del huerto creado en P-003.
  2. Abrir la ficha en el navegador desde el ranking.
- **Resultados esperados:** No hay correo, cédula ni celular; la latitud llega redondeada a dos decimales (-0,18); la página no tiene violaciones serias de axe.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado.

### P-015 · Foro con reglas y moderación

- **HU:** HU-008, HU-009
- **Nivel:** API
- **Descripción:** Se espera que publicar exija aceptar las reglas y que el técnico pueda retirar un aporte con motivo visible.
- **Procedimiento:**
  1. Como responsable, publicar sin marcar las reglas; luego marcarlas.
  2. Reportar el aporte.
  3. Como técnico, abrir «Moderación del foro» y retirarlo con un motivo.
- **Resultados esperados:** Sin reglas, error; con reglas se publica; el reporte llega a moderación; el aporte retirado muestra «Aporte retirado por moderación» con el motivo y sin el texto original.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado.

### P-016 · Respaldo y estado del sistema

- **HU:** HU-051
- **Nivel:** API
- **Descripción:** Se espera que el administrador descargue un respaldo completo y vea el estado de la base.
- **Procedimiento:**
  1. Ingresar como administrador.
  2. Pulsar «Descargar respaldo».
- **Resultados esperados:** Se descarga `respaldo-nexo-AAAA-MM-DD-HH-MM.sql` con la cabecera «PostgreSQL database dump»; el panel muestra latencia, tamaño y filas por tabla.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado.

### P-017 · Carga masiva del catálogo

- **HU:** HU-043
- **Nivel:** API
- **Descripción:** Se espera que el CSV cree o actualice plantas y reporte las líneas con error.
- **Procedimiento:**
  1. Como técnico, abrir «Catálogo» y «Cargar CSV».
  2. Subir un archivo con una planta nueva, una existente modificada y una línea con ciclo «MEDIO».
- **Resultados esperados:** «1 plantas nuevas, 1 actualizadas» y «Línea 3: El ciclo debe ser CORTO o LARGO».
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · `POST /api/msp/plantas/importar` devolvió 1 creada, 1 actualizada y el error de la línea 3.

### P-018 · Accesibilidad y diseño adaptable

- **HU:** Todas
- **Nivel:** e2e (Playwright + axe)
- **Descripción:** Se espera que las pantallas públicas y de los tres roles cumplan WCAG 2.1 AA en móvil y escritorio.
- **Procedimiento:**
  1. Ejecutar `pnpm e2e` con la aplicación corriendo.
- **Resultados esperados:** 0 violaciones serias o críticas en 23 pantallas, en 412 px y 1440 px.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 8/8 pruebas en verde. En la primera ejecución axe encontró un campo de archivo sin etiqueta en «Actividades»; se corrigió y se volvió a ejecutar.

### P-019 · Rendimiento, accesibilidad y buenas prácticas con Lighthouse

- **HU:** Todas
- **Nivel:** Auditoría (Lighthouse 12)
- **Descripción:** Se espera que las pantallas principales obtengan al menos 90 en rendimiento, accesibilidad, buenas prácticas y SEO, en móvil y en escritorio.
- **Procedimiento:**
  1. Levantar la aplicación con `docker compose up --build`.
  2. Auditar con Lighthouse 9 pantallas públicas y 4 con sesión (responsable, técnico del MSP y administrador), en modo móvil y escritorio.
  3. Corregir lo que baje de 90 y volver a medir.
- **Resultados esperados:** Las cuatro categorías en 90 o más en las 26 mediciones.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Accesibilidad y SEO 100 en todas; rendimiento entre 99 y 100; buenas prácticas 100, salvo 96 en «Mapa» y «Solicitar huerto» en móvil por la resolución de los mosaicos de OpenStreetMap. En la primera medición el rendimiento móvil bajó a 92–95 en 5 pantallas por saltos de diseño (CLS de hasta 0,87) al cargar los datos; se corrigió y se volvió a medir.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado · Lighthouse 12 con Microsoft Edge en 10 pantallas públicas (portada, mapa, ranking, estadísticas, plantas, saberes, foro, solicitar, ingresar y jugar), móvil y escritorio. Accesibilidad y SEO 100 en las 20 mediciones; escritorio 99–100 en rendimiento; móvil 90–98 (el mínimo es «Mapa», que descarga los mosaicos de OpenStreetMap); buenas prácticas 100, salvo 96 en «Mapa» y «Solicitar huerto» en móvil. La primera medición dio 93 en «Saberes» móvil: el diccionario de traducciones viajaba en el paquete inicial aunque no se usara en español; ahora se descarga solo al elegir otro idioma y subió a 96.

### P-020 · Flujo básico completo en la interfaz

- **HU:** HU-037 a HU-049, HU-051
- **Nivel:** e2e (Playwright, recorrido con capturas)
- **Descripción:** Se espera que el flujo completo funcione en la interfaz, de la solicitud pública a los puntos validados y lo que ve el público.
- **Procedimiento:**
  1. Ejecutar `node e2e/capturas-flujo.mjs` con la aplicación corriendo.
  2. El script llena «Solicitar huerto», ingresa como técnico y aprueba la solicitud, lee la contraseña temporal en Mailpit, ingresa como el nuevo responsable y la cambia.
  3. Intenta agregar una planta de otra altitud, registra un riego con evidencia en el huerto demo y, como técnico, valida la evidencia.
  4. Recorre las pantallas del responsable, del técnico, del público y del administrador.
- **Resultados esperados:** Cada paso termina en la pantalla esperada y deja una captura en `test-results/capturas-flujo/`.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · 35 capturas; la evidencia aprobada otorgó los puntos y el correo llegó con la contraseña temporal.

### P-021 · Interfaz en inglés y kichwa

- **HU:** HU-053
- **Nivel:** e2e (Playwright + axe)
- **Descripción:** Se espera que la interfaz cambie de idioma, recuerde la elección y siga siendo accesible.
- **Procedimiento:**
  1. Elegir «English» en la rueda «Idioma y tema» y abrir la portada.
  2. Abrir «Jugar» y usar dos herramientas.
  3. Elegir «Kichwa» y recargar.
- **Resultados esperados:** El atributo `lang` cambia a `en` y luego a `qu`; el título de la portada, los botones y los avisos del juego aparecen en inglés; en kichwa aparece «Yurata akllay»; sin violaciones serias de axe.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado · móvil y escritorio. El recorrido de todas las pantallas por rol en inglés dejó sin traducir solo datos (nombres de personas, huertos, plantas y textos del foro).

### P-022 · Huerto interactivo y juego de los 13 pasos

- **HU:** HU-054
- **Nivel:** e2e
- **Descripción:** Se espera que el juego acepte solo el paso que sigue y guíe a quien se equivoca.
- **Procedimiento:**
  1. Abrir «Jugar» y elegir «Manzanilla».
  2. Tocar «Regadera» antes de preparar la tierra.
  3. Tocar «Azadón».
- **Resultados esperados:** Con la regadera se anuncia «Todavía no. Ahora toca: Preparación de la tierra.» y la planta no avanza; con el azadón la planta reacciona y el avance pasa a «Paso 2 de 13». Tras dos fallos seguidos se resalta la herramienta correcta.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado · móvil y escritorio.

### P-023 · Corregir y borrar registros del responsable

- **HU:** HU-055
- **Nivel:** API
- **Descripción:** Se espera que se pueda corregir y borrar lo que no tiene historia, y que el sistema proteja lo que sí la tiene.
- **Procedimiento:**
  1. Editar el nombre de un voluntario; intentar ponerle una fecha de nacimiento futura.
  2. Agregar una planta, empezar un ciclo y borrarlo.
  3. Empezar otro ciclo, registrar la preparación de la tierra e intentar borrar el ciclo y quitar la planta.
  4. Anular ese paso, borrar el ciclo y quitar la planta.
  5. Intentar anular un paso que el MSP ya revisó.
- **Resultados esperados:** 1: 200 y 400. 2: 204. 3: 409 en ambos. 4: 204 en los tres. 5: 409.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado.

### P-024 · CRUD del foro, del catálogo y de las cuentas

- **HU:** HU-055, HU-008, HU-043
- **Nivel:** API
- **Descripción:** Se espera que solo el autor edite o borre su aporte, que el catálogo proteja las plantas en uso y que el administrador corrija nombres.
- **Procedimiento:**
  1. Publicar un aporte; intentar editarlo como técnico; editarlo como autor; borrarlo.
  2. Como técnico, intentar borrar «Manzanilla»; crear una planta nueva y borrarla.
  3. Como administrador, editar el nombre de una cuenta.
- **Resultados esperados:** 1: 403, 200, 204 y luego 404 al abrirlo. 2: 409, 201 y 204. 3: 200.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado.

### P-025 · Plantas y saberes con fuentes verificadas

- **HU:** HU-056
- **Nivel:** Unitaria (Vitest)
- **Descripción:** Se espera que cada planta del catálogo inicial y cada saber cite al menos una fuente conocida.
- **Procedimiento:**
  1. Ejecutar `pnpm --filter @nexo/shared test`.
- **Resultados esperados:** Las 44 plantas de `seed-plantas.json` y los saberes de `SABERES` tienen fuentes y todas existen en `FUENTES`.
- **Ejecución:** 05/12/2026 · Equipo Nexo · Aprobado · 68/68.

### P-026 · Datos del huerto: diseño, cerca, área, suelo, agua y abono

- **HU:** HU-011, HU-012, HU-013
- **Nivel:** API
- **Descripción:** Se espera que el responsable registre el diseño, la cerca y las condiciones de su huerto con valores válidos, y que nadie más pueda cambiarlos.
- **Procedimiento:**
  1. Como responsable del huerto, enviar `PATCH /api/huertos/:id` sin subtipos, con área 0 y con valores que no existen (cerca «LADRILLO», suelo «ROCOSO», agua «LLUVIA», abono «QUIMICO»).
  2. Enviar subtipos válidos, cerca `VIVA`, área 45,5 m², suelo `MARGOSO`, agua `CANAL` y abono `COMPOST`, y volver a leer el huerto.
  3. Como responsable de otro huerto, intentar el mismo cambio.
- **Resultados esperados:** 1: 400 con un error por cada campo. 2: 200 y los seis valores quedan guardados. 3: 403.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · 400 con cada error en el formato `{ campo, mensaje }`; 200 y los seis valores guardados; 403 para el otro responsable.

### P-027 · Bodega del huerto

- **HU:** HU-015
- **Nivel:** API
- **Descripción:** Se espera que el responsable registre lo que guarda en la bodega por espacio, lo corrija y lo borre, y que otro responsable no lo vea.
- **Procedimiento:**
  1. Enviar un artículo con el espacio «COCINA» (no existe), sin nombre, sin unidad y con cantidad −1.
  2. Registrar un azadón en «Herramientas», esquejes de toronjil en «Semillas y plántulas» y compost en «Abonos».
  3. Cambiar la cantidad de uno a 20 y borrar otro.
  4. Como responsable de otro huerto, pedir la bodega.
- **Resultados esperados:** 1: 400. 2: 201 en los tres. 3: 200 con cantidad 20 y 204. 4: 403.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado.

### P-028 · Mis puntos, insignias, nivel y talentos

- **HU:** HU-034
- **Nivel:** API
- **Descripción:** Se espera que el responsable vea sus puntos en el ranking, el avance de cada misión con su insignia y el nivel y talentos de cada voluntario.
- **Procedimiento:**
  1. Como responsable demo, pedir `GET /api/puntos`, `GET /api/misiones` y `GET /api/voluntarios`.
- **Resultados esperados:** El ranking incluye el huerto con sus puntos; hay al menos 10 misiones, cada una con insignia, y `cumplida` es verdadero solo cuando `actual ≥ meta`; cada voluntario trae nivel, talentos y el progreso hacia el siguiente nivel.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · 10 misiones; los voluntarios traen `nivel`, `talentos` y `siguiente.progreso`.

### P-029 · Registro centralizado y cambio de responsable

- **HU:** HU-050
- **Nivel:** API
- **Descripción:** Se espera que el MSP consulte y descargue el registro de todos los huertos y pueda cambiar al responsable de uno, y que el responsable anterior pierda el acceso.
- **Procedimiento:**
  1. Como técnico del MSP, pedir `GET /api/msp/huertos` y descargar `registro.csv`.
  2. Como responsable, pedir el mismo registro.
  3. Como técnico, cambiar el responsable con una cédula inválida y luego con datos válidos de una persona nueva.
  4. Como responsable anterior, pedir los datos del huerto.
- **Resultados esperados:** 1: 200 y el CSV contiene el huerto. 2: 403. 3: 400 y luego 200 con `cuentaNueva: true` y la clave temporal enviada por correo. 4: 403.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · La prueba esperaba al inicio 201 en el cambio de responsable; el servicio responde 200, que es correcto para una actualización, y se corrigió la prueba.

### P-030 · Huerto virtual de la comunidad

- **HU:** HU-016
- **Nivel:** Unitaria (Vitest) + e2e
- **Descripción:** Se espera que el huerto virtual muestre cada planta en la etapa de su último paso, que la etapa no retroceda y que el progreso sea 0 sin plantas.
- **Procedimiento:**
  1. Ejecutar `pnpm --filter @nexo/shared test` (bloque `huertoVirtual`).
  2. En el flujo e2e del responsable, registrar un riego y llegar a `/panel/virtual`.
- **Resultados esperados:** Sin plantas, progreso 0; con una cosecha y luego un riego, la planta sigue «Cosechada»; tras registrar, la pantalla del huerto virtual se abre con el aviso «Los puntos llegarán cuando el MSP valide».
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · 69/69 unitarias; e2e en móvil y escritorio.

### P-031 · Fase lunar y actividad recomendada del día

- **HU:** HU-017
- **Nivel:** Unitaria (Vitest)
- **Descripción:** Se espera que el sistema calcule la fase lunar de fechas conocidas, recomiende la actividad del día y no invente una fase fuera del rango de cálculo.
- **Procedimiento:**
  1. Ejecutar `pnpm --filter @nexo/shared test` (bloque `faseLunar`).
- **Resultados esperados:** 08/04/2024 luna nueva, 16/04/2024 creciente, 23/04/2024 llena, 01/05/2024 menguante, 06/01/2000 luna nueva y 20/07/1969 creciente; fechas fuera de 1900–2100 o inválidas devuelven «no disponible»; en luna nueva se recomienda preparar la tierra.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · 69/69.

### P-032 · Calendario de actividades del responsable

- **HU:** HU-029
- **Nivel:** e2e (Playwright + axe)
- **Descripción:** Se espera que el responsable abra «Actividades» y vea qué sigue en cada planta, sin problemas de accesibilidad.
- **Procedimiento:**
  1. Ingresar como `demo@nexo.test`.
  2. Revisar el bloque «Qué sigue en cada planta» del panel y abrir `/panel/ciclos`.
- **Resultados esperados:** El panel muestra «Qué sigue en cada planta»; `/panel/ciclos` muestra el título «Actividades»; axe sin violaciones serias ni críticas.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · móvil y escritorio.

### P-033 · Insignias y misiones

- **HU:** HU-031, HU-032, HU-034
- **Nivel:** Unitaria (Vitest) + API
- **Descripción:** Se espera que el avance de una misión no pase de su meta y que la insignia se gane solo al cumplirla.
- **Procedimiento:**
  1. Ejecutar `pnpm --filter @nexo/shared test` (bloque `misiones`) con 7 siembras y ningún ciclo completo.
  2. Pedir `GET /api/misiones` como responsable demo (ver P-028).
- **Resultados esperados:** «Guardián de la semilla» queda en 5 de 5 y cumplida; «Ciclo completo» sigue sin cumplir; en la API cada misión trae su insignia y su avance.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado.

### P-034 · Ficha pública de una planta con dosis, contraindicaciones y fuentes

- **HU:** HU-056
- **Nivel:** API + e2e
- **Descripción:** Se espera que la ficha de cada planta muestre su foto real, su dosis, sus contraindicaciones y las fuentes que la respaldan.
- **Procedimiento:**
  1. Pedir `GET /api/publico/plantas/:id` de «Albahaca».
  2. Abrir `/plantas` y entrar en la ficha de «Albahaca».
  3. Revisar las fotos del catálogo y de la ficha en tema claro y oscuro, a 360 y 1280 px.
- **Resultados esperados:** La respuesta trae `dosificacion`, `contraindicaciones` y `fuentes`; la página muestra el título «Albahaca», «Contraindicaciones» y los enlaces «Fuente 1» y «Fuente 2», que abren cada fuente en otra pestaña. 3: cada tarjeta muestra la foto de la planta con el texto alternativo «Foto de {nombre} ({nombre científico})», ninguna imagen queda rota, la página no se desborda y la ficha muestra el autor, la licencia y el enlace «Ver en Wikimedia Commons». Las plantas sin foto segura muestran el ícono de hoja.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · La página quedó en blanco con el error «Cannot read properties of undefined (reading 'length')»: la API no enviaba el campo `fuentes`. Se agregó `fuentes` a la consulta pública (`apps/backend/src/publico.ts`).
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Tras la corrección, la ficha muestra la dosis, las contraindicaciones y las dos fuentes.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · Las fuentes se muestran solo como «Fuente 1» y «Fuente 2», del mismo tamaño en la ficha y en las tarjetas de saberes, con `target="_blank"` y enlace `https`; la cita completa queda en el título y en el nombre accesible. Todas las fuentes tienen enlace (prueba unitaria nueva).
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · 42 de las 44 plantas muestran su foto (Matico y Escancel muestran el ícono, ver [créditos de imágenes](../creditos-de-imagenes.md)); 0 imágenes rotas y 0 px de desborde en claro, oscuro y 360 px; la ficha de «Albahaca» muestra «Foto: gnuckx · CC0 · Ver en Wikimedia Commons»; axe sin violaciones serias.

### P-035 · La fecha de hoy se calcula en la hora de Ecuador

- **HU:** HU-044
- **Nivel:** Unitaria (Vitest) + e2e
- **Descripción:** Se espera que un paso registrado de noche en Ecuador no se rechace como «fecha futura» aunque el navegador o el servidor estén en otra zona horaria.
- **Procedimiento:**
  1. Ejecutar `pnpm --filter @nexo/shared test` (bloque `hoyEcuador`).
  2. Ejecutar el flujo e2e del responsable después de las 19:00 de Ecuador con el navegador en UTC.
- **Resultados esperados:** 03:00 UTC del 18/12/2026 da 2026-12-17 y 05:00 UTC da 2026-12-18; el paso se registra sin el mensaje «La fecha no puede ser futura».
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · A las 22:00 de Ecuador el formulario proponía la fecha del día siguiente (UTC) y la API la rechazaba como futura; fallaron los 2 flujos del responsable.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Se agregó `hoyEcuador()` en `@nexo/shared` y lo usan la API, el formulario y el calendario lunar; 69/69 unitarias y 10/10 e2e.

### P-036 · Facilidad de operación del panel

- **Requisito:** RNF-001
- **Nivel:** e2e (`node e2e/rnf-interfaz.mjs`) + revisión manual
- **Descripción:** Se espera que las tareas frecuentes estén a un toque desde el menú y que cada pantalla diga para qué sirve.
- **Procedimiento:**
  1. Ingresar como responsable y buscar «Registrar», «Puntos» y «Voluntarios» en el menú del panel.
  2. Recorrer las pantallas del panel y revisar que tengan título y una frase de propósito.
  3. Hacer la prueba con tres personas que nunca usaron la aplicación (criterio 4).
- **Resultados esperados:** Los tres accesos están en el menú principal; todas las pantallas tienen título y frase; dos de tres personas registran un paso en menos de 5 minutos.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Criterios 1 y 2 cumplen. Falta revisar el doble envío (criterio 3) y la prueba con usuarios (criterio 4).
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado (navegación) · Al abrir «Cómo funcionan los puntos», «Términos y condiciones» o «Política de privacidad» desde el pie, la página nueva empieza arriba (`scrollY = 0`; antes se abría a media página). `/terminos#reglas-foro` baja hasta las reglas del foro. Prueba e2e «enlaces del pie» en móvil y escritorio. El enlace del ranking dice «Cómo funcionan los puntos», igual que el pie (antes «Cómo se calcula»).

### P-037 · Mensajes de error completos

- **Requisito:** RNF-002
- **Nivel:** API (`node apps/backend/test/rnf.verificacion.mjs`)
- **Descripción:** Se espera que una solicitud con varios errores los informe todos a la vez y que cada mensaje diga la regla o un ejemplo.
- **Procedimiento:**
  1. Enviar `POST /api/solicitudes` vacío.
- **Resultados esperados:** 400 con todos los campos y cada mensaje con la regla o un ejemplo de valor correcto, en español.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Llegan los 13 errores juntos, pero solo 5 dicen la regla o un ejemplo, y un mensaje sale en inglés: «nombreResponsable must be shorter than or equal to 120 characters» cuando falta el nombre.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Tras las correcciones, los 13 mensajes llegan juntos, en español, uno por campo y con la regla y un ejemplo (por ejemplo «La cédula no es válida: revisa los 10 dígitos, por ejemplo 1710034065.»). La interfaz y la API usan los mismos textos (`MENSAJES_SOLICITUD` en `@nexo/shared`) y `apps/backend/src/errores.ts` traduce las reglas sin mensaje propio.
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · Con las casillas nuevas de HU-057 y HU-058 llegan 15 errores juntos; las casillas dicen qué hacer y por qué («Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.»). 24 de 24 criterios de API.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · Con el resumen de errores visible, escribir y borrar seguido ya no quita el foco del campo ni sube la página: el resumen recibe el foco solo al enviar (flujo e2e «formularios con errores», móvil y escritorio).

### P-038 · Retroalimentación de la gamificación

- **Requisito:** RNF-003
- **Nivel:** API y e2e (`node e2e/rnf-interfaz.mjs`)
- **Descripción:** Se espera que el responsable vea el progreso de cada misión y un aviso de lo nuevo desde su último ingreso.
- **Procedimiento:**
  1. Ingresar como responsable y abrir `/panel/misiones`.
  2. Abrir `/panel` y buscar el aviso «Novedades desde tu último ingreso».
  3. Por la API, aprobar una evidencia del huerto y pedir `GET /api/huertos/:id/novedades`.
  4. Pulsar «Entendido» (`POST /api/huertos/:id/novedades/vistas`) y volver a pedir las novedades.
- **Resultados esperados:** Cada misión con barra y texto «N de M»; el aviso muestra los puntos, las evidencias revisadas (con el motivo del rechazo y la segunda oportunidad), las insignias nuevas y el nivel de cada voluntario que sumó puntos; después de «Entendido» ya no hay novedades.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · 10 barras y 10 textos «N de M»; no hay aviso de novedades.
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · Tras la corrección: 10 barras y 10 textos «N de M»; el panel muestra «Novedades desde tu último ingreso» con los puntos, la insignia «Botica comunitaria» y los voluntarios que sumaron puntos. Por la API, +11 puntos y 1 evidencia aprobada; otro rol recibe 403; después de «Entendido» no quedan novedades.

### P-039 · Accesibilidad en todas las pantallas

- **Requisito:** RNF-004
- **Nivel:** e2e (`node e2e/rnf-interfaz.mjs`, axe-core)
- **Descripción:** Se espera que ninguna pantalla pública ni de los tres roles tenga violaciones serias, que el zoom al 200 % no obligue a desplazarse en horizontal y que los controles midan al menos 44 × 44 px en celular.
- **Procedimiento:**
  1. Recorrer las pantallas a 360 y 1366 px con axe.
  2. Repetir a 683 px con escala 2 (zoom 200 %).
  3. Medir botones, casillas y enlaces de navegación a 360 px.
  4. Elegir el tema oscuro en la rueda «Idioma y tema», recargar y repetir axe a 360 y 1366 px.
- **Resultados esperados:** 0 violaciones serias o críticas en ambos temas; sin desplazamiento horizontal; todos los controles de al menos 44 × 44 px.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · axe y zoom cumplen. Hay controles menores a 44 px en 22 pantallas (32 en `/saberes`, 5 en `/panel/huerto`, 4 en `/solicitar`). Faltan la prueba con lector de pantalla y la revisión del kichwa.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Parcial · axe, zoom 200 % y 44 × 44 px cumplen en todas las pantallas, también en tema oscuro (axe con contraste a 360 y 1366 px, y la rueda «Idioma y tema» guarda el tema al recargar). El kichwa cubre toda la interfaz. Faltan la prueba con lector de pantalla y la revisión del kichwa por una persona hablante.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Parcial · Se recorrieron 37 pantallas de los cuatro perfiles en kichwa e inglés: solo quedaban en español datos de la base (nombres de huertos y plantas) y el aviso de la contraseña corta, que ya se traduce. «Mapa» en kichwa pasa a «Pampa rikuchik», como el resto del diccionario; una prueba unitaria falla si una traducción queda igual al español sin motivo. La barra superior sigue igual en los tres idiomas. Falta la revisión del kichwa por una persona hablante.

### P-040 · Errores controlados

- **Requisito:** RNF-005
- **Nivel:** API + e2e
- **Descripción:** Se espera que la API nunca exponga trazas ni responda 500 y que la interfaz no tenga errores de consola.
- **Procedimiento:**
  1. Pedir una ruta inexistente, enviar un JSON mal formado y un identificador inválido.
  2. Recorrer los cuatro perfiles vigilando la consola y las respuestas.
- **Resultados esperados:** 404 y 400 en JSON sin traza; 0 errores de consola y 0 respuestas 500.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Los criterios 1 y 4 cumplen. Falta el filtro global, el límite de errores en React y la prueba con el correo detenido.

### P-041 · Estado del sistema

- **Requisito:** RNF-006
- **Nivel:** API
- **Descripción:** Se espera que `/api/salud` responda rápido e informe el estado de la base de datos, y que un respaldo del panel del administrador se pueda restaurar.
- **Procedimiento:**
  1. Pedir `GET /api/salud` y medir el tiempo.
  2. Descargar un respaldo como administrador, subir un archivo que no es respaldo, uno con una orden `\!` de psql, uno con `PROGRAM` y uno cortado a la mitad.
  3. Restaurar el respaldo completo con «Restaurar respaldo» y revisar la bitácora.
- **Resultados esperados:** 200 en menos de 1 s, con el estado de la API y de la base. Los cuatro archivos malos dan 400 y la base no cambia; el técnico del MSP recibe 403; el respaldo completo se restaura y queda «Restauró un respaldo de la base de datos» en la bitácora.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Responde en 2 ms, pero solo `{"estado":"ok"}`, sin la base. Falta la política de reinicio en Docker Compose y la prueba de restauración del respaldo.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Tras las correcciones, `/api/salud` responde `{"estado":"ok","baseDeDatos":"ok"}` en 3 ms y 503 si la base no contesta; todos los servicios de Docker Compose tienen `restart: unless-stopped`. Falta la prueba de restauración del respaldo y el monitoreo del despliegue.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Parcial · Con «Restaurar respaldo», los archivos malos dan 400 sin tocar la base (el cortado falla en psql y la transacción se deshace), el técnico recibe 403 y el respaldo completo se restaura en 1,3 s: un cambio hecho después del respaldo vuelve a su valor, la bitácora sigue sin permitir borrados y registra la restauración. Falta el monitoreo del despliegue.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · Hallazgo en la corrida completa: un respaldo cortado a mitad de los datos de una tabla se restauraba a medias (quedaba la tabla de usuarios vacía). Corregido exigiendo la marca final de pg_dump; ahora el respaldo cortado al 30, 50, 90 y 99 % da 400 «El respaldo está incompleto…» y el número de usuarios no cambia.

### P-042 · Confidencialidad de los datos personales

- **Requisito:** RNF-007
- **Nivel:** API
- **Descripción:** Se espera que las respuestas públicas no tengan datos personales y que un responsable no pueda saber si existe otro huerto.
- **Procedimiento:**
  1. Revisar `/publico/huertos`, la ficha pública de un huerto, `/publico/ranking`, `/publico/estadisticas` y `/foro` buscando cédula, correo, celular, fecha de nacimiento y hash.
  2. Como responsable, pedir los voluntarios de otro huerto y de un huerto que no existe.
  3. Revisar `GET /api/auth/yo`.
- **Resultados esperados:** Ningún dato personal; la misma respuesta 403 en ambos casos del paso 2; sin hash.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Pasos 1 y 3 cumplen; en el paso 2 otro huerto da 403 y uno inexistente da 404, lo que revela si existe.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Tras la corrección, un huerto inexistente y uno ajeno responden igual, 403 «Solo el responsable del huerto puede hacer esto.». Pasos 1 a 3 cumplen. Falta verificar en el despliegue que HTTP redirige a HTTPS (criterio 4).

### P-043 · Integridad de los datos y los puntos

- **Requisito:** RNF-008
- **Nivel:** API + revisión de código
- **Descripción:** Se espera que la API ignore campos no permitidos y rechace archivos falsos.
- **Procedimiento:**
  1. Como responsable, enviar un `PATCH` del huerto con `puntosTotales: 999999`, `responsableId` y `activo: false`.
  2. Como técnico, subir como foto de una planta un archivo de texto con tipo `image/png`.
  3. Revisar que el frontend no use `dangerouslySetInnerHTML` (HTML del foro).
- **Resultados esperados:** 1: 200 y los puntos, el responsable y el estado no cambian. 2: 400 con los tipos aceptados. 3: el HTML se muestra como texto.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · 1 y 3 cumplen (puntos 1250 → 1250; React escapa el texto). El archivo falso se acepta con 200.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Tras la corrección, el archivo falso se rechaza con 400 «… no es una foto (JPG, PNG, WebP) ni un video (MP4, WebM, MOV) válido» porque se revisa su firma (primeros bytes); una foto PNG real se acepta.

### P-044 · Autenticidad y resistencia a ataques

- **Requisito:** RNF-009
- **Nivel:** API
- **Descripción:** Se espera que la sesión sea corta, que se bloqueen los intentos repetidos y que la API envíe cabeceras de seguridad y un CORS restringido.
- **Procedimiento:**
  1. Ingresar con un correo inexistente y con una contraseña errada.
  2. Enviar un token alterado.
  3. Leer el vencimiento del token.
  4. Fallar 6 veces seguidas el ingreso.
  5. Revisar las cabeceras y pedir con `Origin: https://sitio-ajeno.example`.
- **Resultados esperados:** 1: el mismo mensaje. 2: 401. 3: 8 horas. 4: 429 en el sexto. 5: `X-Content-Type-Options` y HSTS presentes, sin `X-Powered-By`; CORS no permite el dominio ajeno.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · 1 y 2 cumplen. La sesión dura 168 horas, el sexto intento da 401, no hay cabeceras de `helmet` (se expone `X-Powered-By: Express`) y CORS acepta cualquier origen.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Tras las correcciones: sesión de 8 horas; el sexto intento seguido con el mismo correo da 429 «Demasiados intentos fallidos. Vuelve a intentarlo en 15 minutos.» (20 por origen); cabeceras de `helmet` (`X-Content-Type-Options: nosniff`, HSTS) y sin `X-Powered-By`; CORS solo para `CORS_ORIGIN` o `APP_URL`.

### P-045 · Trazabilidad de las decisiones

- **Requisito:** RNF-010
- **Nivel:** API y e2e
- **Descripción:** Se espera que cada decisión del MSP o del administrador quede registrada, se pueda consultar con filtros y no se pueda alterar.
- **Procedimiento:**
  1. Como técnico, aprobar una solicitud, rechazar una evidencia con motivo y aprobarla en el segundo intento; retirar un aporte del foro.
  2. Como administrador, editar una cuenta.
  3. Pedir `GET /api/msp/auditoria` filtrando por huerto, por acción, por persona y por fecha.
  4. Pedir la bitácora como responsable.
  5. Intentar `DELETE` y `PATCH` sobre un registro de la bitácora, y `UPDATE`/`DELETE` directo en la tabla `bitacora` de PostgreSQL.
  6. Abrir `/panel/bitacora` como técnico y como administrador.
- **Resultados esperados:** 1 y 2: cada decisión aparece con usuario, rol, fecha, registro afectado, huerto y motivo (de la edición solo se guardan los nombres de los campos). 3: los filtros devuelven solo lo pedido y una fecha mal escrita da 400 con un ejemplo. 4: 403. 5: 404 en la API y error «La bitácora no se puede modificar ni borrar.» en la base. 6: la pantalla lista los registros por páginas, sin violaciones de axe.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Las 50 evidencias aprobadas guardan quién las revisó; no existe la bitácora (404).
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · Tras la corrección: la bitácora registra SOLICITUD_APROBADA, EVIDENCIA_RECHAZADA (con el motivo «La foto no muestra el huerto.»), EVIDENCIA_APROBADA, APORTE_RETIRADO y CUENTA_EDITADA (`campos: ["nombre"]`); los filtros funcionan y «desde=ayer» da 400; el responsable recibe 403; DELETE y PATCH dan 404 y la base rechaza UPDATE, DELETE y TRUNCATE. `/panel/bitacora` muestra 137 registros de la demo en 7 páginas.

### P-046 · Modularidad del código

- **Requisito:** RNF-011
- **Nivel:** Estática
- **Descripción:** Se espera que el código esté separado por dominio, sin archivos de más de 400 líneas y sin errores de lint, tipos ni formato.
- **Procedimiento:**
  1. Ejecutar `pnpm lint`, `pnpm typecheck` y `pnpm exec prettier --check .`.
  2. Contar las líneas de cada archivo de código.
- **Resultados esperados:** Todo en verde y ningún archivo de más de 400 líneas.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Lint y tipos sin errores; Prettier marca 29 archivos; 10 archivos pasan de 400 líneas (`traducciones.ts` 1.332, `Msp.tsx` 1.040, `huertos.ts` 751, `Equipo.tsx` 641, `Publico.tsx` 623, `ui.tsx` 598, `Gestion.tsx` 547, `Registrar.tsx` 542, `msp.ts` 539, `Ciclos.tsx` 408).
- **Ejecución:** 18/12/2026 · Equipo Nexo · Parcial · Lint, tipos y `pnpm format:check` sin errores; el formato se comprueba en CI. Siguen los archivos de más de 400 líneas.

### P-047 · Configuración documentada

- **Requisito:** RNF-012
- **Nivel:** Revisión
- **Descripción:** Se espera que toda variable de entorno que lee el código esté en `.env.example` y que haya un README para desarrolladores.
- **Procedimiento:**
  1. Comparar las variables `process.env.*` del backend con `.env.example`.
  2. Seguir el README desde cero.
- **Resultados esperados:** Todas las variables documentadas; el proyecto levanta y las pruebas corren en menos de 30 minutos.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Faltan `CORS_ORIGIN`, `PORT`, `SMTP_FROM`, `SMTP_HOST`, `SMTP_PORT` y `UPLOADS_DIR` en `.env.example`. El README para desarrolladores y los formatos CSV están pendientes.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Tras la auditoría, `.env.example` documenta las seis variables como opcionales con su valor por defecto. Faltan el README para desarrolladores y los formatos CSV.
- **Ejecución:** 18/12/2026 · Equipo Nexo · Parcial · El README tiene la sección «Para desarrolladores» (requisitos, instalación, estructura del código, pruebas y cómo contribuir). Faltan los formatos CSV.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Parcial · Todas las variables que lee el código (backend, seed y `vite.config.ts`) están en `.env.example`, y `docs/desplegar-en-railway.md` explica las variables y secretos del despliegue. Faltan los formatos CSV.

### P-048 · Capacidad de ser probado

- **Requisito:** RNF-013
- **Nivel:** Revisión
- **Descripción:** Se espera que toda HU y todo RNF tengan un caso, que se mida la cobertura y que CI ejecute todas las pruebas.
- **Procedimiento:**
  1. Revisar [trazabilidad.md](../trazabilidad.md).
  2. Revisar `.github/workflows/ci.yml` y la medición de cobertura.
- **Resultados esperados:** Ninguna HU ni RNF sin caso; cobertura de `@nexo/shared` de al menos 80 %; CI con tipos, lint, unitarias, API y e2e.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Todas las HU y los RNF tienen caso y CI ejecuta las cinco etapas. Falta medir la cobertura.

### P-049 · Diseño adaptable en cinco anchos

- **Requisito:** RNF-014
- **Nivel:** e2e (`node e2e/rnf-interfaz.mjs`)
- **Descripción:** Se espera que ninguna pantalla de los cuatro perfiles se desborde en horizontal en celular, tableta, laptop y escritorio.
- **Procedimiento:**
  1. Recorrer las 31 pantallas públicas y de los tres roles a 360, 768, 1024, 1366 y 1920 px midiendo `scrollWidth` contra el ancho visible.
  2. Abrir la portada en español, inglés y kichwa a 360, 1280 y 1440 px y comparar la barra superior (controles, orden, altura y desborde).
- **Resultados esperados:** Ningún desborde en las 155 combinaciones; la barra superior tiene los mismos controles, en el mismo orden y con la misma altura en los tres idiomas. A la derecha van «Ingresar» (con ícono de usuario), «Solicitar huerto» y la rueda «Idioma y tema» (en celular, «Menú» y la rueda).
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · A 768 px se desbordan `/panel/misiones` (+8 px) y `/panel/catalogo` (+69 px). Falta probar en Firefox y WebKit.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Parcial · Ninguna de las 155 combinaciones se desborda y la barra superior es igual en los tres idiomas a 360, 1280 y 1440 px (antes, en kichwa los enlaces pasaban al «Menú»). Falta probar en Firefox y WebKit.

### P-050 · Listados por páginas

- **Requisito:** RNF-015
- **Nivel:** API
- **Descripción:** Se espera que los listados que crecen se pidan por páginas.
- **Procedimiento:**
  1. Pedir el foro y las evidencias con `?pagina=2`.
- **Resultados esperados:** La respuesta trae los datos, el total y la página.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Ambos devuelven una lista sin paginar. Falta la prueba con datos masivos.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · Tras la corrección, el foro, las evidencias, las solicitudes y el registro centralizado aceptan `?pagina=N&porPagina=M` y responden `{ items, total, pagina, porPagina, paginas }`. Sin `pagina`, siguen dando la lista con su tope, que es lo que usa la interfaz. Falta la prueba con datos masivos (criterio 2).

### P-051 · Tiempo de respuesta de la API

- **Requisito:** RNF-016
- **Nivel:** API
- **Descripción:** Se espera que las consultas frecuentes respondan rápido.
- **Procedimiento:**
  1. Hacer 100 peticiones (20 a cada una) a `/publico/resumen`, `/publico/huertos`, `/publico/ranking`, `/publico/plantas` y `/foro`, y calcular el percentil 95.
- **Resultados esperados:** p95 menor a 500 ms.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Aprobado · p95 de 6 ms en local. Lighthouse sobre el despliegue queda para después de desplegar.

### P-052 · Advertencias de salud sobre las plantas

- **Requisito:** RNF-017
- **Nivel:** API + e2e
- **Descripción:** Se espera que cada planta tenga contraindicaciones y que su ficha muestre que la información es educativa y no reemplaza la consulta con un profesional de salud.
- **Procedimiento:**
  1. Revisar las 44 plantas de `GET /api/publico/plantas`.
  2. Abrir la ficha de una planta y buscar el aviso y las contraindicaciones.
- **Resultados esperados:** 44 de 44 con contraindicaciones; la ficha muestra el aviso completo y las contraindicaciones.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Reprobado · Las 44 plantas tienen contraindicaciones y la ficha las muestra junto a la dosis. La ficha de la planta termina con «Esta información es educativa. Ante síntomas graves, acude al centro de salud más cercano.», que no dice que no reemplaza la consulta con un profesional de salud, no está traducido y no aparece en «Saberes». Falta la marca de paquete caducado.
- **Ejecución:** 17/12/2026 · Equipo Nexo · Parcial · Tras la corrección, la ficha de la planta y «Saberes» muestran arriba «Esta información es educativa y no reemplaza la consulta con un profesional de salud…» en español, inglés y kichwa (por revisar). Criterios 1 y 2 cumplen; falta la marca de paquete caducado.

### P-053 · Términos y condiciones al registrarse

- **HU:** HU-057
- **Nivel:** API + e2e
- **Descripción:** Se espera que nadie se registre ni use el panel sin aceptar la versión vigente de los términos y condiciones.
- **Procedimiento:**
  1. Enviar `POST /api/solicitudes` válida pero con `aceptaTerminos: false`.
  2. Enviarla con `aceptaTerminos: true` y revisar la solicitud guardada.
  3. Abrir `/terminos` sin sesión.
  4. Entrar por primera vez con una cuenta nueva del técnico y tratar de abrir `/panel` sin aceptar los términos.
  5. Aceptarlos y abrir `/panel`.
- **Resultados esperados:** 1: 400 con el campo `aceptaTerminos` y el mensaje «Marca la casilla para aceptar los términos y condiciones: sin ella no se puede continuar.». 2: 201 con la fecha y la versión de los términos aceptados. 3: la página muestra los términos y las reglas del foro, sin la fecha de la versión a la vista. 4: se muestran los términos y el panel no abre. 5: el panel abre.
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · API (`P-053 …` en `api.e2e.test.mjs`) y e2e en móvil y escritorio. 1: 400 con `aceptaTerminos` y el mensaje esperado. 2: la solicitud aprobada guarda la fecha y la versión `2026-12-19`, que pasan a la cuenta. 3: `/terminos` muestra la versión y las reglas del foro numeradas, sin violaciones de axe. 4: el técnico nuevo va a `/panel/clave`, ve las casillas y sin marcarlas recibe el mensaje; la API responde 403 «Acepta los términos y condiciones para continuar.» a una cuenta anterior a la versión (`ambato@nexo.test`). 5: al aceptar, el panel abre.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · Tras unificar los nombres: el título y el enlace del pie dicen «Términos y condiciones», `/terminos` ya no muestra «Versión del …» ni «Proyecto académico de la materia Calidad de Software (EPN).» y la versión se sigue guardando al aceptar; los mensajes dicen «… los términos y condiciones: sin ella no se puede continuar.».

### P-054 · Reglas del foro al registrarse

- **HU:** HU-058
- **Nivel:** API + e2e
- **Descripción:** Se espera que las reglas del foro se acepten una vez al registrarse y que quien no las aceptó no pueda publicar.
- **Procedimiento:**
  1. Enviar una solicitud con `aceptaReglasForo: false`.
  2. Aprobar una solicitud con las reglas aceptadas, entrar con esa cuenta y publicar un aporte sin la casilla de reglas.
  3. Con una cuenta que nunca aceptó las reglas, enviar `POST /api/foro`.
- **Resultados esperados:** 1: 400 con el campo `aceptaReglasForo`. 2: 201 y el formulario del foro no pide la casilla. 3: 403 «Acepta las reglas del foro para publicar.».
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · 1: 400 con `aceptaReglasForo` y «Marca la casilla para aceptar las reglas de participación del foro: sin ella no se puede continuar.». 2: el aporte se publica sin la casilla porque las reglas se aceptaron al registrarse. 3: la cuenta anterior recibe 403 «Acepta las reglas del foro para publicar.», las acepta una vez al publicar y ya no se le piden. Además, al retirar un aporte el moderador elige la regla incumplida y el aviso del aporte la cita.
- **Ejecución:** 19/12/2026 · Equipo Nexo · Aprobado · La interfaz pide los términos y las reglas en una sola casilla («Acepto los términos y condiciones de Hampi Yura.», las reglas son una sección de los términos) que envía `aceptaTerminos` y `aceptaReglasForo`; sin marcarla sale un solo mensaje. La API sigue respondiendo 400 con `aceptaReglasForo` si falta. El foro ya no muestra el cuadro de reglas: están en `/terminos#reglas-foro`.

### P-055 · Huerto virtual con tipo, cerca y plantas

- **HU:** HU-059
- **Nivel:** API + e2e (Playwright + axe)
- **Descripción:** Se espera que el huerto virtual refleje el tipo de huerto, el tipo de cerca y las plantas sembradas, también para un lector de pantalla.
- **Procedimiento:**
  1. Como responsable, registrar en «Datos del huerto» el tipo «En tierra» con surcos y la cerca «Viva».
  2. Pedir `GET /api/huertos/:id/virtual` y abrir `/panel/virtual`.
  3. Cambiar la cerca a «Metálica» y recargar.
  4. Abrir la ficha pública del huerto.
  5. Abrir el huerto virtual de un huerto sin cerca ni ciclos.
- **Resultados esperados:** 2: la respuesta trae `tipo`, `subtipos` y `tipoCerca`; el dibujo y la leyenda dicen «En tierra · surcos» y «Cerca viva», y cada parcela muestra su planta y su etapa; axe sin violaciones serias. 3: la leyenda dice «Cerca metálica». 4: el mismo dibujo. 5: dibujo sin cerca y aviso para completar los datos, sin errores en la consola.
- **Ejecución:** 18/12/2026 · Equipo Nexo · Aprobado · La API trae `tipo`, `subtipos` y `tipoCerca`; al cambiar la cerca a «Metálica» cambia en el huerto virtual y en la ficha pública. La ficha de Huerto Sumak Kawsay dibuja el fondo del tipo y la cerca, con la leyenda en texto «En tierra · surcos y camellones» y «Cerca …»; cada parcela muestra su planta y etapa; axe sin violaciones serias. Balcón Medicinal El Vecino (sin cerca) responde `tipoCerca: null` y se dibuja sin cerca, con el enlace para completar los datos en el panel.
