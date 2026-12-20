# Bitácora del proyecto

Registro vivo de lo hecho y lo pendiente. Se actualiza en cada push. Se trabaja en ramas cortas con PR hacia `main`; al hacer merge se borra la rama.

## Versiones

| Versión | Fecha objetivo | Estado |
|---|---|---|
| **v1.0.0 — MVP** | 10/11/2026 | Publicada el 06/11/2026 ([release](https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v1.0.0)) |
| **v2.0.0** | 21/12/2026 | Publicada el 05/12/2026; la etiqueta se actualizó el 20/12/2026 con las correcciones ([release](https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v2.0.0)) |
| v3.0.0 | — | No habrá: todo el alcance quedó en v2.0.0 |

## v1.0.0 — MVP

Objetivo: flujo mínimo de punta a punta, ejecutable con `docker compose up --build`, con foco en calidad (usabilidad, accesibilidad WCAG AA, responsive, pruebas y CI).

### Alcance

| Funcionalidad | HU | Estado |
|---|---|---|
| Base del monorepo (pnpm, TypeScript, Docker Compose, CI) | — | Hecho |
| Reglas de dominio en `@nexo/shared` con pruebas | 016, 017, 018, 021, 023, 025, 030 | Hecho |
| Interfaces en Figma de las pantallas v1.0.0 | Parcial | [Nexo — MVP v1](https://www.figma.com/design/5lN9PIqZZV9XJsqGy1yaiI): variables, estilos, componentes y 6 pantallas móvil (390). Falta escritorio (1440): se agotó el cupo de llamadas MCP del plan Starter |
| Registro con consentimiento de protección de datos (LOPDP) | 001, 036 (nueva) | Hecho |
| Inicio y cierre de sesión | 002 | Hecho |
| Crear comunidad (el creador queda como responsable) | 004 | Hecho |
| Registrar huerto básico: nombre, provincia, parroquia y coordenadas (GPS del navegador o manual) | 010 (parcial) | Hecho |
| Registrar plantas (sin fotos) | 014 (parcial) | Hecho |
| Registrar actividad: preparación de tierra, siembra, riego y cosecha, con errores y advertencias | 018, 021, 023, 025 | Hecho |
| Puntos por actividad y bono por seguir la recomendación | 030 | Hecho |
| Huerto virtual (etapas 0 a 6 y porcentaje de progreso) | 016 | Hecho |
| Inicio con recomendación del día según la fase lunar | 017 (parcial) | Hecho |
| Consejos ancestrales (orientación al Este, cercas vivas) como texto de ayuda | — | Hecho |
| Pruebas: reglas de dominio, API, flujo e2e con revisión de accesibilidad (axe) | — | Hecho: 29 + 13 + 2; Lighthouse 100 en accesibilidad |
| Prueba manual, casos de prueba e informe de calidad | — | Hecho: `docs/casos-de-prueba/` |
| README, CHANGELOG y release v1.0.0 en GitHub | — | Hecho |

### Simplificaciones conscientes de v1.0.0
- Parroquias: solo cabeceras provinciales; el catálogo completo del INEC llega en v2.0.0.
- Siembra: no exige ritual previo (el ritual de siembra entra en v2.0.0).
- Sin fotos ni videos; sin mapa interactivo.

## v2.0.0 — Versión completa

Cambio de plan: había que presentar el proyecto terminado el 10/11/2026, así que el alcance que se había planeado para v2.0.0 y v3.0.0 se hizo en una sola versión, v2.0.0, integrando la reunión con el MSP del 06/11/2026 ([trazabilidad](reunion-msp-2026-11-06.md)).

| Funcionalidad | HU | Estado |
|---|---|---|
| Solicitud pública de huerto con mapa y GPS | 037 | Hecho |
| Aprobación del MSP con clave temporal por correo (Mailpit) y cambio obligatorio | 038, 039 | Hecho |
| Voluntarios sin cuenta, en varios huertos, inactivos; nivel por experiencia | 040, 041 | Hecho |
| Catálogo del MSP por altitud, carga CSV y propuestas de plantas | 042, 043 | Hecho |
| 13 pasos secuenciales con evidencia, horas y validaciones | 018 a 029, 044 | Hecho |
| Validación de evidencias, segunda oportunidad, puntos por hora | 045 | Hecho |
| Paso no cumplido y ciclo fallido con causa | 046 | Hecho |
| Niveles automáticos, talentos, misiones e insignias | 031 a 034, 047 | Hecho |
| Ranking por tipo normalizado y ranking de producción | 048 | Hecho |
| Parte pública: mapa, ficha, espejo digital, estadísticas, catálogo, saberes, calendario lunar | 049, 052 | Hecho |
| Registro centralizado, CSV, cambio de responsable, restablecer clave | 050 | Hecho |
| Foro moderado | 008, 009 | Hecho |
| Bodega, producción y datos operativos | 011 a 015 | Hecho |
| Administración: estado, respaldo, técnicos | 051 | Hecho |
| Pruebas: 66 unitarias, 13 de API, 8 e2e con axe | — | Hecho |
| HU y casos de prueba en Word con las plantillas | — | Hecho |

### Fuera de alcance

- Catálogo completo de parroquias del INEC.
- Detección automática de imágenes con IA (la hace el técnico).
- Notificaciones push.
- Pantallas de escritorio en Figma (sigue pendiente desde v1.0.0).

## Registro de avances

| Fecha | Qué se hizo |
|---|---|
| 05/11/2026 | Revisión del repositorio: al día con `origin/main` (6c5b552); solo documentación y `schema.prisma`, sin código. Se definió el alcance de v1.0.0, v2.0.0 y v3.0.0. Se inició la base del monorepo. |
| 05/11/2026 | `@nexo/shared`: fase lunar (1900–2100), recomendación del día, consejos ancestrales, validación de las 4 actividades de v1.0.0, puntos (HU-030) y huerto virtual (HU-016). 29 pruebas en verde, incluida la sincronía de enums con `schema.prisma`. |
| 05/11/2026 | Backend NestJS + Prisma (migración inicial con consentimiento LOPDP, seed de 24 provincias y cuenta demo), frontend React + Tailwind con las 8 pantallas de v1.0.0, Docker Compose funcionando (`docker compose up --build`). 13 pruebas de API de punta a punta en verde. |
| 05/11/2026 | Prueba e2e con Playwright (móvil y escritorio) + revisión de accesibilidad axe WCAG 2.1 AA sin violaciones serias. Encontró y corrigió un error: tras crear la comunidad se volvía a Inicio en vez de ir a Mi huerto. |
| 06/11/2026 | Sistema de diseño elegido: «App cálida de consumo» (fondo cálido, tarjetas blancas, verde solo para acciones, Nunito local, iconos Lucide, logo y favicon propios). Rediseño de las 8 pantallas; e2e + axe en verde; capturas en `docs/capturas/`. |
| 06/11/2026 | Revisión de diseño cerrada (2 rondas): la planta muestra su etapa anterior y brota a la nueva; la línea del bono tiene tamaño de texto normal. `apps/frontend/DESIGN.md` documenta el sistema. Figma: tokens como variables, componentes (Botón, Campo, Selector, NavItem, BarraInferior, MenúLateral, MosaicoActividad, Luna, etapas) y 6 pantallas móvil. |
| 06/11/2026 | Cierre del MVP. En la prueba manual con teclado y Lighthouse se corrigieron 5 defectos: foco del diálogo, concordancia de mensajes, enlace «Saltar al contenido», botón partido en tableta y `robots.txt`. También un solo trazo para los iconos y sombras cálidas en lo flotante. Se agregaron HU-036, los casos de prueba (33 automáticos y 14 manuales), el informe de calidad y el CHANGELOG. Release v1.0.0. Pendiente: pantallas de escritorio en Figma (cupo del plan Starter). |
| 09/11/2026 | Revisión de una auditoría externa de inconsistencias. Se corrigieron: `pnpm test` (el frontend tenía Vitest sin pruebas) y `pnpm lint` (faltaba `eslint.config.mjs`; ahora corre en CI con reglas de accesibilidad); se quitó un endpoint sin uso (`GET /huertos/:id/actividades`); la contraseña mínima vive en `@nexo/shared`. Documentos alineados con lo construido: `diseno.md` apunta a `DESIGN.md` como fuente única y su inventario indica la versión de cada pantalla; `arquitectura.md` muestra el estado de cada módulo en v1.0.0; `herramientas-y-tecnologias.md` sin estados «por confirmar»; `DESIGN.md` y `PRODUCT.md` traducidos al español; licencia MIT. Hallazgos descartados por no ser ciertos: `.env` no está en el repositorio (solo `.env.example`) y no existe `seed-plantas.js`. |
| 09/11/2026 | Integración de la reunión con el MSP (06/11/2026) y cierre del alcance completo en v2.0.0: nuevo modelo de datos y migración, reglas de dominio (pasos, puntos por hora, niveles, ranking, cédula), API por rol (público, responsable, MSP, administrador, foro), interfaz pública y paneles, Mailpit, respaldo con `pg_dump`. Pruebas: 66 unitarias, 13 de API y 8 e2e con axe en verde. Se corrigieron 7 defectos (ver el informe). Documentos: HU-037 a HU-052, casos P-001 a P-018, versiones en Word, informe, CHANGELOG y trazabilidad de la reunión. |
| 09/11/2026 | Verificación final para la demo: entorno limpio con `docker compose down -v` y `up --build`; tipos, lint, 66 unitarias, 13 de API (3 ejecuciones) y 8 e2e en verde. Lighthouse en 13 pantallas × 2 vistas: se corrigieron saltos de diseño en móvil (rendimiento de 92–95 a 99–100). Se corrigió una prueba de API intermitente (cédulas generadas inválidas). Recorrido completo del flujo básico con 35 capturas (`e2e/capturas-flujo.mjs`), diagramas v2.0.0 en `docs/arquitectura-y-diseno/diagramas/`, casos P-019 y P-020, e informe Word completo (`docs/informe/Proyecto-Version1-Nexo.docx` y `.pdf`). |
| 05/12/2026 | Versión v2.0.0 (se publicó primero como v3.0.0 y se renombró para seguir la secuencia v1.0.0 → v2.0.0) para la entrega del 21/12/2026. CRUD completos y probados; catálogo de 44 plantas y 8 saberes ancestrales con fuentes verificadas (MSP 2017, Enciclopedia de las Plantas Útiles del Ecuador, estudios de etnobotánica de Loja, monografías de la EMA y la OMS); huerto interactivo y juego de práctica de los 13 pasos; interfaz en español, inglés y kichwa. Se corrigió la imagen de Docker (Alpine 3.21 para `pg_dump`). Pruebas: tipos, lint, 68 unitarias, 15 de API y 10 e2e con axe en verde sobre un entorno limpio. Lighthouse con Edge en 10 pantallas × 2 vistas: accesibilidad y SEO 100, rendimiento 90–100; el diccionario de traducciones pasó a carga diferida. Se corrigió el desborde de la cabecera en escritorio, se quitó el informe anterior (`docs/informe/`) y se regeneraron las capturas. El kichwa cubre la navegación y las acciones principales y debe revisarlo una persona hablante. |
| 05/12/2026 | Se trajo el estudio del dominio de la PR #6 (`docs/dominio/dominio.md`) actualizado a la app actual; sus casos de prueba de v1.0.0 ya estaban reemplazados, así que la PR se cerró. |
| 17/12/2026 | Inicio de las correcciones de v2.0.0 para la entrega del 21/12/2026. Requisitos de calidad ISO/IEC 25010 y RNF-001 a RNF-017 en `docs/requisitos-de-calidad/`. Revisión de trazabilidad: matriz en `docs/trazabilidad.md`, arquitectura y herramientas actualizadas a v2.0.0, conteos del README corregidos. La aplicación pasa a llamarse **Hampi Yura**; Nexo es la empresa. |
| 17/12/2026 | Casos de prueba P-026 a P-052: las seis historias sin prueba (HU-011, 012, 013, 015, 034 y 050), las cinco sin caso documentado (HU-016, 017, 029, 031 y 032) y un caso por cada RNF. Cinco pruebas de API nuevas y dos scripts que verifican los RNF. Se corrigieron dos errores: la ficha pública de la planta quedaba en blanco y un paso registrado de noche se rechazaba como fecha futura. Resultado de los RNF: 13 de 23 criterios de API y 7 de 11 de interfaz. |
| 17/12/2026 | Historias HU-057 a HU-059 de la retroalimentación de v1.0.0 (términos y condiciones, reglas del foro al registrarse y huerto virtual con tipo, cerca y plantas) y sus casos P-053 a P-055. Auditoría de coherencia entre documentos, código y la release v2.0.0. |
| 17/12/2026 | Correcciones de la auditoría: mensajes de validación en español, kichwa de la navegación (por revisar con una persona hablante), patrón del traductor que alteraba datos, aviso de salud y plural en la ficha de la planta, `.env.example` completo. 69/69 unitarias, 21/21 de API y 10/10 e2e; RNF: 13 de 23 criterios de API y 8 de 11 de interfaz. |
| 17/12/2026 | Implementación de los RNF pendientes: sesión de 8 h, límite de intentos, `helmet`, CORS restringido, 403 sin revelar huertos, firma de archivos, estado de la base en `/api/salud`, reinicio automático, mensajes con ejemplo, paginación en la API, zonas táctiles de 44 px y sin desbordes en tableta. 69/69 unitarias, 26/26 de API y 10/10 e2e; RNF: 22 de 23 criterios de API y 10 de 11 de interfaz. Faltan la bitácora de decisiones (RNF-010) y el aviso de novedades (RNF-003). |
| 18/12/2026 | Bitácora de decisiones del MSP y del administrador (RNF-010), con filtros y protegida contra cambios por un disparador de la base, y aviso de novedades desde el último ingreso en el panel del responsable (RNF-003). 69/69 unitarias, 28/28 de API y 10/10 e2e; RNF: 24 de 24 criterios de API y 11 de 11 de interfaz. |
| 18/12/2026 | Implementación de HU-057 a HU-059: términos y condiciones con versión, reglas del foro aceptadas al registrarse y regla citada al retirar un aporte, y huerto virtual con el tipo de huerto y la cerca. Migración `20261219000000_terminos_y_reglas_foro`. Prettier en todo el código y en CI, comentarios de cabecera y README para desarrolladores. 73/73 unitarias, 32/32 de API y 12/12 e2e; RNF: 24 de 24 criterios de API y 11 de 11 de interfaz. |
| 19/12/2026 | Cédula y celular con el formato de Ecuador y campos alineados. Kichwa de toda la interfaz de los cuatro perfiles (1.026 textos nuevos, por revisar con una persona hablante), fechas con los meses kichwa y textos armados en el código que no se traducían en ningún idioma. Rueda «Idioma y tema» (Español, English, Kichwa; tema claro u oscuro), solo el ícono arriba a la derecha, con axe sin violaciones en oscuro en todas las pantallas; barra superior igual en los tres idiomas. 75/75 unitarias, 14/14 e2e; RNF de interfaz 14 de 14. |
| 19/12/2026 | Fotos reales de las plantas del catálogo (42 de 44, Wikimedia Commons con licencia libre, revisadas por especie, con autor y licencia en la ficha). Matico y Escancel quedan con el ícono. |
| 19/12/2026 | Fuentes solo como enlace «Fuente», nombres unificados («Términos y condiciones», «Política de privacidad»), sin notas de versión ni de proyecto académico, mes del calendario con mayúscula y pie de página centrado. 76/76 unitarias. |
| 19/12/2026 | Pie de página más delgado y cada página nueva empieza arriba (también desde el pie); las anclas siguen funcionando. 16/16 e2e. |
| 19/12/2026 | Foro sin el cuadro de reglas (están en Términos y condiciones), una sola casilla para términos y reglas, altitud calculada sola desde el punto (Open-Meteo, editable si falla) y sin ayudas de cédula, celular ni altitud. 16/16 e2e. |
| 19/12/2026 | Cabecera pública en orden Ingresar → Solicitar huerto → rueda, con ícono de usuario; menú del panel simétrico, sin barra inferior en celular; foro y estadísticas del técnico dentro del panel; bloque de cuenta con iniciales y «Cerrar sesión». |
| 19/12/2026 | Administrador: «Restaurar respaldo» (valida el archivo, una sola transacción, bitácora), conteo exacto de filas, sin versión ni avisos de Mailpit. Correo SMTP configurable con «Enviar correo de prueba», causa del fallo en los registros y correo en texto y HTML. |
| 19/12/2026 | Revisión de traducciones: unos 12 textos corregidos en kichwa (Mapa → Pampa rikuchik, fechas de los raymi, etc.), inglés completo y prueba que detecta textos sin traducir. Sin el texto de ejemplo del buscador de plantas; sin «Cambiar contraseña» voluntario (las HU solo piden el cambio de la temporal). |
| 19/12/2026 | Corregidos: los formularios con errores perdían el foco con cada tecla (el aviso «Revisa estos datos» lo tomaba) y un respaldo cortado a mitad de los datos de una tabla se podía restaurar a medias. Preparación para Railway: `railway.json` por servicio, `PORT` y dominios en el frontend, `SEED_DEMO`, `PG_VERSION`, guía `docs/desplegar-en-railway.md`. 81 unitarias, 34 de API, 18 de interfaz, RNF 24/24 y 14/14 sobre una base limpia. |
| 20/12/2026 | La etiqueta `v2.0.0` pasa del commit `ec366d9` (05/12/2026) a `efbebf7`, el `main` con las correcciones del 17 al 19/12/2026, para que la release coincida con lo desplegado en Railway. Nueva ejecución de todas las pruebas sobre ese commit: tipos, lint y formato; 81/81 unitarias, 34/34 de API, 18/18 de interfaz con axe; RNF 24/24 de API y 14/14 de interfaz. Video demostrativo e informe de la versión 2. |
