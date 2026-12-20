# Requisitos de calidad · análisis y priorización ISO/IEC 25010:2023

Hampi Yura · Huertos medicinales comunitarios · v2.0.0 (entrega del 21/12/2026).

Este documento revisa las 9 características y las 40 subcaracterísticas del modelo de calidad del producto de la norma ISO/IEC 25010:2023, decide cuáles corresponden a Hampi Yura y con qué prioridad, y las convierte en requisitos verificables. La especificación de los requisitos que salen de este análisis está en un documento aparte, separado de las historias de usuario:

1. **Requisitos no funcionales:** RNF-001 a RNF-017, en [requisitos-no-funcionales.md](requisitos-no-funcionales.md).
2. **Criterios de calidad de las historias funcionales:** sección 5 de este documento, que indica qué condición de calidad debe cumplir cada historia funcional existente.

Cada requisito se verifica con casos de prueba (sección 6).

## 1. Criterios de priorización

| Prioridad | Cuándo se asigna |
| --- | --- |
| **Alta** | La exige la retroalimentación de v1.0.0 del MSP, o un fallo en ella afecta a la salud de las personas, a sus datos personales o a la evaluación del producto. |
| **Media** | Mejora clara para los usuarios del producto (comunidades rurales y urbanas, técnicos del MSP), con un costo moderado. |
| **Baja** | Aplica poco a una aplicación web educativa sin integraciones externas. Se cumple con lo que ya tiene la plataforma o queda fuera del alcance. |

Usuarios y contexto de uso que guían la priorización: personas de comunidades rurales y urbanas del Ecuador con distinto nivel de alfabetización digital y conexiones lentas, que usan sobre todo el celular; técnicos del MSP en escritorio; el equipo evaluador con cualquier navegador en computador, laptop, tableta o celular.

## 2. Resumen de la priorización

| # | Característica | Subcaracterísticas | Prioridad | Requisitos |
| --- | --- | :-: | :-: | --- |
| 1 | Adecuación funcional | 3 | **Alta** | Historias funcionales (matriz de la sección 4) |
| 2 | Eficiencia de desempeño | 3 | Media | RNF-016 |
| 3 | Compatibilidad | 2 | Baja | Criterios en RNF-014 |
| 4 | Capacidad de interacción | 8 | **Alta** | RNF-001 a RNF-004 |
| 5 | Fiabilidad | 4 | **Alta** | RNF-005, RNF-006 |
| 6 | Seguridad | 6 | **Alta** | RNF-007 a RNF-010 |
| 7 | Mantenibilidad | 5 | **Alta** | RNF-011 a RNF-013 |
| 8 | Flexibilidad | 4 | **Alta** | RNF-014, RNF-015 |
| 9 | Protección (*safety*) | 5 | Media | RNF-017 |
| | **Total** | **40** | | |

Las características 4 a 8 son obligatorias según la retroalimentación de v1.0.0. La protección (*safety*) no la pidió el MSP, pero se prioriza porque la app enseña dosis y usos de plantas medicinales: un dato mal mostrado puede dañar la salud de una persona.

## 3. Análisis de las 40 subcaracterísticas

Columnas: **Estado v2.0.0** resume lo que el código ya hace (verificado en el repositorio); **Requisito** dice lo que falta o lo que hay que demostrar con pruebas.

### 3.1 Adecuación funcional · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| Completitud funcional | Alta | Cubre casi toda la lista del MSP (sección 4). | Implementar lo que falta: aceptación de términos y condiciones, aceptación de las reglas del foro al registrarse y un huerto virtual que refleje el tipo de huerto, la cerca y las plantas. |
| Corrección funcional | Alta | Reglas de dominio (pasos, puntos por hora, niveles, ranking, cédula) probadas en `@nexo/shared`. | Cada regla de gamificación tiene casos de prueba con valores límite (RNF-013). |
| Pertinencia funcional | Alta | Los 13 pasos siguen los lineamientos del MSP (2017). | Cada saber y planta cita su fuente (ya probado en HU-056). |

### 3.2 Eficiencia de desempeño · Media

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| Comportamiento temporal | Media | Lighthouse 90–100 en rendimiento; traducciones con carga diferida. | RNF-016: tiempos de respuesta medidos en el producto desplegado. |
| Utilización de recursos | Media | Límite de 50 MB por archivo y número de evidencias. | RNF-016: imágenes comprimidas, tamaño de la carga inicial controlado. |
| Capacidad | Baja | No se ha medido. | Se cubre con la prueba de carga de RNF-015. |

