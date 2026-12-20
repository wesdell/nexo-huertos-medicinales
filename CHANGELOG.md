# Changelog

Todos los cambios importantes de Hampi Yura se registran aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [2.0.0] · correcciones · 2026-12-20

Correcciones sobre la release v2.0.0 para la entrega del 21/12/2026. No abren una versión nueva: la etiqueta `v2.0.0` se actualizó el 20/12/2026 para incluirlas.

### Cambiado

- Solicitud de huerto: la altitud se calcula sola al marcar el punto, usar el GPS o escribir las coordenadas, con el servicio de elevación de Open-Meteo (solo se envían las coordenadas; `apps/frontend/src/altitud.ts`). Si no hay conexión, el campo queda para escribirla a mano y lo dice. La política de privacidad menciona este servicio.
- Se quitan las ayudas «10 dígitos…» bajo Cédula y Celular (los mensajes de error conservan el ejemplo) y «Sirve para sugerir plantas.» bajo la altitud.
- Las reglas del foro son una sección de los términos: la solicitud y el primer ingreso piden una sola casilla, «Acepto los términos y condiciones de Hampi Yura.», que acepta también las reglas del foro. La API sigue guardando las dos aceptaciones por separado (HU-057 y HU-058).
- El foro ya no muestra el cuadro «Reglas de participación» con «Ver la versión completa»: las reglas están en Términos y condiciones. La casilla que se pide al publicar a una cuenta anterior enlaza a esa sección.
- Fuentes: las tarjetas de saberes y la ficha de cada planta muestran solo el enlace «Fuente» (o «Fuente 1», «Fuente 2»), del mismo tamaño en todas, que abre la fuente en otra pestaña. La cita completa queda en el título del enlace y en su nombre accesible. Los lineamientos del MSP (2017) ahora tienen enlace al PDF oficial.
- Nombres unificados: «Términos y condiciones» y «Política de privacidad» en el pie, en el título de cada página, en las casillas y en los mensajes (antes «Términos de uso», «Privacidad» y «Política de tratamiento de datos»).
- Se quitan «Versión del …» de los términos y de la política, la nota «Proyecto académico de la materia Calidad de Software (EPN).» y el «(2017)» del subtítulo de Saberes.
- El mes del calendario lunar empieza con mayúscula («Diciembre de 2026»).
- El buscador del catálogo de plantas («Buscar por nombre») ya no muestra el texto de ejemplo «Ejemplo: manzanilla», en ningún idioma. Era el único buscador con texto de ejemplo.
- Cabecera pública: a la derecha van primero «Ingresar», luego «Solicitar huerto» y al final la rueda «Idioma y tema», igual en los tres idiomas. En celular quedan «Menú» y la rueda, y dentro del menú «Ingresar» va antes de «Solicitar huerto».
- El botón «Ingresar» lleva un ícono de usuario a la izquierda del texto (decorativo: el nombre accesible sigue siendo «Ingresar»), en la barra, en el menú de celular y en «Ingresa para responder» del foro. «Mi panel» usa el mismo ícono.
- Menú del panel simétrico: «Registrar» ya no es un botón verde con más espacio debajo; tiene el mismo estilo que los demás enlaces del menú lateral y del menú de celular.
- El foro se abre dentro del panel (`/panel/foro` y `/panel/foro/:id`) y conserva el menú lateral; antes «Foro» llevaba a la parte pública. Desde «Moderación del foro», «Ver en el foro» también abre dentro del panel.
- Bloque de la cuenta del panel: separado del menú por una línea, con las iniciales en un círculo, el nombre y el rol, y «Cerrar sesión» con ícono y el mismo estilo que los enlaces del menú (antes un recuadro con texto verde).
- Panel en el celular: una sola navegación. Se quita la barra inferior (Inicio, Actividades, Registrar, Voluntarios) y queda el botón «Menú» de arriba, que muestra todos los destinos y «Cerrar sesión». «Menú» va antes de la rueda, como en la cabecera pública, y la página ya no reserva espacio abajo para la barra.
- Actividades: «Empezar un ciclo con la planta» queda simétrico. El selector y el botón «Empezar ciclo» van en la misma fila y con el mismo alto, y la ayuda y el error van debajo del selector sin mover el botón. En celular el botón va al final, a todo el ancho. `Selector` acepta un botón al lado (`accion`).
- Panel del técnico del MSP: «Estadísticas» se abre dentro del panel (`/panel/estadisticas`) y conserva el menú lateral, como el foro; ahí no aparece la invitación «Solicita el primero». Ningún destino del menú del panel saca a la parte pública (lo revisa la prueba e2e del técnico).
- «Moderación del foro» ya no muestra la frase «Aportes reportados por la comunidad. Revisa las reglas de participación.» bajo el título.
- Estado del sistema (administrador): se quita «Versión 2.0.0 · en línea desde…», el aviso de Mailpit y «(SQL de PostgreSQL)» del texto del respaldo. Las filas de cada tabla se cuentan exactas (antes eran estimaciones de PostgreSQL que podían marcar 0).
- Correo configurable para el despliegue: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` y `SMTP_FROM` en `.env` (Docker Compose las pasa a la API). Sin ellas, los correos siguen yendo a Mailpit en desarrollo.
- Revisión de las traducciones: en kichwa, «Mapa» pasa a «Pampa rikuchik» (como «Mapa de huertos» en el resto del diccionario), «Pala» a «Lampa», «Foto:» a «Siqi:», «Parroquia» a «Llakta» y las fechas de los cuatro raymi usan los meses kichwa; el aviso «La nueva contraseña debe tener al menos 8 caracteres.» ya se traduce. Los enlaces de la barra pública son un poco más compactos (mismo diseño en los tres idiomas) para que el kichwa quepa sin partirse. Una prueba unitaria nueva falla si una traducción al inglés o al kichwa queda igual al español sin estar en la lista de excepciones (nombres propios, siglas y términos por revisar).
- Pie de página centrado y simétrico: los tres enlaces en una fila y la descripción debajo, igual en los tres idiomas, en claro y oscuro y en celular.
- La aplicación se llama **Hampi Yura** («planta medicinal» en kichwa). **Nexo** queda como el nombre de la empresa que la desarrolla. Cambian la cabecera, el pie, el título de la página, el logo, los correos, el título de la API en Swagger y la documentación. Los identificadores internos (`@nexo/shared`, servicios `nexo-*` de Docker, cuentas `@nexo.test`) se mantienen.
- Los iconos del menú público aparecen desde 1600 px, porque el nombre nuevo es más largo y la cabecera se desbordaba 4 px a 1536 px.
- `docs/arquitectura-y-diseno/arquitectura.md` describe la arquitectura construida en v2.0.0 (antes describía v1.0.0).
- `docs/herramientas-y-tecnologias/herramientas-y-tecnologias.md` actualiza los estados, las versiones y los servicios.

### Agregado

- Preparación para desplegar en Railway: guía `docs/desplegar-en-railway.md`, `apps/backend/railway.json` y `apps/frontend/railway.json` (Dockerfile y verificación de salud), el frontend usa el puerto `PORT` y acepta el dominio público en `vite preview`, `HOST` para escuchar por IPv6, `TRUST_PROXY` acepta un número de saltos, `SEED_DEMO=false` crea solo el administrador y el técnico, y `PG_VERSION` elige la versión de `pg_dump`/`psql` de la imagen. `.env.example` documenta también `DATABASE_URL` y `API_PROXY`.
- Estado del sistema (administrador): «Enviar correo de prueba» comprueba el servidor de correo y dice a qué servidor fue el correo o por qué falló (usuario o contraseña rechazados, sin conexión, remitente no permitido). Si va a Mailpit, avisa que no sale a Internet.
- Los correos se envían en texto plano y HTML (la contraseña temporal resaltada y el enlace se puede tocar). README y `.env.example` explican cómo enviar a cualquier dominio con un proveedor transaccional (Brevo o Resend) y SPF/DKIM, y los límites de Gmail.
- La contraseña del correo también se lee de `SMTP_PASSWORD` si falta `SMTP_PASS` (con un aviso en los registros), y se avisa si hay `SMTP_USER` sin contraseña.
- La API escribe en sus registros qué servidor de correo usa al iniciar y el resultado de cada envío con su causa. Si falta `SMTP_FROM`, el remitente es `SMTP_USER` (muchos proveedores, como Gmail, solo permiten ese).
- «Restaurar respaldo» en Estado del sistema (RNF-006): el administrador sube el .sql de «Descargar respaldo», confirma en un diálogo que avisa que se reemplazan todos los datos y marca que ya descargó un respaldo de los actuales. La API (`POST /api/admin/restaurar`, solo ADMIN) revisa que sea un volcado de Hampi Yura sin órdenes peligrosas de psql ni `PROGRAM`, lo aplica con psql en una sola transacción, aplica las migraciones pendientes y lo registra en la bitácora («Restauró un respaldo de la base de datos»). Una prueba de API nueva.
- Foto real de cada planta en el catálogo y en la ficha (42 de 44): fotos con licencia libre de Wikimedia Commons, revisadas por especie y guardadas en el proyecto (`apps/frontend/public/plantas/`, WebP de 800 px) para no depender de internet. La ficha muestra el autor, la licencia y el enlace al original; todas tienen texto alternativo. Matico y Escancel siguen con el ícono porque no hay foto libre en la que la especie sea segura. Si el MSP sube una foto propia, se usa esa. Créditos en `docs/creditos-de-imagenes.md`.
- Rueda «Idioma y tema»: un ícono arriba a la derecha en la cabecera pública, en la pantalla de ingreso, en la cabecera del panel en celular y junto al logo del menú lateral en escritorio (nombre accesible «Idioma y tema»). Abre un panel para elegir el idioma (Español, English o Kichwa) y el tema claro u oscuro. Ambas elecciones se guardan en el navegador; sin elección, el tema sigue al sistema operativo. Reemplaza al selector de idioma, que decía «Runa shimi (Kichwa)».
- Tema oscuro en todas las pantallas de los cuatro perfiles: los mismos colores de la marca con valores para fondo oscuro (`styles.css`), contraste WCAG AA revisado con axe en todas las pantallas (RNF-004).
- Prueba e2e de la rueda (idiomas, tema guardado y axe en oscuro) y dos criterios nuevos en `e2e/rnf-interfaz.mjs`.
- Requisitos de calidad ISO/IEC 25010 (`docs/requisitos-de-calidad/requisitos-de-calidad.md`) y requisitos no funcionales RNF-001 a RNF-017 (`requisitos-no-funcionales.md`).
- Matriz de trazabilidad (`docs/trazabilidad.md`).
- Casos de prueba P-026 a P-052: historias que no tenían caso (HU-011 a HU-013, HU-015, HU-016, HU-017, HU-029, HU-031, HU-032, HU-034 y HU-050) y un caso por cada requisito no funcional.
- Cinco pruebas de API (datos del huerto, bodega, puntos y misiones, registro centralizado y ficha pública de la planta) y una prueba unitaria de `hoyEcuador`.
- Scripts de verificación de los RNF: `apps/backend/test/rnf.verificacion.mjs` (API) y `e2e/rnf-interfaz.mjs` (interfaz en cinco anchos, zoom 200 % y axe en todas las pantallas).
- `docs/generar-docx.py` llena las dos ejecuciones de la plantilla y acepta casos de requisitos no funcionales.
- Historias HU-057 a HU-059 (retroalimentación de v1.0.0) y sus casos P-053 a P-055.
- Términos y condiciones (HU-057): página pública `/terminos`, versión guardada al aceptar, casillas obligatorias en la solicitud de huerto y en el primer ingreso, y aceptación en `/panel/terminos` para las cuentas anteriores a la versión vigente (`POST /api/auth/aceptaciones`). El panel no abre sin aceptar la versión vigente.
- Reglas del foro al registrarse (HU-058): se aceptan una vez en la solicitud o en el primer ingreso; quien no las aceptó las acepta al publicar su primer aporte. Al retirar un aporte, el moderador elige la regla incumplida y el aviso la cita.
- Huerto virtual con tipo, cerca y plantas (HU-059): el huerto virtual y la ficha pública dibujan el fondo según el tipo de huerto y la cerca registrada, con una leyenda en texto para lectores de pantalla.
- Migración `20261219000000_terminos_y_reglas_foro` (columnas de aceptación en `usuarios` y `solicitudes_huerto`, y regla incumplida en `aportes`). En los datos demo, `ambato@nexo.test` representa una cuenta anterior que aún no aceptó los términos.
- README «Para desarrolladores» (requisitos, instalación, estructura del código, pruebas y cómo contribuir), scripts `pnpm format` y `pnpm format:check` y paso de formato en CI.
- Cuatro pruebas unitarias, cuatro de API y un flujo de interfaz para HU-057 a HU-059.
- Bitácora de decisiones (RNF-010): cada aprobación, rechazo, cambio del catálogo, de un huerto o de una cuenta, restablecimiento de contraseña y moderación del foro guarda quién la hizo, cuándo, el registro, el huerto y el motivo. El técnico del MSP y el administrador la consultan en «Bitácora» (`/panel/bitacora`, `GET /api/msp/auditoria`) con filtros por huerto, persona, acción y fecha. Un disparador de PostgreSQL impide editarla, borrarla o vaciarla. Migración `20261218000000_bitacora_y_novedades`; los datos demo incluyen las revisiones históricas.
- Aviso «Novedades desde tu último ingreso» en el panel del responsable (RNF-003): puntos ganados, evidencias revisadas con el motivo del rechazo, insignias nuevas y voluntarios que sumaron puntos, hasta que pulsa «Entendido» (`GET` y `POST /api/huertos/:id/novedades`).
- Pruebas de API P-038 (novedades) y P-045 (bitácora), y pasos e2e que abren la bitácora y ven el aviso de novedades.

### Corregido

- «Restaurar respaldo»: un archivo cortado a mitad de los datos de una tabla se restauraba a medias (psql termina el COPY al llegar al final sin error y la transacción se confirmaba), por ejemplo con la tabla de usuarios vacía. Ahora se exige la marca final de pg_dump y se rechaza sin tocar la base. La prueba de API corta el respaldo en cuatro puntos.
- Formularios: después de un error, cada tecla quitaba el foco del campo y la página subía al aviso «Revisa estos datos», así que había que escribir y borrar carácter por carácter. El aviso ahora recibe el foco solo al enviar el formulario (`ResumenErrores` en `ui.tsx`). Prueba e2e nueva que escribe y borra seguido.
- Al abrir una página desde el pie o desde cualquier enlace, la página nueva empieza arriba (antes se abría a la altura de la página anterior). Un enlace con ancla, como `/terminos#reglas-foro`, baja hasta su sección y el botón «Atrás» no mueve la vista (`apps/frontend/src/desplazamiento.tsx`, prueba e2e nueva).
- El enlace del ranking decía «Cómo se calcula»; ahora dice «Cómo funcionan los puntos», igual que el pie, y lleva a la misma página `/puntos`.
- El pie de página es más delgado (unos 97 px en escritorio, antes unos 140 px), con los enlaces de 44 px de alto.
- El texto del pie dice solo «© 2026 Hampi Yura · Nexo», igual en los tres idiomas (antes «Hampi Yura · Huertos medicinales comunitarios con el Ministerio de Salud Pública del Ecuador. Un producto de Nexo.»).
- El README indicaba conteos de pruebas y de historias de la entrega anterior.
- Los mensajes de validación de la API salen siempre en español y uno por campo: antes, un campo vacío podía recibir «nombreResponsable must be shorter than or equal to 120 characters». La regla elegida es la más útil (obligatorio, luego tipo de dato, luego la regla propia) en `apps/backend/src/errores.ts` (RNF-002).
- El kichwa traduce la navegación de los tres roles y las acciones principales. Las 50 traducciones nuevas están marcadas «qu: por revisar» en `traducciones.ts` hasta que las revise una persona hablante.
- El traductor ya no cambia datos de la base: el patrón general «{t} de {n}» convertía «Huerto de las Abuelas de Paute» en «Garden – las Abuelas de Paute».
- La ficha de la planta dice «En 1 huerto» en singular, y la ficha y «Saberes» muestran arriba el aviso «Esta información es educativa y no reemplaza la consulta con un profesional de salud…», traducido (RNF-017).
- `.env.example` documenta `CORS_ORIGIN`, `PORT`, `SMTP_FROM`, `SMTP_HOST`, `SMTP_PORT` y `UPLOADS_DIR` (RNF-012), y la configuración de diseño de `.impeccable` usa el nombre Hampi Yura.
- Seguridad (RNF-009): la sesión dura 8 horas (antes 7 días); tras 5 intentos fallidos con el mismo correo, o 20 desde el mismo origen, el ingreso se bloquea 15 minutos con un aviso; la API envía las cabeceras de `helmet`, ya no expone `X-Powered-By` y CORS solo acepta `CORS_ORIGIN` o `APP_URL`.
- Un huerto inexistente responde 403, igual que uno ajeno, para no revelar si existe (RNF-007).
- Las fotos y videos se revisan por su firma (primeros bytes): un archivo de texto con nombre «.png» se rechaza (RNF-008).
- `/api/salud` revisa la base de datos y responde 503 si no contesta; los servicios de Docker Compose se reinician solos (RNF-006).
- Los mensajes de la solicitud de huerto dicen la regla y un ejemplo, y son los mismos en la interfaz y en la API (`MENSAJES_SOLICITUD` en `@nexo/shared`) (RNF-002).
- El foro, las evidencias, las solicitudes y el registro centralizado aceptan `?pagina=N&porPagina=M` (RNF-015).
- La cédula y el celular siguen el formato de Ecuador en la solicitud, en los voluntarios y en el cambio de responsable, en la interfaz y en la API: cada mensaje dice qué regla falla (longitud, provincia, tercer dígito, dígito verificador o teléfono fijo), el campo solo admite dígitos, se revisa al salir de él y el celular acepta «+593» y se guarda como 09xxxxxxxx. El cambio de responsable del MSP antes solo contaba 10 dígitos.
- Los campos de una misma fila quedan alineados: la ayuda va debajo del campo en lugar de empujarlo hacia abajo. El borde al pasar el mouse es verde suave, para que no parezca otro estilo de campo.
- Todo el código queda formateado con Prettier (antes 29 archivos sin formato) y con comentarios de cabecera en los módulos (RNF-011).
- Días del calendario lunar, logo de la cabecera, casillas y botones del mapa con zona táctil de 44 px; sin desbordes a 768 px en «Misiones y puntos» ni en el catálogo del MSP (RNF-004, RNF-014).
- La matriz de trazabilidad y los casos P-001, P-002, P-008, P-024 y P-033 ahora citan las mismas historias en ambos lados.
- La longitud mínima de la contraseña citaba HU-001, que fue reemplazada; ahora cita HU-039.
- La ficha pública de una planta (`/plantas/:id`) quedaba en blanco: la API no enviaba sus fuentes (HU-056).
- Registrar un paso de noche se rechazaba con «La fecha no puede ser futura» cuando el navegador no estaba en la hora de Ecuador. La fecha de hoy se calcula ahora con `hoyEcuador()` de `@nexo/shared` en la API, el formulario y el calendario lunar (HU-044).
- En kichwa la interfaz quedaba mezclada con español: solo la navegación tenía kichwa (102 de 1.129 textos). Ahora están en kichwa los textos de todas las pantallas de los cuatro perfiles (público, responsable, técnico del MSP y administrador) en `apps/frontend/src/traducciones-kichwa.ts`, marcados «por revisar» hasta que los revise una persona hablante (RNF-004). Los datos que vienen de la base (nombres y usos de las plantas, saberes, aportes del foro, nombres de huertos, personas y lugares) siguen en español, igual que en inglés.
- Las fechas en kichwa usan los meses kichwa («19 kapak killa 2026»); antes el navegador las escribía en español. El calendario de «Saberes» usa también los días de la semana en kichwa.
- Textos armados en el código que no se traducían en ningún idioma: subtítulo de la ficha del huerto, aviso de novedades, voluntarios que sumaron puntos, detalles de la bitácora, «Ranking en piso», «Segundo intento (50 %)», «Clave temporal» y el texto alternativo de las fotos de evidencia («Preparación de la tierra de Cedrón» se traducía a medias).
- El traductor prueba primero el patrón más específico y el corte más largo, y traduce las palabras que el código pasa a minúsculas («luna creciente», «aprendiz»).
- La barra superior pública es igual en español, inglés y kichwa, en escritorio y en celular: los mismos enlaces, botones y tamaños. Para que el kichwa quepa en una fila a 1280 px, los nombres del menú son más cortos («Mapa», «Yupay», «Yachay», «Rimay», «Akllana»; por revisar). Por debajo de 400 px el botón «Menú» muestra solo su icono en los tres idiomas.

