# Matriz de trazabilidad

Hampi Yura · release [v2.0.0](https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v2.0.0). Relaciona cada historia de usuario (HU) y cada requisito no funcional (RNF) con el código que lo implementa y los casos de prueba que lo verifican.

- Historias: [historias-de-usuario.md](historias-de-usuario/historias-de-usuario.md).
- Requisitos no funcionales: [requisitos-no-funcionales.md](requisitos-de-calidad/requisitos-no-funcionales.md).
- Casos de prueba: [casos-de-prueba.md](casos-de-prueba/casos-de-prueba.md).
- Rutas abreviadas: `be/` es `apps/backend/src/`, `fe/` es `apps/frontend/src/` y `sh/` es `packages/shared/src/`.

**Estado de la verificación:** ✔ tiene un caso documentado y ejecutado · ◐ tiene un caso, pero la última ejecución no cumple todos los criterios · ○ tiene un caso escrito, pero la historia aún no está implementada · ✘ no tiene prueba.

**Última revisión:** 18/12/2026. Todas las HU están implementadas, incluidas HU-057 a HU-059, y los 17 RNF tienen al menos un caso documentado.

## Versión de referencia

| | Primera publicación de v2.0.0 | Release [v2.0.0](https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v2.0.0) actual (con las correcciones) |
| --- | --- | --- |
| Publicación | 05/12/2026 por wesdell, commit `ec366d9` | Etiqueta `v2.0.0` actualizada el 20/12/2026 al commit `efbebf7`; cambios en la sección «2.0.0 · correcciones» del [CHANGELOG](../CHANGELOG.md) |
| Casos documentados | P-001 a P-025 | P-026 a P-035 (historias), P-036 a P-052 (RNF) y P-053 a P-055 (historias nuevas HU-057 a HU-059) |
| Pruebas unitarias (Vitest) | 68 | 81 (se suman `hoyEcuador`, la versión de los términos, la leyenda del huerto virtual, las reglas de cédula y celular, las fuentes con enlace y la revisión del diccionario de la interfaz) |
| Pruebas de API | 15 | 34 (correo de prueba, restauración del respaldo, aceptación de términos y reglas del foro, cuentas anteriores, huerto virtual con tipo y cerca, datos del huerto, bodega, puntos y misiones, registro centralizado, ficha de la planta, mensajes de validación, estado de la base, acceso entre huertos, firma de archivos, seguridad, paginación, aviso de novedades y bitácora de decisiones) |
| Flujos de interfaz (Playwright + axe) | 5 × 2 vistas | 9 × 2 vistas (formularios que no pierden el foco al escribir; el flujo público abre también la ficha de una planta; nuevos flujos de términos, reglas del foro y leyenda del huerto, de la rueda «Idioma y tema» con tema oscuro, y de los enlaces del pie que abren arriba) |
| Requisitos no funcionales | No existían | RNF-001 a RNF-017 |

Las columnas «Backend» y «Frontend» de las tablas señalan el código de la release v2.0.0. Los casos de P-026 en adelante verifican ese mismo código; las correcciones al código son las de P-034 (`be/publico.ts`), P-035 (`sh/fechas.ts`), las de la auditoría del 17/12/2026 (mensajes de validación, kichwa, traductor, aviso de salud y `.env.example`) y la implementación de los RNF del mismo día (`be/auth.ts`, `be/main.ts`, `be/app.module.ts`, `be/archivos.ts`, `be/paginacion.ts`, `be/errores.ts`, `sh/mensajes.ts` y ajustes de interfaz), y la del 18/12/2026: bitácora de decisiones (`be/bitacora.ts`, `sh/bitacora.ts`, `fe/pages/Bitacora.tsx`, migración `20261218000000_bitacora_y_novedades`) y aviso de novedades (`be/huertos.ts`, `fe/pages/Panel.tsx`), y después, el mismo día: términos y condiciones, reglas del foro y huerto virtual con tipo y cerca (HU-057 a HU-059, migración `20261219000000_terminos_y_reglas_foro`), formato con Prettier en todo el código y README para desarrolladores; y la del 19/12/2026: cédula y celular de Ecuador (`sh/validaciones.ts`, `fe/ui.tsx`) y kichwa de toda la interfaz (`fe/traducciones-kichwa.ts`, `fe/idioma.tsx`, `fe/datos.ts`).

