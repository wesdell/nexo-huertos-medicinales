# Herramientas y tecnologías · Hampi Yura v2.0.0

## 1. Resumen

El proyecto usa **TypeScript de extremo a extremo** dentro de un **monorepo** gestionado con pnpm. Esto permite compartir tipos, enumeraciones y reglas de negocio entre el frontend y el backend sin duplicar código. Todo se ejecuta en contenedores con Docker Compose y el trabajo se organiza con Scrum.

**Cómo leer las columnas de estado:**

| Estado | Significado |
|---|---|
| **Definida** | El equipo la acordó como parte del stack |
| **Verificada** | Se comprobó con una prueba real (se indica cuál) |

## 2. Lenguaje y entorno de ejecución

| Tecnología | Versión | Estado | Propósito |
|---|---|---|---|
| **TypeScript** | 5.x | Definida | Tipado estático en frontend, backend y paquete `@nexo/shared`, con modo estricto |
| **Node.js** | 22 (imagen Alpine en Docker) | Definida | Ejecución del servidor y de las herramientas de construcción |
| **pnpm** (con workspaces) | Se fija con `packageManager` | Definida | Gestión del monorepo: `apps/frontend`, `apps/backend` y `packages/shared` |

## 3. Frontend (vista)

Aplicación web de página única con enfoque móvil primero y alto contraste para usarse en exteriores.

| Tecnología | Estado | Propósito |
|---|---|---|
| **React 19** | Definida | Interfaz basada en componentes y estado de las pantallas |
| **Tailwind CSS v4** | Definida | Estilos utilitarios con la paleta del proyecto |
| **Vite 7** | Definida | Servidor de desarrollo y empaquetado (puerto 5173) |
| **React Router 7** | Definida | Navegación entre pantallas y rutas protegidas |
| **`fetch` nativo** | Definida | Consumo de la API con un envoltorio propio (`apps/frontend/src/api.ts`) que agrega el token JWT; no hace falta Axios ni TanStack Query |
| **Leaflet + OpenStreetMap** (`react-leaflet`) | Definida | Mapa público de huertos y selección de la ubicación al solicitar un huerto (HU-010, HU-049), sin clave de API |
| **Open-Meteo Elevation API** | Definida | Altitud del huerto calculada desde la latitud y la longitud al solicitarlo (HU-010), gratuita y sin clave; solo recibe las coordenadas |
| **Nunito Variable** | Definida | Única familia tipográfica, incluida en la app con `@fontsource-variable/nunito`. Detalle en `apps/frontend/DESIGN.md` |
| **Lucide** | Definida | Iconos de línea (`lucide-react`) |
| **Recursos SVG propios** | Definida | Logo y favicon de Hampi Yura y 7 etapas del huerto virtual; la luna se dibuja en código (`Luna.tsx`) |

## 4. Backend (controlador y servicio)

Servidor que expone la API REST bajo el prefijo `/api` en el puerto 3000.

| Tecnología | Estado | Propósito |
|---|---|---|
| **NestJS 11** | Definida | Estructura modular con controladores, servicios, inyección de dependencias y guards |
| **JWT** (JSON Web Tokens) | Verificada: P-044 | Autenticación sin estado (`Authorization: Bearer <JWT>`) y control de roles; la sesión dura 8 horas |
| **helmet** | Verificada: P-044 | Cabeceras de seguridad HTTP de la API (`X-Content-Type-Options`, HSTS y otras) (RNF-009) |
| **bcrypt** (`bcryptjs`) | Definida | Hash de contraseñas al crear cuentas y al iniciar sesión |
| **class-validator** | Definida | Validación de los DTO de entrada |
| **Swagger (OpenAPI)** | Definida | Documentación interactiva de la API en `/api/docs`; es el contrato entre frontend y backend |

## 5. Base de datos y persistencia

| Tecnología | Versión | Estado | Propósito |
|---|---|---|---|
| **PostgreSQL** | 16 (Alpine) | Definida | Base de datos relacional (puerto 5432) |
| **Prisma ORM** | 6.x (validado con 6.19) | Definida| Modelo de datos, migraciones versionadas y cliente tipado. **Se fija la versión 6**: Prisma 7 ya no admite `url` dentro del schema |
| **Volumen `uploads`** | Volumen de Docker | Definida | Almacenamiento en disco de fotos y videos de evidencia, servidos en `/api/archivos/` (límites por tipo en `apps/backend/src/archivos.ts`) |

## 6. Dominio compartido y calidad

| Componente | Estado | Propósito |
|---|---|---|
| **`@nexo/shared`** | Definida | Librería interna con las reglas de negocio puras: enums, 13 pasos y su orden, validación de cada paso y de los participantes, puntos por hora, niveles, talentos, misiones, ranking normalizado, huerto virtual, fase lunar, consejos y saberes, catálogos, fuentes y validaciones (cédula, celular, coordenadas, altitud, contraseña) |
| **Fase lunar por algoritmo** | Definida| Cálculo propio (mes sinódico medio) válido de 1900 a 2100, con precisión de ±1 día. No depende de internet ni de librerías externas |
| **Vitest** | Verificada: 75 pruebas (68 en la release v2.0.0) | Pruebas unitarias de las reglas de dominio de `@nexo/shared` |
| **`node:test`** | Verificada: 32 pruebas (15 en la release v2.0.0) | Pruebas de la API de punta a punta contra Docker |
| **Playwright + axe-core** | Verificada: 5 flujos × 2 vistas | Flujos de los cuatro perfiles y de idiomas en móvil y escritorio, con revisión de accesibilidad WCAG 2.1 AA |
| **Lighthouse** | Verificada | Medición de accesibilidad, rendimiento, buenas prácticas y SEO (ver el caso P-019 en `docs/casos-de-prueba/`) |
| **ESLint y Prettier** | Definida | Estilo común en el monorepo. ESLint incluye reglas de React Hooks y de accesibilidad (`jsx-a11y`) y se ejecuta en CI |