## [2.0.0] · 2026-12-05

Versión para la entrega del 21/12/2026. Reúne el modelo acordado con el MSP (desarrollado hasta el 09/11/2026, sin publicar entonces) y lo agregado después.

### Agregado

- Interfaz en **español, inglés y kichwa** con selector de idioma; la elección se recuerda en el navegador y las fechas y los números siguen el idioma (HU-053).
- **Huerto interactivo**: cada uno de los 13 pasos es una herramienta; la planta reacciona al paso correcto y, si no toca, se explica cuál sigue y se resalta tras dos intentos. Funciona con toque, ratón y teclado y respeta «reducir movimiento» (HU-054).
- **Juego de práctica** público en `/jugar` con tres plantas, barra de avance y pistas de saber ancestral y fase lunar (HU-054).
- CRUD completos: editar voluntarios, quitar plantas del huerto, retirar propuestas, borrar ciclos sin pasos, anular el último paso mientras el MSP no lo revise, borrar plantas del catálogo que ningún huerto usa, editar y borrar aportes propios del foro y editar el nombre de las cuentas (HU-055).
- Catálogo ampliado de 28 a **44 plantas medicinales** del Ecuador, cada una con sus fuentes; 8 saberes ancestrales nuevos (Raymikuna, horchata lojana, cualidad cálida y fresca, formas andinas de sembrar…) con fuentes verificadas (HU-056).
- Migración `20261205000000_fuentes_plantas` (columna `fuentes`).

