# Hampi Yura · Huertos medicinales comunitarios

**Hampi Yura** significa «planta medicinal» en kichwa. Es el producto que desarrolla **Nexo**, la empresa de software del equipo.

Aplicación web educativa y gamificada del Ministerio de Salud Pública (MSP) del Ecuador para que las comunidades, desde una sola persona hasta un barrio entero, creen huertos medicinales, aprendan los saberes ancestrales y entreguen plantas secas a la población.

- **Público (sin cuenta):** solicita un huerto, ve el mapa, la ficha y el huerto virtual de cada huerto, el ranking, las estadísticas por provincia, el catálogo de plantas, los 13 pasos del huerto con el calendario lunar y el foro.
- **Responsable del huerto:** registra a sus voluntarios (sin cuenta), elige plantas del catálogo según la altitud y registra cada paso del ciclo después de hacerlo, con quién trabajó, cuántas horas y fotos o videos reales.
- **Técnico del MSP:** aprueba huertos (la clave llega por correo), valida evidencias (así se otorgan los puntos), administra el catálogo, aprueba niveles por experiencia, mantiene el registro centralizado y modera el foro.
- **Administrador del sistema:** respaldos, estado de la base de datos y cuentas de técnicos.

La interfaz está en **español, inglés y kichwa** (rueda de «Idioma y tema» arriba a la derecha en todas las pantallas, donde también se elige el tema claro u oscuro). El **huerto interactivo** convierte cada paso en una herramienta (azadón, regadera, tijeras…): la planta reacciona cuando se elige el paso correcto y, si no toca, se explica por qué. En `/jugar` cualquiera puede practicar los 13 pasos sin cuenta. El catálogo tiene 44 plantas medicinales con su foto real (fotos libres de Wikimedia Commons, [créditos](docs/creditos-de-imagenes.md)) y cada ficha y saber ancestral cita sus fuentes.

El modelo sale de la reunión con el MSP del 06/11/2026: [docs/reunion-msp-2026-11-06.md](docs/reunion-msp-2026-11-06.md).

Proyecto de la materia **Calidad de Software**. Estado y pendientes: [docs/bitacora.md](docs/bitacora.md).

## Ejecutar con Docker (recomendado)

**Guía paso a paso para cualquier persona, con solución de problemas: [docs/como-ejecutar.md](docs/como-ejecutar.md).**

Resumen. Requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) abierto.

1. Copia la configuración de ejemplo:

   ```bash
   cp .env.example .env
   ```

2. Levanta todo:

   ```bash
   docker compose up --build
   ```

3. Abre:
   - Aplicación: <http://localhost:5173>
   - Correos enviados (claves temporales), bandeja de Mailpit: <http://localhost:8025> (solo en desarrollo; al desplegar se configura un SMTP real, ver abajo)
   - Documentación de la API (Swagger): <http://localhost:3000/api/docs>

Cuentas de demostración (solo desarrollo), todas con la contraseña `DEMO_PASSWORD` de `.env.example`:

| Rol                       | Correo              |
| ------------------------- | ------------------- |
| Responsable de huerto     | `demo@nexo.test`    |
| Técnico del MSP           | `tecnico@nexo.test` |
| Administrador del sistema | `admin@nexo.test`   |

Para detener: `docker compose down`. Para borrar también la base de datos: `docker compose down -v`.

## Para desarrolladores

### Requisitos