### 3.3 Compatibilidad · Baja

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| Coexistencia | Baja | Aplicación web; no comparte recursos con otros productos. | Ninguno adicional. |
| Interoperabilidad | Baja | API REST documentada con Swagger; registro centralizado exportable y carga CSV del catálogo. | Mantener el formato CSV documentado (criterio en RNF-012). |

### 3.4 Capacidad de interacción · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| Capacidad de reconocer su adecuación | Media | La portada explica qué es Hampi Yura y para quién. | RNF-001: cada pantalla dice para qué sirve en una frase. |
| Capacidad de aprendizaje | Media | Juego de práctica en `/jugar`; «cuándo» y «cómo» de cada paso. | RNF-001: un usuario nuevo completa el registro de un paso sin ayuda externa. |
| **Operabilidad (facilidad de operación)** | **Alta** | Navegación por rol, menú inferior en móvil. | RNF-001: tareas frecuentes en tres pasos o menos, estados de carga visibles y sin doble envío. |
| **Protección contra errores de usuario** | **Alta** | Mismas validaciones en la interfaz y en la API; confirmación antes de borrar. | RNF-002: mensajes de error completos (qué pasó, por qué y cómo corregirlo) en todos los formularios; no se pierden los datos escritos. |
| **Involucramiento del usuario** | **Alta** | Puntos, insignias, misiones, niveles, ranking y huerto interactivo. | RNF-003: retroalimentación inmediata y visible de cada logro y del progreso hacia el siguiente. |
| **Inclusividad** | **Alta** | Español, inglés y kichwa; axe WCAG 2.1 AA; «reducir movimiento». | RNF-004: WCAG 2.1 AA en todas las pantallas, lenguaje sencillo y kichwa revisado por una persona hablante. |
| Asistencia al usuario | Media | Ayudas en los formularios. | RNF-001: ayuda contextual en los pasos y en las pantallas del MSP. |
| Autodescriptividad | Media | Etiquetas visibles y textos de ayuda. | RNF-001: cada campo tiene una etiqueta visible y un ejemplo del formato. |

### 3.5 Fiabilidad · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| **Ausencia de fallos** | **Alta** | 68 pruebas unitarias, 15 de API y 10 e2e en verde. | RNF-005: ningún error no controlado llega al usuario (filtro global en la API y límite de errores en React). |
| **Disponibilidad** | **Alta** | Endpoint `/api/salud` y *healthchecks* en Docker Compose. | RNF-006: reinicio automático de contenedores y monitoreo del enlace desplegado durante la evaluación. |
| Tolerancia a fallos | Media | El correo informa si el servidor de correo no responde. | RNF-005: si falla un servicio (correo, base de datos), la app muestra un mensaje claro y sigue funcionando en lo demás. |
| Capacidad de recuperación | Media | Respaldo con `pg_dump` desde el panel del administrador. | RNF-006: procedimiento de restauración documentado y probado. |

### 3.6 Seguridad · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| **Confidencialidad** | **Alta** | Contraseñas con bcrypt; roles verificados en el servidor; los voluntarios no tienen cuenta; consentimiento LOPDP. | RNF-007: la parte pública no expone datos personales; un responsable no ve datos de otro huerto; HTTPS en el despliegue. |
| **Integridad** | **Alta** | `ValidationPipe` con `whitelist`; los puntos solo se otorgan cuando el MSP valida; no se borra la historia validada. | RNF-008: los datos manipulados en la petición se rechazan; los archivos se validan por tipo real y tamaño. |
| No repudio | Media | Cada actividad guarda quién la registró y quién la revisó. | RNF-010: registro con fecha de cada decisión del MSP. |
| Responsabilidad (rendición de cuentas) | Media | Igual que arriba; historial de responsables. | RNF-010: bitácora consultable de validaciones, moderación y cambios de cuentas. |
| **Autenticidad** | **Alta** | JWT de 7 días; contraseña temporal que se cambia en el primer ingreso. | RNF-009: límite de intentos de ingreso, sesión más corta, cabeceras de seguridad y token alterado o vencido rechazado. |
| Resistencia | Media | No hay límite de peticiones ni cabeceras de seguridad. | RNF-009: *rate limiting* y `helmet` mitigan ataques de fuerza bruta y contenidos maliciosos. |

