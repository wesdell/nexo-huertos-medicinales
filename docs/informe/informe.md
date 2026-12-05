# Informe de calidad · Nexo v3.0.0 (versión final)

**Versión evaluada:** v3.0.0 · **Fecha de corte:** 05/12/2026 · **Entrega:** 21/12/2026 · **Materia:** Calidad de Software

## 1. Resumen

La v3.0.0 cierra el proyecto. Sobre el modelo acordado con el MSP (v2.0.0) agrega:

- **Inclusión por idioma:** la interfaz está en español, inglés y kichwa (runa shimi), la forma del quechua que se habla en Ecuador. El inglés cubre toda la interfaz; el kichwa cubre la navegación y las acciones principales, y lo que falta se muestra en español. Debe revisarlo una persona hablante antes de publicarlo.
- **Huerto interactivo:** cada paso del ciclo es una herramienta. Elegir la correcta anima la planta; elegir otra explica qué sigue. No hay azar, apuestas ni recompensas que empujen a jugar más, solo el orden de los saberes. En `/jugar` se practica sin cuenta.
- **CRUD completos** con reglas que protegen la historia validada por el MSP.
- **44 plantas medicinales y 8 saberes ancestrales** con fuentes verificadas: lineamientos del MSP (2017), Enciclopedia de las Plantas Útiles del Ecuador (2008), estudios etnobotánicos de Loja (Rios et al. 2017; Tinitana et al. 2016), monografías de la EMA y de la OMS, y El Telégrafo (2013) para el Raymikuna. Los textos médicos de las plantas se mantienen en español porque son contenido verificado.

| Medición | Resultado |
|---|---|
| Pruebas unitarias de reglas de dominio (Vitest) | 68/68 |
| Pruebas de API de punta a punta | 15/15 |
| Flujos de interfaz por rol, idiomas y juego en móvil y escritorio (Playwright + axe) | 10/10, 0 violaciones serias o críticas |
| TypeScript estricto y ESLint con `jsx-a11y` | Sin errores |
| Historias de usuario | 56 (HU-053 a HU-056 nuevas) |
| Casos de prueba | 25 (P-021 a P-025 nuevos), todos aprobados |

## 2. Defectos encontrados en esta iteración

| # | Defecto | Cómo se encontró | Corrección |
|---|---|---|---|
| 1 | `docker compose up --build` fallaba: `postgresql16-client` no existía en la nueva Alpine de `node:22-alpine` | Reconstrucción limpia | Imágenes fijadas en `node:22-alpine3.21` |
| 2 | El recorrido con capturas leía el correo antes de que llegara a Mailpit | Ejecución del recorrido | Espera de hasta 10 s al correo |
| 3 | Los nombres de tokens de color `cielo` y `oro-50` no existían en el sistema de diseño | Revisión visual del juego | Se usan `info-100`, `aviso-100` y `aviso-800` |
| 4 | En otros idiomas, las partes de un texto con nombre propio (por ejemplo «Actividades de Ruda») no se traducían | Recorrido de todas las pantallas en inglés | Patrones con marcas de número, texto y nombre |

## 3. Limitaciones conocidas

- Kichwa parcial y sin revisión de una persona hablante.
- Los contenidos que escriben las personas (foro, nombres, motivos) no se traducen.
- Lighthouse no se repitió en esta versión porque no pudo abrir Chrome en la máquina de prueba; la última medición (09/11/2026) está abajo.

---

# Informe de calidad · Nexo v2.0.0

> El informe completo de la entrega, con la plantilla de la materia, está en [Proyecto-Version1-Nexo.docx](Proyecto-Version1-Nexo.docx) y [.pdf](Proyecto-Version1-Nexo.pdf).

**Versión evaluada:** v2.0.0 · **Fecha de corte:** 09/11/2026 · **Materia:** Calidad de Software

## 1. Resumen