## 1. Historias de usuario

### 1.1 Historias reemplazadas por el modelo acordado con el MSP

No se implementan tal como se escribieron en v1.0.0. Su alcance pasó a otra historia.

| HU | Reemplazada por |
| --- | --- |
| HU-001 Registrar cuenta de voluntario | HU-037, HU-038 |
| HU-003 Actualizar datos personales del voluntario | HU-050 |
| HU-004 Registrar comunidad de siembra | HU-037, HU-038 |
| HU-005 Actualizar información de la comunidad | HU-050 |
| HU-006 Agregar voluntarios como miembros | HU-040 |
| HU-007 Consultar la información de una comunidad | HU-049 |
| HU-014 Registrar las plantas medicinales del huerto | HU-042, HU-043 |
| HU-018 a HU-027 Registrar cada actividad | HU-044 (13 pasos secuenciales) |
| HU-030 Obtener puntos por actividades | HU-045 |
| HU-033 Certificar talentos y ascender de nivel | HU-041, HU-047 |
| HU-035 Consultar el ranking de comunidades | HU-048 |

### 1.2 Historias implementadas y nuevas de v2.0.0

| HU | Backend | Frontend | Casos de prueba | Estado |
| --- | --- | --- | --- | :-: |
| HU-002 Iniciar y cerrar sesión | `be/auth.ts` | `fe/pages/Acceso.tsx`, `fe/sesion.tsx` | P-005 | ✔ |
| HU-008 Participar en el foro | `be/foro.ts` | `fe/pages/Foro.tsx` | P-015, P-024 | ✔ |
| HU-009 Moderar el foro | `be/foro.ts` | `fe/pages/Msp.tsx` (`Moderacion`) | P-015 | ✔ |
| HU-010 Ubicación geográfica del huerto | `be/publico.ts`, `be/geografia.ts`, `sh/validaciones.ts` | `fe/pages/Solicitar.tsx`, `fe/Mapa.tsx`, `fe/altitud.ts` (altitud desde las coordenadas) | P-001, P-002 | ✔ |
| HU-011 Diseño del huerto | `be/huertos.ts` | `fe/pages/Solicitar.tsx`, `fe/pages/Gestion.tsx` (`DatosHuerto`) | P-026 | ✔ |
| HU-012 Tipo de cerca | `be/huertos.ts` | `fe/pages/Gestion.tsx` (`DatosHuerto`) | P-026 | ✔ |
| HU-013 Área, suelo, agua y abono | `be/huertos.ts` | `fe/pages/Gestion.tsx` (`DatosHuerto`) | P-026 | ✔ |
| HU-015 Espacio de bodega | `be/huertos.ts` | `fe/pages/Gestion.tsx` (`Bodega`) | P-027 | ✔ |
| HU-016 Huerto virtual | `be/gamificacion.ts`, `sh/huerto-virtual.ts` | `fe/pages/Gestion.tsx` (`Virtual`), `fe/pages/Publico.tsx` (`Espejo`) | P-030 | ✔ |
| HU-017 Fase lunar y actividades recomendadas | `sh/lunar.ts`, `sh/consejos.ts` | `fe/Luna.tsx`, `fe/pages/Saberes.tsx` | P-031 | ✔ |
| HU-028 Fotos y videos en las actividades | `be/archivos.ts`, `be/huertos.ts` | `fe/pages/Registrar.tsx` | P-008 | ✔ |
| HU-029 Calendario de actividades | `be/huertos.ts` | `fe/pages/Ciclos.tsx` | P-032 | ✔ |
| HU-031 Insignias por hitos | `be/gamificacion.ts`, `sh/gamificacion.ts` | `fe/pages/Gestion.tsx` (`Misiones`) | P-033 | ✔ |
| HU-032 Misiones o retos | `be/gamificacion.ts`, `sh/gamificacion.ts` | `fe/pages/Gestion.tsx` (`Misiones`) | P-033 | ✔ |
| HU-034 Consultar puntos, insignias, nivel y talentos | `be/huertos.ts` | `fe/pages/Gestion.tsx` (`Misiones`), `fe/pages/Equipo.tsx` | P-028, P-033 | ✔ |
| HU-036 Aceptar el tratamiento de datos personales | `be/publico.ts`, `be/dto.ts` | `fe/pages/Solicitar.tsx`, `fe/pages/Estaticas.tsx` | P-001 | ✔ |
| HU-037 Solicitar crear un huerto | `be/publico.ts` | `fe/pages/Solicitar.tsx` | P-001, P-002, P-020 | ✔ |
| HU-038 Aprobar o rechazar una solicitud | `be/msp.ts`, `be/correo.ts` | `fe/pages/Msp.tsx` (`Solicitudes`) | P-003, P-004, P-020 | ✔ |
| HU-039 Cambiar la contraseña temporal | `be/auth.ts` | `fe/pages/Acceso.tsx` | P-003, P-020 | ✔ |
| HU-040 Registrar voluntarios sin cuenta | `be/huertos.ts` | `fe/pages/Equipo.tsx` (`Voluntarios`) | P-006, P-020 | ✔ |
| HU-041 Nivel por experiencia | `be/huertos.ts`, `be/msp.ts` | `fe/pages/Equipo.tsx`, `fe/pages/Msp.tsx` (`Niveles`) | P-006, P-020 | ✔ |
| HU-042 Plantas del catálogo según la altitud | `be/huertos.ts` | `fe/pages/Equipo.tsx` (`PlantasHuerto`) | P-007, P-020 | ✔ |
| HU-043 Administrar el catálogo de plantas | `be/msp.ts` | `fe/pages/Msp.tsx` (`Catalogo`) | P-017, P-024, P-020 | ✔ |
| HU-044 Pasos del ciclo en orden con evidencia | `be/huertos.ts`, `sh/pasos.ts`, `sh/actividades.ts` | `fe/pages/Registrar.tsx`, `fe/pages/Ciclos.tsx` | P-008, P-013, P-035, P-020 | ✔ |
| HU-045 Validar evidencias y otorgar puntos | `be/msp.ts`, `be/gamificacion.ts` | `fe/pages/Msp.tsx` (`Evidencias`) | P-009, P-020 | ✔ |
| HU-046 Paso no cumplido o cosecha perdida | `be/huertos.ts` | `fe/pages/Ciclos.tsx` | P-010, P-020 | ✔ |
| HU-047 Subir de nivel automáticamente | `be/gamificacion.ts`, `sh/gamificacion.ts` | `fe/pages/Equipo.tsx` | P-012, P-020 | ✔ |
| HU-048 Rankings por tipo y de producción | `be/publico.ts`, `sh/gamificacion.ts` | `fe/pages/Publico.tsx` (`Ranking`) | P-011, P-020 | ✔ |
| HU-049 Información pública sin sesión | `be/publico.ts` | `fe/pages/Publico.tsx` | P-014, P-020 | ✔ |
| HU-050 Registro centralizado y cambio de responsable | `be/msp.ts` | `fe/pages/Msp.tsx` (`Registro`) | P-029 | ✔ |
| HU-051 Administrar el sistema | `be/admin.ts` | `fe/pages/Admin.tsx` | P-005, P-016, P-020 | ✔ |
| HU-052 Saberes ancestrales del huerto | `sh/pasos.ts`, `sh/consejos.ts` | `fe/pages/Saberes.tsx` | P-013 | ✔ |
| HU-053 Usar la aplicación en mi idioma | — | `fe/idioma.tsx`, `fe/traducciones.ts` | P-021 | ✔ |
| HU-054 Cuidar el huerto como un juego | — | `fe/Juego.tsx`, `fe/pages/Jugar.tsx` | P-022 | ✔ |
| HU-055 Corregir y borrar mis registros | `be/huertos.ts`, `be/foro.ts`, `be/msp.ts`, `be/admin.ts` | Varias pantallas (`BotonConfirmar` en `fe/ui.tsx`) | P-023, P-024 | ✔ |
| HU-056 Plantas y saberes con fuentes | `sh/fuentes.ts`, `be/prisma/seed-plantas.json` | `fe/pages/Publico.tsx`, `fe/pages/Saberes.tsx`, `fe/fuentes.tsx`, `fe/foto-planta.tsx`, `fe/fotos-plantas.ts` | P-025, P-034 | ✔ |
| HU-057 Términos y condiciones al registrarse | `be/publico.ts`, `be/auth.ts` (`POST /auth/aceptaciones`), `be/msp.ts`, `sh/terminos.ts` | `fe/pages/Terminos.tsx` (`/terminos`, `/panel/terminos`, casilla única con las reglas), `fe/pages/Solicitar.tsx`, `fe/pages/Acceso.tsx`, `fe/sesion.tsx` | P-053 | ✔ |
| HU-058 Reglas del foro al registrarse | `be/publico.ts`, `be/auth.ts`, `be/foro.ts` (`exigirReglas`, regla incumplida al retirar) | `fe/pages/Terminos.tsx` (`#reglas-foro`), `fe/pages/Solicitar.tsx`, `fe/pages/Foro.tsx`, `fe/pages/Msp.tsx` | P-054 | ✔ |
| HU-059 Huerto virtual con tipo, cerca y plantas | `be/gamificacion.ts` (`espejo` con tipo y cerca), `sh/huerto-virtual.ts` (`leyendaHuertoVirtual`) | `fe/HuertoEscena.tsx`, `fe/Juego.tsx`, `fe/pages/Gestion.tsx` (`Virtual`), `fe/pages/Publico.tsx` (`Espejo`) | P-055 | ✔ |