- [Node.js 22](https://nodejs.org/) y pnpm 11 (`corepack enable` lo activa con la versión de `package.json`).
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) para la base de datos, el correo de prueba y las pruebas de punta a punta.
- Opcional: Python 3 y [pandoc](https://pandoc.org/) para regenerar los `.docx` de `docs/`.

### Instalación

```bash
git clone https://github.com/wesdell/nexo-huertos-medicinales.git
cd nexo-huertos-medicinales
cp .env.example .env
pnpm install
pnpm --filter @nexo/shared build          # la API usa @nexo/shared compilado
pnpm --filter backend exec prisma generate
```

Hay tres formas de trabajar, de la más simple a la más flexible:

| Forma                                     | Comandos                                                                                                                                       | Cuándo                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Todo en Docker                            | `docker compose up --build`                                                                                                                    | Probar la app como la verá el usuario |
| API en Docker, frontend con recarga       | `docker compose up -d nexo-db nexo-mail nexo-backend` y `pnpm --filter frontend dev`                                                           | Trabajar en la interfaz               |
| Base y correo en Docker, API en tu equipo | `docker compose up -d nexo-db nexo-mail`, las variables de abajo y `pnpm --filter backend dev`; en otra terminal, `pnpm --filter frontend dev` | Trabajar en la API con recarga        |

Para correr la API fuera de Docker define, además de las de `.env`:

```bash
export DATABASE_URL=postgresql://nexo:nexo_local@localhost:5432/nexo
export SMTP_HOST=localhost UPLOADS_DIR=./uploads
pnpm --filter backend exec prisma migrate deploy   # aplica las migraciones
pnpm --filter backend exec prisma db seed          # datos demo (solo si la base está vacía)
```

En Windows (PowerShell) usa `$env:DATABASE_URL="postgresql://…"` en lugar de `export`.

### Desplegar en Railway

Pasos, variables y secretos en [docs/desplegar-en-railway.md](docs/desplegar-en-railway.md): PostgreSQL, la API con
un volumen para los archivos y la interfaz, cada una con su `railway.json`.

### Correo al desplegar

Las contraseñas temporales se envían al correo escrito en la solicitud de huerto (o en la cuenta del técnico). En desarrollo
van a Mailpit; al desplegar define en `.env` los datos del servidor de correo y Docker Compose los pasa a la API:

```bash
SMTP_HOST=smtp.tu-proveedor.com
SMTP_PORT=587            # 465 con SMTP_SECURE=true
SMTP_USER=usuario-del-smtp
SMTP_PASS=clave-del-smtp
SMTP_FROM=Hampi Yura MSP <no-responder@tu-dominio.ec>
```

Si el servidor de correo no responde, la aprobación no se guarda y el técnico ve «No se pudo enviar el correo…», para que
nadie quede sin su contraseña.

Para comprobarlo, el administrador usa **Enviar correo de prueba** en _Estado del sistema_: dice si el correo salió o
por qué falló (usuario o contraseña rechazados, no se pudo conectar, remitente no permitido). Al iniciar, la API escribe
en `docker compose logs nexo-backend` qué servidor usa («Correo: servidor de prueba…» si sigue en Mailpit) y, por cada
envío, «Correo enviado a…» o «No se pudo enviar el correo a…: motivo». Si falta `SMTP_FROM`, se usa `SMTP_USER`.

Cada correo va en texto plano y HTML, con el asunto «Hampi Yura: …» y el remitente de `SMTP_FROM`. El envío no depende
del dominio del destinatario: con un servidor SMTP real llega a Gmail, Hotmail/Outlook, correos institucionales, etc.
Pon también `APP_URL` con la dirección pública de la app, porque es el enlace «Ingresa en…» del correo.

**Qué servidor usar al desplegar**

| Opción                                                                                  | Datos para `.env`                                                                                                            | Ventajas y límites                                                                                              |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Proveedor transaccional (recomendado): [Brevo](https://www.brevo.com/free-smtp-server/) | `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER`=el login SMTP de Brevo, `SMTP_PASS`=la clave SMTP de Brevo    | Gratis hasta 300 correos al día. Mejor llegada a la bandeja de entrada.                                         |
| Proveedor transaccional: [Resend](https://resend.com/docs/send-with-smtp)               | `SMTP_HOST=smtp.resend.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=resend`, `SMTP_PASS`=la API key                 | Gratis hasta 3.000 al mes (100 al día). Exige un dominio propio verificado.                                     |
| Gmail personal                                                                          | `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER`=tu Gmail, `SMTP_PASS`=contraseña de aplicación | Rápido para una demo. Unos 500 correos al día, el remitente siempre es tu Gmail y los correos caen más en spam. |

Con un proveedor transaccional, verifica tu dominio (por ejemplo `hampiyura.ec`) agregando en su DNS los registros
**SPF** y **DKIM** que te da el proveedor, y usa un remitente de ese dominio:
`SMTP_FROM=Hampi Yura MSP <no-responder@tu-dominio.ec>`. Sin esa verificación los correos pueden llegar a spam o ser
rechazados. Las claves van solo en el `.env` del servidor, nunca en el repositorio.

### Respaldo y restauración

En «Estado del sistema», el administrador descarga un respaldo (.sql de `pg_dump`) y lo restaura con «Restaurar respaldo».
La restauración pide confirmación, reemplaza todos los datos, se aplica en una sola transacción (si el archivo está dañado no
cambia nada), aplica las migraciones pendientes y queda en la bitácora. Las fotos y videos se respaldan copiando el volumen
`uploads`.

### Estructura del código

```
apps/backend/            API REST NestJS + Prisma (PostgreSQL)
  prisma/schema.prisma   modelo de datos; cada cambio va con su migración en prisma/migrations/
  prisma/seed.js         datos demo (8 huertos, 44 plantas, foro, evidencias)
  src/auth.ts            ingreso, sesión de 8 h, primer ingreso (clave temporal y términos), límite de intentos
  src/publico.ts         parte pública: solicitud de huerto, mapa, ranking y fichas
  src/huertos.ts         panel del responsable: voluntarios, plantas, ciclos, pasos, bodega y huerto virtual
  src/msp.ts             panel del técnico del MSP: solicitudes, evidencias, catálogo, niveles y registro
  src/admin.ts           administración: cuentas de técnicos, estado y respaldos
  src/foro.ts            foro con reglas y moderación
  src/gamificacion.ts    puntos, niveles, misiones, ranking y espejo del huerto
  src/bitacora.ts        bitácora de decisiones del MSP (solo inserción)
  src/dto.ts             validación de lo que entra a la API, con mensajes en español
  test/                  pruebas de API (api.e2e.test.mjs) y verificación de los RNF
apps/frontend/           SPA React 19 + Vite + Tailwind 4
  src/main.tsx           rutas de la parte pública y del panel de cada rol
  src/pages/             una página por sección (Publico, Solicitar, Terminos, Gestion, Msp, Admin…)
  src/ui.tsx             componentes accesibles compartidos (campos, botones, diálogos)
  src/HuertoEscena.tsx   dibujo del huerto virtual según el tipo de huerto y la cerca
  src/idioma.tsx         traductor de la interfaz; los textos están en traducciones.ts
packages/shared/         @nexo/shared: reglas de dominio, catálogos y mensajes de la API y la interfaz
  src/shared.test.ts     pruebas unitarias (Vitest)
e2e/                     flujos de interfaz con Playwright + axe y scripts de capturas
docs/                    historias de usuario, casos de prueba, requisitos de calidad, arquitectura y bitácora
```

Las reglas que valen en la API y en la interfaz (pasos del ciclo, puntos, validaciones, mensajes, versión de los términos) viven en `@nexo/shared`: se prueban una vez y no se repiten.

### Pruebas

| Qué                                                                                 | Comando                                                                     | Requiere                                                |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------- |
| Reglas de dominio (pasos, validaciones, puntos, niveles, ranking, términos)         | `pnpm --filter @nexo/shared test`                                           | Nada                                                    |
| Tipos en todo el monorepo                                                           | `pnpm typecheck`                                                            | `@nexo/shared` compilado y `prisma generate`            |
| Estilo y reglas de accesibilidad del código (ESLint)                                | `pnpm lint`                                                                 | Nada                                                    |
| Formato (Prettier)                                                                  | `pnpm format:check` (para corregir: `pnpm format`)                          | Nada                                                    |
| Build de producción                                                                 | `pnpm build`                                                                | Nada                                                    |
| API de punta a punta                                                                | `pnpm --filter backend test:e2e`                                            | App levantada con datos demo recién cargados            |
| Flujos de los cuatro roles en móvil y escritorio + accesibilidad (axe, WCAG 2.1 AA) | `pnpm e2e`                                                                  | App levantada y `pnpm exec playwright install chromium` |
| Requisitos no funcionales (informe; no forma parte de CI)                           | `node apps/backend/test/rnf.verificacion.mjs` y `node e2e/rnf-interfaz.mjs` | App levantada                                           |

Las pruebas de API y de interfaz cambian los datos demo (validan evidencias, aceptan términos). Para repetirlas desde cero: `docker compose down -v` y luego `docker compose up --build -d --wait`. GitHub Actions ejecuta tipos, lint, formato, unitarias, build, API e interfaz en cada pull request ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

### Cómo contribuir

1. Crea una rama desde `main` con un nombre corto: `feat/terminos-de-uso`, `fix/ficha-planta`, `docs/casos-de-prueba`.
2. Escribe el código, los nombres y los mensajes en español, como el resto del proyecto. Todo texto nuevo de la interfaz va también en `apps/frontend/src/traducciones.ts` con su inglés; el kichwa se marca `// qu: por revisar` hasta que lo revise una persona hablante.
3. Si cambias el modelo de datos, crea la migración con `pnpm --filter backend exec prisma migrate dev --name que_cambia` y súbela junto con `schema.prisma`.
4. Agrega o actualiza las pruebas: la regla en `shared.test.ts`, el endpoint en `api.e2e.test.mjs` y el flujo en `e2e/flujo.spec.ts`.
5. Antes de abrir el pull request corre `pnpm format`, `pnpm lint`, `pnpm typecheck` y `pnpm --filter @nexo/shared test`.
6. Si cambia una historia de usuario, actualiza su caso en [casos-de-prueba.md](docs/casos-de-prueba/casos-de-prueba.md), la [matriz de trazabilidad](docs/trazabilidad.md) y el [CHANGELOG](CHANGELOG.md) (sección «Sin publicar»). Regenera los `.docx` con `python docs/generar-docx.py`.
7. Usa mensajes de commit con prefijo (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`) y abre el pull request hacia `main`. CI debe quedar en verde antes de fusionar.

## Diseño

| Qué                                                          | Dónde                                                                |
| ------------------------------------------------------------ | -------------------------------------------------------------------- |
| Interfaces en Figma: variables, componentes y pantallas      | [Nexo — MVP v1](https://www.figma.com/design/5lN9PIqZZV9XJsqGy1yaiI) |
| Sistema de diseño (colores, tipografía, componentes, reglas) | [apps/frontend/DESIGN.md](apps/frontend/DESIGN.md)                   |
| Capturas de la app real en móvil y escritorio                | [docs/capturas/](docs/capturas/)                                     |

El archivo de Figma está en el equipo del autor del repositorio. Si el enlace no te abre, pide acceso desde la misma página de Figma. Las capturas de `docs/capturas/` muestran las mismas pantallas y no requieren cuenta.

## Calidad

- [Requisitos de calidad ISO/IEC 25010](docs/requisitos-de-calidad/requisitos-de-calidad.md): análisis y priorización de las 9 características y 40 subcaracterísticas.
- [Requisitos no funcionales](docs/requisitos-de-calidad/requisitos-no-funcionales.md): RNF-001 a RNF-017, con criterios de verificación.
- [Historias de usuario](docs/historias-de-usuario/historias-de-usuario.md) ([Word](docs/historias-de-usuario/historias-de-usuario.docx)): HU-001 a HU-059 (HU-057 a HU-059 salen de la retroalimentación de v1.0.0).
- [Casos de prueba](docs/casos-de-prueba/casos-de-prueba.md) ([Word](docs/casos-de-prueba/casos-de-prueba.docx)): 81 unitarias, 34 de API y 9 flujos de interfaz × 2 vistas automáticos (la release v2.0.0 tenía 68, 15 y 5 × 2), y 55 casos documentados con la plantilla de la materia: P-001 a P-035 y P-053 a P-055 para las historias, y P-036 a P-052 para los requisitos no funcionales. Los RNF se verifican con `node apps/backend/test/rnf.verificacion.mjs` (API) y `node e2e/rnf-interfaz.mjs` (interfaz). Los .docx se regeneran con `python docs/generar-docx.py`.
- [Créditos de las fotos de plantas](docs/creditos-de-imagenes.md): autor, licencia y original en Wikimedia Commons de cada foto del catálogo.
- [Estudio del dominio](docs/dominio/dominio.md): lineamientos del MSP y cómo se reflejan en la app.
- [Desplegar en Railway](docs/desplegar-en-railway.md): servicios, variables de entorno, secretos y comprobación.
- [Matriz de trazabilidad](docs/trazabilidad.md): historias de usuario y requisitos no funcionales con su código y sus casos de prueba.
- [CHANGELOG](CHANGELOG.md) y [bitácora](docs/bitacora.md).

## Versiones

| Versión      | Contenido                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1.0.0 (MVP) | Registro con consentimiento de datos, comunidad, huerto, plantas, 4 actividades, puntos, huerto virtual, recomendación lunar                                                                                                                                                  |
| v2.0.0       | Modelo acordado con el MSP: solicitud y aprobación de huertos, voluntarios sin cuenta, catálogo por altitud, 13 pasos secuenciales con evidencia, puntos por hora validados por el MSP, niveles, misiones, rankings, parte pública, foro, bodega, producción y administración |

## Licencia

[MIT](LICENSE).