La v2.0.0 integra el modelo acordado con el MSP el 06/11/2026 ([detalle y trazabilidad](../reunion-msp-2026-11-06.md)) y completa el alcance del proyecto: parte pública, solicitud y aprobación de huertos, voluntarios sin cuenta, catálogo por altitud, 13 pasos secuenciales con evidencia, validación del MSP, puntos por hora, niveles, talentos, misiones, rankings, foro moderado, bodega, producción y administración.

| Medición | Resultado |
|---|---|
| Pruebas unitarias de reglas de dominio (Vitest) | 66/66 |
| Pruebas de API de punta a punta (incluye el correo real en Mailpit) | 13/13 |
| Flujos de interfaz por rol en móvil y escritorio (Playwright) | 8/8 |
| Accesibilidad con axe (WCAG 2.1 AA) en 23 pantallas × 2 vistas | 0 violaciones serias o críticas |
| TypeScript estricto y ESLint con `jsx-a11y` | Sin errores |
| Historias de usuario | 52 (HU-037 a HU-052 nuevas; las de v1 reemplazadas están marcadas) |
| Casos de prueba documentados con la plantilla | 20 (P-001 a P-020), todos aprobados |
| Lighthouse (13 pantallas × móvil y escritorio) | Accesibilidad y SEO 100; rendimiento 99–100; buenas prácticas 96–100 |
| Recorrido del flujo básico en la interfaz (`e2e/capturas-flujo.mjs`) | Sin errores, 35 capturas en `img/` |

## 2. Calidad según ISO/IEC 25010

| Característica | Evidencia en v2.0.0 |
|---|---|
| Adecuación funcional | Cada acuerdo de la reunión tiene su HU, su implementación y su prueba (tabla de trazabilidad). Las reglas viven en `@nexo/shared` y las usan igual la API y la interfaz. |
| Fiabilidad | Aprobar un huerto, acreditar puntos y cerrar un ciclo ocurren en transacciones: si el correo falla, no se aprueba nada. Los archivos subidos se borran si el registro falla. Respaldo con `pg_dump` desde el panel. |
| Seguridad | Guardia por rol en cada ruta, cuenta activa verificada en cada petición, clave temporal obligatoria de cambiar, contraseñas con bcrypt, archivos con nombre aleatorio y tipo y tamaño validados. |
| Privacidad (LOPDP) | Consentimiento al solicitar el huerto; lo público no muestra cédula, correo ni celular y redondea la ubicación a unos 1 km. |
| Usabilidad | El sistema muestra el paso siguiente con «cuándo» y «cómo»; errores por campo con resumen enfocado; advertencias del calendario confirmables; diálogos con foco en la opción segura. |
| Accesibilidad | axe sin violaciones serias en todas las pantallas y 100 en Lighthouse en las 26 mediciones; objetivos táctiles de 44 px; estados con texto e icono, nunca solo color. |
| Eficiencia de desempeño | Lighthouse 99–100 en rendimiento, en móvil con red lenta simulada y en escritorio. |
| Mantenibilidad | Un esquema Prisma, enums sincronizados y probados entre la base y `@nexo/shared`, un archivo por dominio en la API. |
| Portabilidad | `docker compose up --build` levanta base, API, interfaz y servidor de correo de prueba. |

## 3. Defectos encontrados en esta iteración