Las capturas de pantalla de P-018 (accesibilidad) y P-019 (Lighthouse) abarcan todas las historias con interfaz.

## 2. Requisitos no funcionales

Los RNF se escribieron después de la release v2.0.0. Cada RNF tiene un caso (P-036 a P-052) que verifica sus criterios con `node apps/backend/test/rnf.verificacion.mjs` (API) y `node e2e/rnf-interfaz.mjs` (interfaz), y otros casos que ya cubren una parte. La primera ejecución fue el 17/12/2026 sobre el código de v2.0.0; la tabla muestra el resultado de la última ejecución, del 18/12/2026 a las 22:08 (hora de Ecuador), con las correcciones posteriores: 24 de 24 criterios de API y 11 de 11 de interfaz. El 19/12/2026 la interfaz suma dos criterios de tema oscuro y uno de barra superior igual en los tres idiomas, y cumple 14 de 14. Un RNF se marca ✔ cuando su caso queda aprobado.

| RNF | Caso | Casos relacionados | Resultado de la última ejecución | Estado |
| --- | --- | --- | --- | :-: |
| RNF-001 Facilidad de operación | P-036 | P-020 | Accesos y títulos cumplen; falta el doble envío y la prueba con usuarios | ◐ |
| RNF-002 Mensajes de error completos | P-037 | P-001, P-008 | Los 15 mensajes de la solicitud (incluidas las casillas de términos y reglas) con regla y ejemplo, iguales en interfaz y API; falta revisar los criterios 2 a 5 en los demás formularios | ◐ |
| RNF-003 Retroalimentación de la gamificación | P-038 | P-009, P-012, P-028 | Progreso «N de M» en cada misión y aviso de puntos, evidencias, insignias y niveles desde el último ingreso | ✔ |
| RNF-004 Accesibilidad e inclusividad | P-039 | P-018, P-019, P-021 | axe, zoom 200 % y 44 px cumplen en todas las pantallas; faltan lector de pantalla y revisión del kichwa | ◐ |
| RNF-005 Ausencia de fallos | P-040 | P-034, P-035 | Sin trazas ni errores de consola; falta filtro global y límite de errores | ◐ |
| RNF-006 Disponibilidad y recuperación | P-041 | P-016 | `/api/salud` revisa la base y Docker reinicia los servicios; falta la restauración probada y el monitoreo | ◐ |
| RNF-007 Confidencialidad | P-042 | P-005, P-014 | Huerto ajeno o inexistente: 403 igual; falta HTTPS en el despliegue | ◐ |
| RNF-008 Integridad | P-043 | P-008, P-009, P-023 | Campos extra descartados y archivos revisados por su firma; falta verificar la transacción (criterio 5) | ◐ |
| RNF-009 Autenticidad y resistencia | P-044 | P-003, P-005 | Sesión de 8 h, bloqueo tras 5 intentos, `helmet` y CORS restringido | ✔ |
| RNF-010 Trazabilidad de las decisiones | P-045 | P-009 | Bitácora con usuario, fecha, registro, huerto y motivo; filtros por huerto, persona, acción y fecha; la base rechaza editarla o borrarla | ✔ |
| RNF-011 Modularidad y análisis | P-046 | — | Prettier sin observaciones y comprobado en CI (`pnpm format:check`); quedan archivos de más de 400 líneas | ◐ |
| RNF-012 Modificación y configuración | P-047 | — | `.env.example` completo y README para desarrolladores (instalación, estructura, pruebas, cómo contribuir); falta documentar los formatos CSV | ◐ |
| RNF-013 Capacidad de ser probado | P-048 | Esta matriz | Matriz completa y CI; falta medir la cobertura | ◐ |
| RNF-014 Adaptabilidad | P-049 | P-018 | Sin desbordes en 5 anchos; falta Firefox y WebKit | ◐ |
| RNF-015 Escalabilidad | P-050 | — | API paginada (foro, evidencias, solicitudes, registro); falta la interfaz por páginas y la prueba con datos masivos | ◐ |
| RNF-016 Tiempo de respuesta | P-051 | P-019 | p95 de 6 ms en local | ✔ |
| RNF-017 Advertencias de salud | P-052 | P-025, P-034 | Aviso de salud y contraindicaciones en la ficha y en «Saberes»; falta la marca de caducado | ◐ |

## 3. Pendientes de trazabilidad

Todas las HU y los RNF tienen casos, y P-053 a P-055 se ejecutaron el 18/12/2026. Lo que queda es cerrar lo que falta de los RNF marcados con ◐:

1. Fiabilidad (RNF-005, RNF-006): filtro global de errores en la API, límite de errores en React, prueba con el correo detenido y restauración probada del respaldo.
2. Interacción (RNF-001, RNF-002, RNF-004): doble envío en los formularios, prueba con tres usuarios, prueba con lector de pantalla y revisión del kichwa por una persona hablante.
3. Seguridad (RNF-007, RNF-008): HTTPS en el despliegue y transacción de la validación.
4. Mantenibilidad (RNF-011 a RNF-013): dividir los archivos de más de 400 líneas, documentar los formatos CSV y medir la cobertura de `@nexo/shared`.
5. Flexibilidad (RNF-014, RNF-015): Firefox y WebKit, listados por páginas en la interfaz y prueba con datos masivos.
6. Después del despliegue: Lighthouse sobre el enlace público (RNF-016) y monitoreo de disponibilidad (RNF-006).
7. RNF-017: marca de paquete caducado.