### Calidad

- 68 pruebas unitarias (todas las plantas y saberes citan fuentes conocidas), 15 de API (2 nuevas para los CRUD) y 5 flujos de interfaz × 2 vistas con axe, todas en verde.
- Lighthouse (Edge) en 10 pantallas públicas, móvil y escritorio: accesibilidad y SEO 100, rendimiento 90–100, buenas prácticas 96–100.
- El diccionario de traducciones se descarga solo al elegir inglés o kichwa: en español no pesa en la carga inicial.

### Corregido

- Las imágenes de Docker fijan Alpine 3.21: con la etiqueta flotante de Node 22 dejó de instalarse `pg_dump` (`postgresql16-client`).
- El recorrido con capturas espera el correo en Mailpit en lugar de leerlo al instante.
- La cabecera pública se desbordaba en escritorio al sumar «Jugar» y el selector de idioma: el selector es compacto (icono y código del idioma) y los iconos del menú aparecen desde 1536 px.

### Quitado

- El informe de la entrega anterior (`docs/informe/`, Word, PDF e imágenes). Las capturas de `docs/capturas/` se regeneraron con esta versión.

### Modelo acordado con el MSP (09/11/2026)

Versión completa con el modelo acordado con el MSP en la reunión del 06/11/2026.

#### Cambiado (incompatible con v1.0.0)