## 7. Infraestructura y despliegue

| Herramienta | Estado | Propósito |
|---|---|---|
| **Docker y Docker Compose** | Verificada: el CI levanta los contenedores y corre las pruebas contra ellos | Cuatro servicios (`nexo-frontend`, `nexo-backend`, `nexo-db` y `nexo-mail`), sus volúmenes (`pgdata` y `uploads`) y una red interna. Los nombres de servicio conservan el prefijo de la empresa Nexo |
| **Mailpit** | Definida | Servidor SMTP de prueba: recibe los correos de claves temporales y avisos y los muestra en `http://localhost:8025` |
| **Corepack** | Definida | Activa la versión de pnpm fijada en el proyecto, también en los Dockerfile |
| **GitHub Actions** | Verificada | CI en cada pull request: tipos, lint, pruebas, build y pruebas de punta a punta |

**Servicios y puertos**

| Servicio | Imagen base | Puerto |
|---|---|:-:|
| `nexo-frontend` | `node:22-alpine` | 5173 |
| `nexo-backend` | `node:22-alpine` | 3000 |
| `nexo-db` | `postgres:16-alpine` | 5432 |
| `nexo-mail` | `axllent/mailpit:v1.27` | 1025 (SMTP) y 8025 (bandeja) |

## 8. Gestión del trabajo (Scrum), colaboración y diseño

| Herramienta | Estado | Uso |
|---|---|---|
| **Scrum** | Definida | Marco de trabajo en dos incrementos: v1.0.0 (MVP) y v2.0.0 (ver `docs/bitacora.md`) |
| **Git y GitHub** | Definida | Repositorio `wesdell/nexo-huertos-medicinales`. Solo existe `main`: cada cambio va en una rama corta con pull request hacia `main`, y la rama se borra tras el merge |
| **Bitácora** | Definida | Alcance por versión, pendientes y registro de avances en `docs/bitacora.md` |
| **Swagger UI** | Definida | Pruebas manuales de la API en `/api/docs` |
| **Figma** | Definida | Variables, componentes y pantallas: [Nexo — MVP v1](https://www.figma.com/design/5lN9PIqZZV9XJsqGy1yaiI) |
| **Mermaid** | Definida. **Verificada**: todos los diagramas validan | Diagramas de contenedores, módulos, entidad-relación, secuencia, despliegue y navegación |
| **Markdown y Word** | Definida | Documentación en `docs/` y plantillas de historias y casos de prueba |
| **Claude (Anthropic)** | Definida | Asistente de IA generativa para planificación, revisión y borradores de documentación |

## 9. Estructura del repositorio

```
nexo-huertos-medicinales/
├── README.md, CHANGELOG.md, LICENSE
├── package.json              scripts del monorepo
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── eslint.config.mjs
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci.yml
├── apps/
│   ├── backend/              NestJS + Prisma (schema, migraciones y seed)
│   └── frontend/             React + Vite + Tailwind (DESIGN.md: sistema de diseño)
├── packages/
│   └── shared/               @nexo/shared: enums y reglas de dominio (el prefijo @nexo es el de la empresa)
├── e2e/                      pruebas Playwright y script de capturas
└── docs/
    ├── bitacora.md, como-ejecutar.md, trazabilidad.md
    ├── dominio/                 estudio de los lineamientos del MSP
    ├── requisitos-de-calidad/   análisis ISO/IEC 25010 y requisitos no funcionales
    ├── historias-de-usuario/
    ├── herramientas-y-tecnologias/
    ├── arquitectura-y-diseno/   arquitectura y diseño
    ├── capturas/
    └── casos-de-prueba/
```

## 10. Comandos

Los comandos para ejecutar y probar están en el [README](../../README.md#pruebas) y en la [guía para ejecutarlo](../como-ejecutar.md). Para el esquema de la base de datos:

| Para… | Comando |
|---|---|
| Crear una migración | `pnpm --filter backend db:migrate --name <nombre>` |

## 11. Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Prisma 7 | Ya no admite `url` dentro del schema, y el esquema del proyecto está escrito para Prisma 6 |
| TypeORM | Prisma ofrece migraciones y cliente tipado con menos configuración |
| API astronómica externa para la fase lunar | Evita depender de internet y de claves; la precisión de ±1 día basta para el calendario agrícola |
| Sesiones en el servidor | JWT se integra de forma más directa con una SPA |
| Almacenamiento de archivos en la nube | Innecesario para la evaluación; se usa un volumen local que se puede reemplazar por configuración (RNF-015) |
| Repositorios separados para frontend y backend | El monorepo permite compartir `@nexo/shared` y mantener un solo entorno |