| # | Defecto | Cómo se encontró | Corrección |
|---|---|---|---|
| 1 | La cabecera pública se desbordaba a 1024 px de ancho | Revisión en el navegador | El menú completo aparece desde 1280 px; antes, botón «Menú» |
| 2 | El mapa quedaba por encima de la cabecera fija al desplazarse | Revisión en el navegador | Contexto de apilamiento propio para el mapa |
| 3 | Campo de archivo oculto sin nombre accesible en «Actividades» | axe en Playwright | `aria-label` y fuera del orden de tabulación (lo activa el botón) |
| 4 | Etiqueta de opción sin texto accesible detectable | ESLint `jsx-a11y` | Opción con `htmlFor` y texto directo |
| 5 | Carácter invisible (BOM) literal en el código del CSV | ESLint `no-irregular-whitespace` | Se escribe como `\uFEFF` |
| 6 | Dos pruebas en paralelo validaban la misma evidencia | Playwright | Pruebas en serie y mensaje de error visible si otra persona ya la revisó |
| 7 | En los datos demo solo los primeros voluntarios tenían horas | Revisión de la pantalla de voluntarios | El seed reparte las participaciones |
| 8 | Saltos de diseño al cargar datos en el celular (CLS hasta 0,87; rendimiento 92–95 en 5 pantallas) | Lighthouse | Espacio reservado en la portada, `main` con `min-h-dvh` para que el pie empiece fuera de la pantalla, reglas del foro antes de la lista en móvil |
| 9 | La prueba de API fallaba a veces: generaba cédulas con tercer dígito ≥ 6, que no son válidas | Ejecución repetida de las pruebas | El generador usa un tercer dígito de 0 a 5; tres ejecuciones seguidas en verde |

## Lighthouse en v2.0.0

Lighthouse 12.8 sobre la app compilada en Docker, 09/11/2026. Las pantallas con sesión se midieron con la cuenta de cada rol. Resultados por pantalla en [`lighthouse-2026-11-09.json`](lighthouse-2026-11-09.json).

| Pantalla | Rendimiento (móvil / escritorio) | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| 9 públicas (portada, mapa, ranking, estadísticas, plantas, saberes, foro, solicitar, login) | 99–100 / 100 | 100 / 100 | 96–100 / 100 | 100 / 100 |
| 4 con sesión (responsable inicio y registrar, evidencias del MSP, estado del administrador) | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |

El 96 en buenas prácticas es de «Mapa» y «Solicitar huerto» en móvil: los mosaicos de OpenStreetMap son de 256 px y se ven con poca resolución en pantallas de alta densidad.

## 4. Limitaciones conocidas

- Las fotos de evidencia de los datos demo son ilustraciones; en uso real son fotos y videos del huerto.
- La detección de imágenes generadas con IA la hace el técnico a mano.
- Solo están las parroquias cabecera de cada provincia y algunas de ejemplo.
- Los mosaicos del mapa vienen de OpenStreetMap y requieren Internet.

---

# Informe de calidad · Nexo v1.0.0 (MVP)

**Proyecto:** Nexo, huertos medicinales comunitarios guiados por la luna y los saberes ancestrales
**Versión evaluada:** v1.0.0 (MVP)
**Fecha de corte:** 06/11/2026
**Materia:** Calidad de Software

## 1. Resumen

La v1.0.0 cubre el recorrido mínimo de un voluntario:

1. Se registra con consentimiento de datos.
2. Crea su comunidad y registra el huerto y sus plantas.
3. Consulta la recomendación lunar del día.
4. Registra las cuatro actividades básicas: preparación de la tierra, siembra, riego y cosecha.
5. Ve avanzar su huerto virtual y sus puntos.

Resultado de las mediciones:

- **Pruebas automáticas:** 44 casos (29 unitarios, 13 de API y 2 de interfaz en móvil y escritorio), todos en verde en local y en GitHub Actions.
- **Accesibilidad:** cero violaciones serias o críticas con axe (WCAG 2.1 AA) y 100 en Lighthouse en las 7 pantallas, tanto en móvil como en escritorio.
- **Defectos:** se encontraron 11 grupos de defectos durante el desarrollo, la prueba manual y una auditoría externa; todos están corregidos.

El detalle de cada caso está en [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md).

## 2. Alcance