- Ya no hay auto-registro ni comunidades libres: el público **solicita un huerto** y el **técnico del MSP** lo aprueba; la cuenta del responsable y su contraseña temporal llegan por correo y deben cambiarse en el primer ingreso (HU-037 a HU-039).
- Roles `RESPONSABLE`, `TECNICO_MSP` y `ADMIN`. Los voluntarios no tienen cuenta: los registra el responsable (HU-040).
- Las plantas pasan a un **catálogo global** del MSP filtrado por altitud (HU-042, HU-043).
- Los puntos son **por hora trabajada** y se otorgan cuando el MSP **valida la evidencia** (HU-045).
- La migración `20261109000000_modelo_msp` reemplaza las tablas de v1.0.0; los datos demo se vuelven a cargar.

#### Agregado

- Parte pública: portada, mapa de huertos, ficha con espejo digital e historia visual, ranking por tipo y de producción, estadísticas por provincia, catálogo de plantas, saberes con los 13 pasos y calendario lunar mensual (HU-048, HU-049, HU-052).
- Los 13 pasos de los lineamientos del MSP en orden, con «cuándo» y «cómo», validaciones de cada paso, evidencia obligatoria, máximo 24 horas por voluntario y día (HU-044).
- Segunda oportunidad de evidencia al 50 %, pasos no cumplidos y ciclos fallidos con causa (HU-045, HU-046).
- Niveles automáticos, nivel por experiencia aprobado por el MSP, talentos certificados y 10 misiones con insignia (HU-041, HU-047).
- Técnico del MSP: bandejas de solicitudes, evidencias, plantas y niveles; carga CSV del catálogo; registro centralizado exportable; cambio de responsable; restablecer contraseña; moderación del foro (HU-050).
- Foro con categorías, respuestas, reglas, reportes y moderación (HU-008, HU-009).
- Bodega, producción con etiquetas y datos operativos del huerto (HU-011 a HU-015).
- Administrador: estado del sistema, respaldo con `pg_dump` y cuentas de técnicos (HU-051).
- Mailpit en Docker Compose para los correos de la demo.
- Historias de usuario y casos de prueba también en Word con las plantillas de la materia (`python docs/generar-docx.py`).

