# Desplegar Hampi Yura v2.0.0 en Railway

Guía paso a paso para publicar la app en [Railway](https://railway.com) con tres servicios: la base de datos
PostgreSQL, la API (`apps/backend`) y la interfaz (`apps/frontend`). Mailpit no se usa en Railway: los correos
salen por un servidor SMTP real.

```text
Navegador ──https──> frontend (vite preview, dominio público)
                        │  /api  (red privada de Railway)
                        ▼
                     backend (NestJS, puerto 3000) ──> PostgreSQL
                        │
                        └─ volumen /data/uploads (fotos y videos)
```

Cada servicio trae su configuración en un archivo `railway.json` (Dockerfile y verificación de salud):

| Servicio | Archivo de configuración | Verificación de salud |
| --- | --- | --- |
| backend | `/apps/backend/railway.json` | `GET /api/salud` (responde 503 si la base no contesta) |
| frontend | `/apps/frontend/railway.json` | `GET /` |

La ruta del archivo es absoluta (empieza en `/`, la raíz del repositorio). Railway marca estos archivos como
«Config as Code» heredado y los sigue leyendo hasta el 01/01/2027. Si tu panel no muestra la opción, usa en cada
servicio la variable `RAILWAY_DOCKERFILE_PATH` (`apps/backend/Dockerfile` o `apps/frontend/Dockerfile`) y escribe la
ruta de salud en _Settings → Deploy → Healthcheck Path_.

## 1. Antes de empezar

1. Una cuenta en Railway con acceso al repositorio de GitHub. Si el repositorio es de otra persona, ella debe
   darle acceso a la aplicación de Railway en GitHub, o puedes desplegar desde un fork tuyo.
2. Un servidor de correo SMTP (ver «Correo al desplegar» en el README): Brevo o Resend para cualquier dominio, o
   Gmail con contraseña de aplicación para una demostración.
3. Genera los secretos en tu computadora (no los subas al repositorio):

   ```bash
   # JWT_SECRET: firma de las sesiones. 64 caracteres al azar.
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   # DEMO_PASSWORD: contraseña inicial del administrador, del técnico y de las cuentas de demostración.
   # Usa al menos 12 caracteres con letras y números (la app pide letras y números).
   node -e "console.log('Hy' + require('crypto').randomBytes(9).toString('base64url') + '7')"
   ```

## 2. Crear el proyecto y la base de datos

1. En Railway: **New Project → Deploy PostgreSQL**. El servicio se llamará `Postgres`.
2. Mira la versión de PostgreSQL (pestaña _Database → Query_: `select version();`). Si es 17, en el paso 3
   agrega la variable `PG_VERSION=17` a la API: así la imagen trae `pg_dump` y `psql` de la misma versión y los
   botones «Descargar respaldo» y «Restaurar respaldo» funcionan.

## 3. Servicio de la API (backend)

1. **New → GitHub Repo →** el repositorio. Renombra el servicio a `backend`.
2. _Settings → Config-as-code → Railway config file_: `/apps/backend/railway.json`. Deja _Root Directory_ vacío:
   el Dockerfile se construye desde la raíz del repositorio (usa `packages/shared`).
3. _Variables_ (los valores entre `${{ }}` son referencias que Railway completa solo):

   | Variable | Valor |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `PORT` | `3000` |
   | `JWT_SECRET` | el secreto generado en el paso 1 |
   | `DEMO_PASSWORD` | la contraseña generada en el paso 1 |
   | `ADMIN_EMAIL` | el correo del administrador (por ejemplo, el del equipo) |
   | `TECNICO_EMAIL` | el correo del técnico del MSP |
   | `DEMO_EMAIL` | el correo de la responsable de demostración (solo con datos demo) |
   | `SEED_DEMO` | `true` para la presentación (8 huertos de ejemplo); `false` para empezar solo con el administrador y el técnico |
   | `APP_URL` | `https://<dominio-del-frontend>` (paso 4; es el enlace de los correos) |
   | `CORS_ORIGIN` | el mismo valor de `APP_URL` |
   | `TRUST_PROXY` | `2` (el borde de Railway y el frontend): así el límite de intentos de ingreso cuenta por persona |
   | `UPLOADS_DIR` | `/data/uploads` |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | los de tu proveedor de correo |
   | `PG_VERSION` | solo si la base es PostgreSQL 17: `17` |

4. **Volumen** para fotos y videos: clic derecho en el servicio → _Attach Volume_ → ruta de montaje
   `/data/uploads`. Sin volumen, los archivos se borran en cada despliegue.
5. No hace falta un dominio público para la API: el frontend la alcanza por la red privada
   (`backend.railway.internal`). La documentación Swagger queda en `/api/docs` del frontend.

Al arrancar, el contenedor ejecuta `prisma migrate deploy` (migraciones pendientes), el seed (provincias y plantas
siempre; cuentas y datos demo solo si la base no tiene usuarios) y la API. En los registros del servicio
(_Deployments → View logs_) debe aparecer `Correo: smtp…, usuario …` y no «servidor de prueba (Mailpit)».

## 4. Servicio de la interfaz (frontend)

1. **New → GitHub Repo →** el mismo repositorio. Renombra el servicio a `frontend`.
2. _Settings → Config-as-code_: `/apps/frontend/railway.json`. _Root Directory_ vacío.
3. _Variables_:

   | Variable | Valor |
   | --- | --- |
   | `API_PROXY` | `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:3000` |

   Railway da el puerto en `PORT` y `vite preview` lo usa solo.
4. _Settings → Networking → Generate Domain_. Copia el dominio (`https://….up.railway.app`) y ponlo en
   `APP_URL` y `CORS_ORIGIN` del backend; Railway vuelve a desplegar la API.

## 5. Comprobar el despliegue

1. Abre el dominio del frontend: debe cargar la portada con los huertos del mapa.
2. Ingresa con `ADMIN_EMAIL` y `DEMO_PASSWORD` → _Estado del sistema_:
   - «Respuesta de la base» con milisegundos: la API habla con PostgreSQL.
   - **Enviar correo de prueba** a tu correo: debe decir «enviado a … por smtp…» y llegar a tu bandeja.
   - **Descargar respaldo**: baja un archivo `.sql`. Guárdalo fuera de Railway.
3. Ingresa con `TECNICO_EMAIL`, aprueba una solicitud de prueba y confirma que la contraseña temporal llega al
   correo de la solicitud.
4. Cambia la contraseña del administrador y del técnico después del primer ingreso si `DEMO_PASSWORD` se compartió.

## 6. Problemas frecuentes

| Síntoma | Causa y solución |
| --- | --- |
| El despliegue de la API falla en la verificación de salud | `DATABASE_URL` no apunta a `${{Postgres.DATABASE_URL}}`, o falta `JWT_SECRET` (los registros dicen «Falta la variable de entorno JWT_SECRET»). |
| La portada carga pero «No se pudo conectar» al ingresar | `API_PROXY` mal escrito, o la API no usa `PORT=3000`. En entornos de Railway antiguos (solo IPv6) agrega `HOST=::` a la API. |
| «Blocked request. This host is not allowed» | Imagen del frontend anterior a esta guía: vuelve a desplegar (`allowedHosts` ya está en `vite.config.ts`). |
| «No se pudo enviar el correo» | Mira la causa en «Enviar correo de prueba» o en los registros de la API (usuario o contraseña SMTP, puerto, remitente). |
| «Descargar respaldo» falla con «server version mismatch» | La base es más nueva que el cliente: agrega `PG_VERSION` con la versión de la base y vuelve a desplegar. |
| Las fotos desaparecen después de un despliegue | Falta el volumen en `/data/uploads` (paso 3.4). |

Fuentes: [Red privada de Railway](https://docs.railway.com/networking/private-networking/how-it-works),
[Volúmenes](https://docs.railway.com/reference/volumes),
[Config as code](https://docs.railway.com/reference/config-as-code),
[Monorepos](https://docs.railway.com/guides/monorepo).