| Incluido en v1.0.0 | Historias |
| --- | --- |
| Registro, inicio y cierre de sesión | HU-001, HU-002 |
| Consentimiento de datos personales (LOPDP) | HU-036 |
| Crear comunidad (el creador es responsable) | HU-004 |
| Ubicar el huerto por provincia y parroquia | HU-010 |
| Registrar plantas medicinales | HU-014 |
| Huerto virtual con 7 etapas | HU-016 |
| Fase lunar y recomendación del día | HU-017 |
| Preparación de la tierra, siembra, riego y cosecha | HU-018, HU-021, HU-023, HU-025 |
| Puntos por actividad con bono por seguir la luna | HU-030 |

El resto de las historias (mapa, calendario, fotos, foro, insignias, misiones, ranking y otras) queda planificado para v2.0.0 y v3.0.0 en la [bitácora](../bitacora.md).

## 3. Modelo de calidad

Se tomó como referencia la norma ISO/IEC 25010. Para cada característica se fijó una meta medible y la forma de verificarla.

| Característica | Meta | Cómo se verifica | Resultado |
| --- | --- | --- | --- |
| Adecuación funcional | Cada criterio de aceptación de las HU de v1 tiene al menos un caso de prueba | Matriz de [casos de prueba](../casos-de-prueba/casos-de-prueba.md) | Cumple: 33 casos automáticos y 14 manuales |
| Corrección de las reglas | Las reglas lunares, de validación y de puntos viven en un solo lugar y tienen pruebas | Paquete `@nexo/shared`, que usan tanto la API como la interfaz; Vitest | Cumple: 29/29 |
| Usabilidad | Una actividad se registra en menos de un minuto; los errores dicen qué corregir; las advertencias no bloquean | Prueba manual y prueba de punta a punta | Cumple |
| Accesibilidad | WCAG 2.1 AA y Lighthouse ≥ 90 | axe en cada pantalla del flujo; Lighthouse en 7 pantallas × 2 formatos; recorrido con teclado | Cumple: 0 violaciones; Lighthouse 100 en las 14 mediciones |
| Compatibilidad (responsive) | Funciona desde 360 px hasta escritorio | Playwright en Pixel 7 (412 px) y 1440 px; revisión a 390, 800 y 1440 px | Cumple |
| Eficiencia de desempeño | Lighthouse ≥ 90 en rendimiento | Lighthouse | Cumple: 94–100 |
| Fiabilidad | El sistema arranca limpio y valida en el servidor | Healthchecks de Docker; validación con class-validator; pruebas de API | Cumple |
| Seguridad | Contraseñas cifradas; mensajes de error que no revelan cuentas; rutas protegidas | bcrypt, JWT, pruebas CP-04 y CP-05 | Cumple |
| Mantenibilidad | TypeScript estricto, formato uniforme, lint y CI en cada cambio | `pnpm typecheck`, `pnpm lint` (con `jsx-a11y`), Prettier, GitHub Actions | Cumple |
| Portabilidad | Cualquiera lo corre con un comando | `docker compose up --build`; [guía para ejecutarlo](../como-ejecutar.md) | Cumple; verificado en CI sobre una máquina nueva |

## 4. Resultados de las pruebas

| Nivel | Herramienta | Casos | Resultado |
| --- | --- | --- | --- |
| Unitarias de dominio | Vitest | 29 | 29 pasan |
| API de punta a punta | `node:test` contra Docker | 13 | 13 pasan |
| Interfaz de punta a punta + accesibilidad | Playwright + axe-core | 2 (móvil y escritorio) | 2 pasan, 0 violaciones serias o críticas |
| Manuales | Navegador, teclado, Lighthouse | 14 | 14 pasan (4 después de corregir defectos) |

### Lighthouse

Lighthouse 12.8 en Chromium, con la cuenta demo. Las pantallas que requieren sesión se midieron con la sesión abierta.

| Pantalla | Formato | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- | --- |
| Iniciar sesión | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Registro | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Privacidad | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Inicio | Móvil / escritorio | 94 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Mi huerto | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Registrar actividad | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |
| Huerto virtual | Móvil / escritorio | 100 / 100 | 100 / 100 | 100 / 100 | 92 / 92 |