#### Calidad

- 66 pruebas unitarias, 13 de API y 4 flujos de interfaz por rol en móvil y escritorio con axe, todas en verde.
- Lighthouse en 13 pantallas, móvil y escritorio: accesibilidad y SEO 100, rendimiento 99–100.

#### Corregido

- Saltos de diseño (CLS) en móvil al cargar los datos de la portada, el foro y las páginas públicas.
- Prueba de API intermitente por cédulas de prueba con tercer dígito inválido.

## [Sin publicar antes de 2.0.0]

### Corregido

- `pnpm test` ya no falla: se quitó del frontend la configuración de Vitest, que no tenía pruebas.
- `pnpm lint` ya no falla: se agregó `eslint.config.mjs` (TypeScript, React Hooks y accesibilidad con `jsx-a11y`) y se ejecuta en CI.
- El mensaje de fecha inválida de la API ya no cita un formato que no acepta.
- Documentación alineada con lo construido: diseño, arquitectura, herramientas, índice de historias y bitácora.

### Cambiado

- La longitud mínima de la contraseña se define una sola vez en `@nexo/shared` (`CONTRASENA_MIN`).
- `DESIGN.md` y `PRODUCT.md` están en español.

### Eliminado

- `GET /api/huertos/:id/actividades`, que ninguna pantalla usaba; vuelve con el calendario de actividades (HU-029).