### 3.7 Mantenibilidad · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| **Modularidad** | **Alta** | Monorepo con `@nexo/shared`, backend y frontend. Hay archivos grandes: `Msp.tsx` (1.040 líneas), `huertos.ts` (751) y `Equipo.tsx` (641). | RNF-011: módulos por dominio con controlador y servicio separados; ningún archivo de más de 400 líneas. |
| Reusabilidad | Baja | Las reglas de dominio se comparten entre la API y la interfaz. | Ninguno adicional. |
| **Capacidad de ser analizado** | **Alta** | ESLint, Prettier y TypeScript estricto; algunos comentarios. | RNF-011: comentarios en las funciones públicas, nombres consistentes en español y README para desarrolladores. |
| **Capacidad de ser modificado** | **Alta** | Enumeraciones y reglas centralizadas en `@nexo/shared`. | RNF-012: cambiar los puntos, las misiones o los textos se hace en un solo lugar; la configuración se hace por variables de entorno. |
| **Capacidad de ser probado** | **Alta** | Vitest, pruebas de API, Playwright con axe y CI en cada PR. | RNF-013: cobertura medida, cada HU con al menos un caso de prueba y todas las ejecuciones registradas en la plantilla. |

### 3.8 Flexibilidad · Alta

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| **Adaptabilidad** | **Alta** | Diseño adaptable para móvil y escritorio; tres idiomas. | RNF-014: funciona desde 360 px hasta 1920 px en Chrome, Edge, Firefox y Safari, en computador, tableta y celular. |
| **Escalabilidad** | **Alta** | API sin estado (JWT); algunos listados tienen tope (`take: 50/100`), pero no tienen paginación. | RNF-015: paginación en los listados que crecen, índices en la base de datos y almacenamiento de archivos configurable. |
| Instalabilidad | Media | `docker compose up --build` y guía paso a paso. | RNF-012: README con instalación para desarrolladores y variables documentadas. |
| Reemplazabilidad | Baja | No aplica: no reemplaza a otro producto. | Ninguno. |

### 3.9 Protección (*safety*) · Media

| Subcaracterística | Prioridad | Estado v2.0.0 | Requisito |
| --- | :-: | --- | --- |
| Restricción operativa | Baja | No controla equipos físicos. | Ninguno. |
| Identificación de riesgos | Media | Fichas con contraindicaciones; caducidad máxima de 12 meses. | RNF-017: las contraindicaciones y la dosis aparecen en la ficha pública y en las etiquetas. |
| Protección ante fallos | Baja | No aplica. | Ninguno. |
| **Advertencia de peligros** | Media | No hay un aviso general de salud. | RNF-017: aviso «no reemplaza la consulta con un profesional de salud» en las fichas y en los saberes; los paquetes caducados se marcan. |
| Integración segura | Baja | Sin integraciones con otros sistemas de salud. | Ninguno. |

## 4. Matriz de la retroalimentación de v1.0.0

Funcionalidad que el MSP exige para v2.0.0 y dónde está.

| Exigencia del MSP | Estado | Historias |
| --- | --- | --- |
| Nombre del software | Cumple: «Hampi Yura» («planta medicinal» en kichwa), desarrollado por la empresa Nexo | — |
| Mapa del Ecuador con los huertos | Cumple | HU-049 |
| Huerto virtual con el tipo de huerto, el tipo de cerca y las plantas | **Parcial:** muestra la etapa de cada planta, pero no el tipo de huerto ni la cerca | HU-016, HU-054; nueva HU-059 |
| Rankings | Cumple | HU-048 |
| Saberes ancestrales y usos medicinales | Cumple | HU-052, HU-056 |
| Registro de actividades con evidencias según el calendario lunar | Cumple | HU-044, HU-052 |
| Gamificación (misiones, retos, horas, puntos) | Cumple | HU-045, HU-047 |
| Validación de la información por el MSP | Cumple | HU-038, HU-045, HU-050 |
| Foro con moderación | Cumple | HU-008, HU-009 |
| Catálogo general de plantas | Cumple | HU-042, HU-043 |
| Bodega (herramientas, implementos, semillas, abonos) | Cumple | HU-015 |
| Aceptación de términos y condiciones al registrarse | **Falta** | Nueva HU-057 |
| Aceptación del uso de datos personales | Cumple | HU-036 |
| Aceptación de las reglas del foro al registrarse | **Parcial:** se aceptan al publicar, no al registrarse | Nueva HU-058 |
| Fuentes de información | Cumple | HU-056 |

## 5. Criterios de calidad en las historias funcionales

Además de los requisitos no funcionales, estos criterios se suman a las historias funcionales existentes. Cada uno se verifica con un caso de prueba.