El SEO de 92 se debía a la falta de `robots.txt`; se agregó después de la medición (defecto D-09). El 94 de Inicio en móvil se explica en la sección 7.

## 5. Defectos

| Origen | Encontrados | Corregidos |
| --- | --- | --- |
| Prueba de interfaz de punta a punta | 1 | 1 |
| Docker y CI | 1 | 1 |
| Revisión de diseño (2 rondas) | 10 hallazgos | 10 |
| Prueba manual (teclado y Lighthouse) | 5 | 5 |
| Capturas | 1 | 1 |
| Auditoría externa de inconsistencias (09/11) | 2 | 2 |

Los defectos con más impacto en la calidad percibida fueron estos:

- **D-05:** el diálogo de advertencias ponía el foco en la acción riesgosa, «Guardar de todas formas». Un usuario de teclado podía confirmar sin leer. Ahora el foco inicial está en «Corregir» y vuelve al formulario al cerrar.
- **D-01:** después de crear la comunidad, la app no llevaba al siguiente paso. La prueba de punta a punta lo detectó antes de que llegara a un usuario.

La lista completa está en [casos-de-prueba.md](../casos-de-prueba/casos-de-prueba.md#defectos-encontrados).

## 6. Decisiones de diseño que sostienen la calidad

- **Un solo color para lo que se toca.** El verde chakra (#1F7A4D) aparece solo en botones, en el destino activo y en las opciones elegidas. El usuario aprende de inmediato qué puede presionar. El contraste del texto blanco sobre ese verde es 5.4:1.
- **Errores y advertencias distintos.** Un error bloquea y se muestra junto al campo, además de en un resumen que recibe el foco. Una advertencia del calendario ancestral no bloquea: se explica, se puede corregir o se puede confirmar sin el bono.
- **Pensada para el uso en exteriores.** Usa fondo cálido, texto de 17 px, botones de al menos 48 px y la barra de navegación al alcance del pulgar.
- **La luna como se ve desde Ecuador.** El cuarto creciente se dibuja como un «bote» iluminado abajo.
- **Reglas de dominio compartidas.** La interfaz y la API usan las mismas funciones de `@nexo/shared`, así que una advertencia nunca aparece en una y no en la otra.
- **Documentación del sistema de diseño.** Está en `apps/frontend/DESIGN.md`. Las interfaces están en Figma ([Nexo — MVP v1](https://www.figma.com/design/5lN9PIqZZV9XJsqGy1yaiI)).

## 7. Limitaciones conocidas

| Limitación | Impacto | Plan |
| --- | --- | --- |
| Inicio en móvil obtiene 94 en rendimiento: la tarjeta del huerto virtual aparece después de cargar los datos | Bajo: un leve salto visual | v2: esqueleto de carga |
| No hubo pruebas con lectores de pantalla reales (NVDA, TalkBack) | Medio: axe y Lighthouse solo cubren reglas automáticas | v2: sesión de prueba con lector de pantalla |
| No hubo pruebas con usuarios de la comunidad | Medio: la usabilidad se evaluó por heurísticas | v2: prueba con 5 voluntarios |
| La división política solo incluye las cabeceras parroquiales (24 provincias) | Bajo en el MVP | v2: DPA completa del INEC |
| Las pantallas de escritorio en Figma están incompletas por el límite del plan gratuito | Solo afecta la presentación | Completarlas al renovarse el cupo |

## 8. Cómo reproducir las mediciones

```bash
cp .env.example .env
docker compose up --build -d --wait
pnpm install
pnpm --filter @nexo/shared test
pnpm --filter backend test:e2e
pnpm exec playwright install chromium
pnpm e2e
```

Lighthouse se ejecutó con su API de Node (`lighthouse@12.8.2`), conectada al Chromium de Playwright y con la sesión demo guardada en `localStorage`.