### Agregado

- Licencia MIT.

## [1.0.0] · 2026-11-06

Primera versión: el MVP para la entrega del 10/11/2026.

### Agregado

- **Cuenta y datos personales.** Registro de voluntarios con consentimiento expreso del tratamiento de datos según la LOPDP (HU-001, HU-036), inicio y cierre de sesión con JWT (HU-002) y página de política de privacidad.
- **Comunidad y huerto.** Crear una comunidad, cuyo creador queda como responsable (HU-004). Registrar el huerto por provincia y parroquia, con 24 provincias y sus cabeceras parroquiales (HU-010). Registrar plantas medicinales con su ciclo, cualidad caliente o fría y usos (HU-014).
- **Calendario lunar.** Fase lunar del día con su recomendación, dibujada como se ve la luna desde Ecuador (HU-017), y consejos de los saberes ancestrales.
- **Actividades.** Registro de preparación de la tierra, siembra, riego y cosecha (HU-018, HU-021, HU-023, HU-025). Los errores bloquean el registro. Las advertencias del calendario ancestral se pueden corregir o confirmar.
- **Puntos.** Puntos por actividad, con 5 de bono por seguir la recomendación y sin repetir puntos el mismo día (HU-030).
- **Huerto virtual.** Siete etapas ilustradas y avance del huerto. La planta trabajada «brota» de su etapa anterior a la nueva (HU-016).
- **Interfaz.** Sistema de diseño «App cálida de consumo»: Nunito, iconos Lucide, logo y favicon propios, barra inferior en móvil y menú lateral en escritorio. Documentado en `apps/frontend/DESIGN.md` y en Figma.
- **Ejecución.** Docker Compose con PostgreSQL 16, API NestJS y frontend React. Al arrancar se aplican las migraciones y se carga una cuenta demo.
- **Calidad.**
  - 29 pruebas unitarias de dominio, 13 pruebas de API de punta a punta y pruebas de Playwright en móvil y escritorio con axe (WCAG 2.1 AA).
  - Lighthouse: 100 en accesibilidad en todas las pantallas.
  - CI en GitHub Actions.
- **Documentación.** Guía de ejecución, bitácora de versiones, casos de prueba, informe de calidad y HU-036.

### Corregido

- Tras crear la comunidad, la app ahora lleva a Mi huerto en vez de volver a Inicio.
- El diálogo de advertencias abre con el foco en «Corregir» y lo devuelve al formulario al cerrarse.
- Los mensajes de campo obligatorio respetan el género y el número («La contraseña es obligatoria»).
- El enlace «Saltar al contenido» se ve completo al enfocarlo.
- El botón «Registrar actividad» de la tarjeta Hoy ya no se parte en tabletas.

[2.0.0]: https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v2.0.0
[1.0.0]: https://github.com/wesdell/nexo-huertos-medicinales/releases/tag/v1.0.0