| HU funcional | Característica | Criterio de aceptación de calidad |
| --- | --- | --- |
| HU-002 Ingresar | Seguridad · autenticidad | **Dado** cinco intentos fallidos seguidos desde el mismo origen, **cuando** se intenta un sexto, **entonces** se bloquea por 15 minutos con un mensaje que dice cuándo reintentar. |
| HU-037 Solicitar huerto | Interacción · protección contra errores | **Dado** un formulario con errores, **cuando** se envía, **entonces** se marcan todos los campos con error, el foco va al primero y no se borra lo escrito. |
| HU-040 Voluntarios | Seguridad · confidencialidad | **Dado** un voluntario, **cuando** se consulta la ficha pública del huerto, **entonces** no aparecen su cédula, su fecha de nacimiento ni su contacto. |
| HU-044 Registrar paso | Fiabilidad · tolerancia a fallos | **Dado** que se pierde la conexión al subir evidencias, **cuando** falla el envío, **entonces** se informa y el formulario conserva los datos para reintentar. |
| HU-044 Registrar paso | Interacción · protección contra errores | **Dado** más de 24 horas para un voluntario en un día, **cuando** se registra, **entonces** el mensaje dice el límite, las horas ya registradas ese día y cómo corregirlo. |
| HU-045 Validar evidencia | Seguridad · integridad | **Dado** un responsable, **cuando** intenta enviar puntos o un estado «validado» en la petición, **entonces** la API los ignora y los puntos solo cambian por la validación del MSP. |
| HU-045, HU-047 Puntos y niveles | Interacción · involucramiento | **Dado** que el MSP valida una evidencia, **cuando** el responsable entra al panel, **entonces** ve los puntos ganados, las misiones que avanzaron y cuánto falta para el siguiente nivel. |
| HU-048 Ranking | Eficiencia · comportamiento temporal | **Dado** 500 huertos, **cuando** se abre el ranking, **entonces** carga en menos de 2 segundos. |
| HU-049 Mapa | Flexibilidad · adaptabilidad | **Dado** un celular de 360 px, **cuando** se abre el mapa, **entonces** se puede mover y ampliar con los dedos y la lista de huertos sigue accesible con el teclado. |
| HU-008 Foro | Seguridad · integridad | **Dado** un aporte con HTML o *scripts*, **cuando** se publica, **entonces** se muestra como texto y no se ejecuta. |
| HU-053 Idiomas | Interacción · inclusividad | **Dado** el kichwa, **cuando** se recorren las pantallas principales, **entonces** no quedan textos sin traducir en la navegación ni en las acciones. |
| HU-051 Respaldo | Fiabilidad · recuperación | **Dado** un respaldo, **cuando** se restaura en una base vacía, **entonces** los huertos, los puntos y las evidencias quedan iguales. |

## 6. Verificación

| Tipo de prueba | Herramienta | Requisitos que verifica |
| --- | --- | --- |
| Unitarias de reglas de dominio | Vitest (`@nexo/shared`) | Corrección funcional, gamificación, validaciones |
| API de punta a punta | `node:test` contra Docker Compose | Integridad, confidencialidad, autenticidad, mensajes de error |
| Interfaz de punta a punta | Playwright, móvil y escritorio | Operabilidad, protección contra errores, ausencia de fallos |
| Accesibilidad | axe-core (WCAG 2.1 AA) y revisión manual con teclado y lector de pantalla | Inclusividad |
| Rendimiento y buenas prácticas | Lighthouse | Comportamiento temporal, utilización de recursos |
| Seguridad | Pruebas de API (fuerza bruta, token alterado, acceso de otro rol) y revisión de cabeceras | Autenticidad, resistencia |
| Análisis estático | TypeScript, ESLint, Prettier | Capacidad de ser analizado |
| Manuales documentados | Plantilla de casos de prueba de la materia | Todo lo anterior, con fecha, responsable y resultado |

## Referencias

1. ISO/IEC 25010:2023. *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*. ISO, 2023.
2. Ministerio de Salud Pública del Ecuador. *Implementación de huertos medicinales en los establecimientos de salud del primer nivel de atención. Lineamientos*. 1.ª ed. Quito: MSP, 2017.
3. ISWD652 Calidad de Software. *Retroalimentación general versión 1 del proyecto «Huertos medicinales comunitarios»*. Período 2026B.
4. W3C. *Web Content Accessibility Guidelines (WCAG) 2.1*. 2018.
