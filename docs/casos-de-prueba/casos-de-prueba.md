# Casos de prueba · v3.0.0

Casos de prueba de Nexo: la versión 2.0.0 integra el modelo acordado con el MSP el 06/11/2026 y la 3.0.0 (versión final) agrega idiomas, el huerto interactivo, los CRUD completos y el catálogo con fuentes. Cada caso remite a una historia de usuario de [historias-de-usuario.md](../historias-de-usuario/historias-de-usuario.md). Los casos siguen la plantilla de la materia (ID, título, descripción, procedimiento, resultados esperados y ejecuciones) y también están en [casos-de-prueba.docx](casos-de-prueba.docx).

## Cómo ejecutarlas

| Nivel | Herramienta | Comando | Casos |
| --- | --- | --- | --- |
| Unitarias (reglas de dominio) | Vitest | `pnpm --filter @nexo/shared test` | 68 |
| API de punta a punta | `node:test` + `fetch` contra la API en Docker (lee los correos en Mailpit) | `pnpm --filter backend test:e2e` | 15 |
| Interfaz de punta a punta + accesibilidad | Playwright + axe-core (WCAG 2.1 AA) | `pnpm e2e` | 5 flujos × 2 vistas (móvil 412 px y escritorio 1440 px) |
| Estáticas | TypeScript estricto y ESLint con `jsx-a11y` | `pnpm typecheck` y `pnpm lint` | — |
| Auditoría de calidad web | Lighthouse 12 (rendimiento, accesibilidad, buenas prácticas y SEO) | ver P-019 | 13 pantallas × 2 vistas |
| Recorrido del flujo básico con capturas | Playwright | `node e2e/capturas-flujo.mjs` | 35 capturas |

Las pruebas de API y de interfaz necesitan la aplicación corriendo con los datos demo (`docker compose up --build -d --wait`).

**Última ejecución:** 05/12/2026 sobre un entorno limpio (`docker compose down -v` y `up --build`): 68/68 unitarias, 15/15 de API y 10/10 de interfaz, sin violaciones serias ni críticas de axe. Lighthouse 12 con Microsoft Edge en 10 pantallas públicas × 2 vistas: accesibilidad y SEO 100, rendimiento 90–100, buenas prácticas 96–100.

**Ejecución anterior:** 09/11/2026 sobre `docker compose up --build`: 66/66 unitarias, 13/13 de API y 8/8 de interfaz, sin violaciones serias ni críticas de axe; Lighthouse entre 96 y 100 en las cuatro categorías; recorrido completo del flujo básico sin errores.

## Casos

### P-001 · Solicitud de huerto con datos inválidos

- **HU:** HU-037
- **Nivel:** API y e2e
- **Descripción:** Se espera que la solicitud pública rechace datos inválidos y explique cada campo, sin guardar nada.
- **Procedimiento:**
  1. Abrir «Solicitar huerto» sin iniciar sesión.
  2. Escribir la cédula 1234567890 y el celular 022345678.
  3. Elegir el tipo «En tierra» y no marcar la política de datos.
  4. Pulsar «Enviar solicitud».
- **Resultados esperados:** Se muestra un resumen de errores con la cédula inválida, el celular que debe empezar con 09, la ubicación faltante y el consentimiento; no se crea la solicitud.
- **Ejecución:** 09/11/2026 · Equipo Nexo · Aprobado · Respuesta 400 con los campos `cedula`, `celular` y `aceptaPrivacidad`; en pantalla, resumen de errores con el foco.

### P-002 · Solicitud de huerto válida y duplicada

- **HU:** HU-037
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

- **HU:** HU-044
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
  1. Elegir «English» en el selector de idioma y abrir la portada.
  2. Abrir «Jugar» y usar dos herramientas.
  3. Elegir «Runa shimi (Kichwa)» y recargar.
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

- **HU:** HU-055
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
