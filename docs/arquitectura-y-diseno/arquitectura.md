# Arquitectura · Hampi Yura v2.0.0

Hampi Yura es el producto; Nexo es la empresa que lo desarrolla. Este documento describe la arquitectura **tal como está construida en v2.0.0** (con el modelo acordado con el MSP el 06/11/2026). Los diagramas también están como fuentes Mermaid en [`diagramas/`](diagramas/).

## 1. Visión general

**Arquitectura cliente-servidor desacoplada (SPA + API REST)**, con un monorepo pnpm de tres paquetes y despliegue en contenedores con Docker Compose.

| Paquete | Tecnología | Responsabilidad |
| --- | --- | --- |
| `apps/frontend` | React 19, Vite 7, Tailwind 4, React Router 7, Leaflet | Vista: parte pública, paneles por rol, idiomas e interacción |
| `apps/backend` | NestJS 11, Prisma 6, PostgreSQL 16 | Controlador y modelo: API REST bajo `/api`, autenticación, autorización, persistencia, correo y archivos |
| `packages/shared` (`@nexo/shared`) | TypeScript puro | Reglas de dominio que usan el frontend y el backend: 13 pasos, validaciones, puntos, niveles, misiones, ranking, fase lunar, catálogos y fuentes |

Principios de diseño:

1. **Las reglas del dominio viven en `@nexo/shared`.** El frontend las usa para avisar antes de enviar; el backend las vuelve a aplicar y es la autoridad.
2. **Error bloquea, advertencia se confirma.** Un dato inválido devuelve 400 con los errores por campo; una práctica fuera de lo recomendado (fase lunar, altitud, horario) devuelve 409 y el usuario decide si guarda.
3. **Los puntos solo existen después de la validación del MSP.** El responsable registra con evidencia; el técnico aprueba y, en una transacción, se crean los movimientos de puntos, los niveles y el ranking.
4. **Lo derivado se calcula al consultar.** El huerto virtual, el progreso de las misiones y el ranking normalizado no se guardan aparte, para que nunca se desincronicen.

## 2. Diagrama de contenedores

```mermaid
flowchart LR
    P["Público sin cuenta<br/>(invitado)"]
    R["Responsable del huerto"]
    T["Técnico del MSP"]
    A["Administrador técnico"]

    subgraph DOCKER["Docker Compose (red interna)"]
        FE["nexo-frontend<br/>React 19 + Tailwind 4<br/>:5173"]
        BE["nexo-backend<br/>NestJS 11, API REST<br/>:3000, prefijo /api"]
        DB[("nexo-db<br/>PostgreSQL 16<br/>:5432")]
        MAIL["nexo-mail<br/>Mailpit (SMTP de prueba)<br/>:1025 y bandeja :8025"]
        FS[/"Volumen uploads<br/>fotos y videos de evidencia"/]
    end

    SH["@nexo/shared<br/>enums y reglas de dominio"]
    OSM["OpenStreetMap<br/>mosaicos del mapa"]
    ELEV["Open-Meteo<br/>altitud por coordenadas"]

    P & R & T & A -->|HTTP| FE
    FE -->|"JSON + JWT"| BE
    FE -->|"mosaicos"| OSM
    FE -->|"solo latitud y longitud"| ELEV
    BE -->|"Prisma (SQL)"| DB
    BE -->|"SMTP: credenciales"| MAIL
    BE -->|"guarda y sirve /api/archivos"| FS
    FE -. usa .-> SH
    BE -. usa .-> SH
```

## 3. Backend: dominios y capas

El backend es un único `AppModule` de NestJS. Cada archivo de `apps/backend/src/` es un dominio con su **controlador** (rutas, DTO y guard de rol) y su **servicio** (reglas, transacciones y acceso a datos con `PrismaService`). Los controladores no acceden directamente a la base de datos.

| Archivo | Ruta base | Rol que lo usa | Responsabilidad | HU |
| --- | --- | --- | --- | --- |
| `auth.ts` | `/api/auth` | Todos con cuenta | Ingreso con JWT, `AuthGuard` con roles, cuenta activa y contraseña temporal | HU-002, HU-039 |
| `publico.ts` | `/api/publico` | Público | Solicitud de huerto, mapa, ficha, ranking, estadísticas y catálogo | HU-037, HU-048, HU-049 |
| `geografia.ts` | `/api/provincias` | Público | Provincias y parroquias | HU-010 |
| `huertos.ts` | `/api/huertos`, `/api/ciclos`, `/api/actividades` | `RESPONSABLE` | Datos del huerto, voluntarios, plantas, ciclos, actividades con archivos, bodega y producción | HU-011 a HU-015, HU-040 a HU-046, HU-055 |
| `msp.ts` | `/api/msp` | `TECNICO_MSP` | Solicitudes, evidencias, catálogo, niveles, registro centralizado | HU-038, HU-041, HU-043, HU-045, HU-050 |
| `admin.ts` | `/api/admin` | `ADMIN` | Estado del sistema, respaldo con `pg_dump` y cuentas de técnicos | HU-051 |
| `foro.ts` | `/api/foro` | Público lee; con cuenta publica; `TECNICO_MSP` modera | Aportes, respuestas, reglas, reportes y moderación | HU-008, HU-009 |
| `gamificacion.ts` | (servicio) | — | Acreditación de puntos, niveles, misiones, ranking y espejo digital | HU-016, HU-031, HU-032, HU-045, HU-047 |
| `correo.ts` | (servicio) | — | Envío SMTP de claves temporales y avisos | HU-038 |
| `archivos.ts` | `/api/archivos` | — | Validación de tipo, firma y tamaño, y almacenamiento de fotos y videos | HU-028 |
| `bitacora.ts` | `/api/msp/auditoria` | `TECNICO_MSP`, `ADMIN` | Decorador `@Bitacora` e interceptor que registran cada decisión, y consulta de la bitácora con filtros (RNF-010) | — |
| `errores.ts` | — | — | Mensajes de validación en español, uno por campo (RNF-002) | — |
| `paginacion.ts` | — | — | `?pagina` y `porPagina` de los listados que crecen (RNF-015) | — |
| `dto.ts` | — | — | DTO con `class-validator` | — |
| `app.module.ts` | `/api/salud` | — | Composición de la app y estado del servicio | — |

```mermaid
flowchart TB
    subgraph CTRL["Capa de controlador (rutas, DTO, AuthGuard)"]
        C1["AuthController"]
        C2["PublicoController"]
        C3["HuertosController"]
        C4["MspController"]
        C5["AdminController"]
        C6["ForoController"]
        C7["GeografiaController"]
    end
    subgraph SERV["Capa de servicio (reglas y transacciones)"]
        S1["AuthService"]
        S2["PublicoService"]
        S3["HuertosService"]
        S4["MspService"]
        S5["AdminService"]
        S6["ForoService"]
        G["GamificacionService"]
        M["CorreoService"]
    end
    SH["@nexo/shared<br/>reglas de dominio"]
    P["PrismaService"]
    DB[("PostgreSQL")]
    C1 --> S1
    C2 --> S2
    C3 --> S3
    C4 --> S4
    C5 --> S5
    C6 --> S6
    S3 --> G
    S4 --> G
    S4 --> M
    S5 --> M
    S2 & S3 & S4 & G -.-> SH
    S1 & S2 & S3 & S4 & S5 & S6 & G --> P
    P --> DB
```

**Deuda técnica conocida:** `huertos.ts` (751 líneas) y, en el frontend, `pages/Msp.tsx` (1.040 líneas) concentran varios dominios. El requisito RNF-011 pide separarlos en módulos con controlador y servicio propios en esta iteración.

## 4. Frontend

| Carpeta o archivo | Responsabilidad |
| --- | --- |
| `main.tsx` | Rutas: parte pública, `/login`, `/panel/*` con rutas por rol (`solo('RESPONSABLE', …)`) |
| `Layout.tsx` | Cabecera pública, menú del panel y pie con la marca Hampi Yura |
| `api.ts`, `sesion.tsx` | Cliente `fetch` con el token JWT y estado de la sesión |
| `idioma.tsx`, `traducciones.ts` | Español, inglés y kichwa; el diccionario se carga solo al cambiar de idioma |
| `ui.tsx`, `formulario.ts` | Componentes comunes (campos, diálogos, `BotonConfirmar`) y manejo de errores por campo |
| `Mapa.tsx`, `Luna.tsx`, `Juego.tsx` | Mapa con Leaflet y OpenStreetMap, fase lunar y huerto interactivo |
| `altitud.ts` | Altitud del punto con el servicio de elevación de Open-Meteo; si falla, se escribe a mano |
| `pages/` | Una página por grupo de pantallas: `Publico`, `Solicitar`, `Saberes`, `Jugar`, `Foro`, `Acceso`, `Panel`, `Ciclos`, `Registrar`, `Equipo`, `Gestion`, `Msp`, `Admin`, `Estaticas` |

Navegación por rol:

```mermaid
flowchart LR
    subgraph PUB["Parte pública (sin cuenta)"]
        P0["Portada"] --- P1["Mapa"] --- P2["Ficha del huerto<br/>y espejo digital"]
        P0 --- P3["Ranking"] --- P4["Estadísticas"]
        P0 --- P5["Plantas"] --- P6["Saberes y<br/>calendario lunar"]
        P0 --- P7["Foro"] --- P8["Solicitar huerto"]
    end
    L["/login"] --> CL["Cambio de clave<br/>(primer ingreso)"]
    CL --> RES & MSP & ADM
    subgraph RES["Responsable"]
        R0["Inicio: paso siguiente"] --- R1["Actividades"] --- R2["Registrar"]
        R0 --- R3["Voluntarios"] --- R4["Plantas"]
        R0 --- R5["Huerto virtual"] --- R6["Misiones y puntos"]
        R0 --- R7["Bodega"] --- R8["Producción"] --- R9["Datos del huerto"]
    end
    subgraph MSP["Técnico del MSP"]
        T0["Resumen"] --- T1["Solicitudes"] --- T2["Evidencias"]
        T0 --- T3["Catálogo"] --- T4["Niveles"]
        T0 --- T5["Registro de huertos"] --- T6["Moderación"]
        T0 --- T7["Bitácora"]
    end
    subgraph ADM["Administrador"]
        A0["Estado y respaldo"] --- A1["Cuentas"] --- A2["Bitácora"]
    end
    PUB --> L
```

## 5. Modelo de datos

El esquema completo está en `apps/backend/prisma/schema.prisma`, con cuatro migraciones (`20261105000000_inicial`, `20261109000000_modelo_msp`, `20261205000000_fuentes_plantas` y, sin publicar, `20261218000000_bitacora_y_novedades`, que agrega la tabla `bitacora` con su disparador de solo inserción y los campos del aviso de novedades en `huertos`).

```mermaid
erDiagram
    PROVINCIA ||--o{ PARROQUIA : contiene
    PARROQUIA ||--o{ HUERTO : ubica
    SOLICITUD_HUERTO |o--o| HUERTO : "origina"
    USUARIO ||--o{ HUERTO : "es responsable"
    HUERTO ||--o{ HISTORIAL_RESPONSABLE : registra
    HUERTO ||--o{ VOLUNTARIO_HUERTO : agrupa
    VOLUNTARIO ||--o{ VOLUNTARIO_HUERTO : participa
    VOLUNTARIO ||--o{ SOLICITUD_NIVEL : pide
    PLANTA ||--o{ HUERTO_PLANTA : "se elige en"
    HUERTO ||--o{ HUERTO_PLANTA : cultiva
    HUERTO ||--o{ CICLO : tiene
    PLANTA ||--o{ CICLO : "se cultiva en"
    CICLO ||--o{ ACTIVIDAD : "13 pasos"
    ACTIVIDAD ||--o{ PARTICIPACION : "horas por voluntario"
    VOLUNTARIO ||--o{ PARTICIPACION : trabaja
    ACTIVIDAD ||--o{ ARCHIVO_ACTIVIDAD : evidencia
    ACTIVIDAD ||--o| PAQUETE : genera
    VOLUNTARIO ||--o{ MOVIMIENTO_PUNTOS : acumula
    HUERTO ||--o{ MOVIMIENTO_PUNTOS : acumula
    HUERTO ||--o{ BODEGA_ITEM : guarda
    USUARIO ||--o{ APORTE : escribe

    USUARIO { uuid id PK
        string email
        enum rol
        bool debeCambiarClave
        bool activo }
    HUERTO { uuid id PK
        string nombre
        enum tipo
        enum_array subtipos
        int altitud
        int puntosTotales }
    VOLUNTARIO { uuid id PK
        string cedula
        enum nivel
        int horasValidadas
        int puntos }
    PLANTA { uuid id PK
        string nombreCientifico
        int altitudMin
        int altitudMax
        enum estado }
    CICLO { uuid id PK
        enum estado
        enum causaFracaso }
    ACTIVIDAD { uuid id PK
        enum tipo
        date fecha
        bool cumplida
        enum estadoEvidencia
        int intento
        int puntosOtorgados }
```

## 6. Flujo principal: registrar un paso y validar la evidencia

```mermaid
sequenceDiagram
    actor R as Responsable
    participant FE as Frontend (React)
    participant API as API (NestJS)
    participant DOM as Reglas (@nexo/shared)
    participant DB as PostgreSQL
    actor T as Técnico MSP

    R->>FE: Elige el paso que sigue, voluntarios, horas y fotos
    FE->>API: POST /api/ciclos/{id}/actividades (multipart)
    API->>API: AuthGuard: rol RESPONSABLE y huerto propio
    API->>DB: Lee ciclo, pasos previos y horas del día
    API->>DOM: puedeRegistrar() y validarActividad()
    alt Error (paso fuera de orden, más de 24 h, fecha futura)
        API-->>FE: 400 con los errores por campo
    else Advertencias (fase lunar, horario)
        API-->>FE: 409 con advertencias
        FE-->>R: Diálogo «¿Guardar de todas formas?»
        R->>FE: Confirma
        FE->>API: Reenvía con confirmarAdvertencias
    end
    API->>DB: Guarda actividad, participaciones y archivos (evidencia PENDIENTE)
    API-->>FE: 201, se muestra el paso siguiente
    T->>FE: Abre la bandeja de evidencias
    FE->>API: POST /api/msp/evidencias/{id}/aprobar
    API->>DB: BEGIN
    API->>DOM: puntosParticipacion() por voluntario
    API->>DB: Movimientos de puntos, niveles y ranking
    API->>DB: COMMIT
    API-->>FE: Puntos otorgados
    Note over T,API: Si rechaza con motivo, el responsable reenvía la evidencia (2.º intento al 50 %)
```

Flujo completo del huerto, de la solicitud a la producción:

```mermaid
flowchart TB
    subgraph ALTA["Alta del huerto"]
        direction LR
        A["Paso 1<br/>Una persona llena<br/>«Solicitar huerto»<br/>sin cuenta"] --> B{"Paso 2<br/>El técnico del MSP<br/>revisa"}
        B -->|Aprueba| C["Paso 3<br/>Se crea el huerto y<br/>llega un correo con<br/>la clave temporal"]
        C --> D["Paso 4<br/>El responsable ingresa<br/>y cambia la clave"]
        D --> E["Paso 5<br/>Registra voluntarios y<br/>elige plantas por altitud"]
        B -->|Rechaza con motivo| X["Solicitud archivada<br/>y aviso por correo"]
    end
    subgraph CICLO["Ciclo de cultivo y puntos"]
        direction LR
        F["Paso 6<br/>Registra cada paso en<br/>orden con voluntarios,<br/>horas y evidencia"] --> G{"Paso 7<br/>El técnico del MSP<br/>valida la evidencia"}
        G -->|Aprueba| I["Paso 8<br/>Puntos por hora, niveles,<br/>misiones y ranking"]
        I --> J["Paso 9<br/>Empaquetado:<br/>producción y<br/>ciclo completo"]
        J --> K["Paso 10<br/>El público ve mapa,<br/>ficha, ranking y<br/>estadísticas"]
        G -->|Rechaza| H["Segundo intento<br/>al 50 % de puntos"]
        H --> G
    end
    ALTA --> CICLO
```

## 7. Despliegue

Ambiente local y de evaluación con Docker Compose. Para el despliegue público se usa la misma imagen de cada servicio; el enlace se publica en el README cuando esté disponible.

```mermaid
flowchart TB
    subgraph HOST["Equipo con Docker Desktop"]
        subgraph NET["Red interna de Docker Compose (proyecto nexo-huertos)"]
            C1["nexo-frontend<br/>node:22-alpine, vite preview<br/>puerto 5173"]
            C2["nexo-backend<br/>node:22-alpine, NestJS + pg_dump<br/>puerto 3000"]
            C3["nexo-db<br/>postgres:16-alpine<br/>puerto 5432"]
            C4["nexo-mail<br/>axllent/mailpit<br/>puertos 1025 y 8025"]
        end
        V1[("volumen pgdata")]
        V2[("volumen uploads")]
    end
    NAV["Navegador"] -->|":5173"| C1
    NAV -->|":3000/api y /api/docs"| C2
    NAV -->|":8025 bandeja de correo"| C4
    C2 -->|"DATABASE_URL<br/>migraciones y seed al iniciar"| C3
    C2 -->|"SMTP_HOST:1025"| C4
    C3 --- V1
    C2 --- V2
```

## 8. Roles y permisos

Los voluntarios no tienen cuenta: los registra el responsable de su huerto. Todos los permisos se verifican en el servidor con `@Auth(rol)` y `AuthGuard`, que además rechaza cuentas desactivadas y obliga a cambiar la contraseña temporal.

| Funcionalidad | Público | Responsable | Técnico del MSP | Administrador |
| --- | :-: | :-: | :-: | :-: |
| Ver portada, mapa, ficha, ranking, estadísticas, plantas, saberes y juego (HU-048, HU-049, HU-052, HU-054) | ✔ | ✔ | ✔ | ✔ |
| Solicitar un huerto y aceptar el tratamiento de datos (HU-036, HU-037) | ✔ | | | |
| Leer el foro (HU-008) | ✔ | ✔ | ✔ | ✔ |
| Publicar, editar y reportar aportes (HU-008, HU-055) | | ✔ | ✔ | ✔ |
| Ingresar y cambiar la contraseña (HU-002, HU-039) | | ✔ | ✔ | ✔ |
| Datos del huerto, voluntarios, plantas, bodega y producción (HU-011 a HU-015, HU-040, HU-042) | | ✔ | | |
| Registrar pasos con evidencia y ver huerto virtual y misiones (HU-016, HU-031, HU-032, HU-044, HU-046) | | ✔ | | |
| Aprobar solicitudes, validar evidencias y aprobar niveles (HU-038, HU-041, HU-045) | | | ✔ | |
| Catálogo, registro centralizado y moderación (HU-009, HU-043, HU-050) | | | ✔ | |
| Estado, respaldo y cuentas de técnicos (HU-051) | | | | ✔ |

## 9. Decisiones de arquitectura

| # | Decisión | Motivo |
| --- | --- | --- |
| D1 | SPA + API REST desacoplada | Frontend y backend se desarrollan y prueban por separado |
| D2 | TypeScript en todo el proyecto | Tipos compartidos y menos errores de contrato entre capas |
| D3 | NestJS con controlador y servicio por dominio | Guards, DTO e inyección de dependencias integrados |
| D4 | Prisma 6 con PostgreSQL | Migraciones versionadas y cliente tipado; Prisma 7 no admite `url` en el schema |
| D5 | Reglas en `@nexo/shared` con pruebas | Una sola fuente de verdad para la interfaz y la API |
| D6 | Un endpoint y una tabla para los 13 pasos | Mismo flujo de validación, evidencia y puntos para todos los pasos |
| D7 | Fase lunar por algoritmo (1900–2100) | Sin dependencia de internet; precisión de ±1 día |
| D8 | JWT sin estado con guard de rol | Integración directa con la SPA y posibilidad de varias instancias de la API |
| D9 | Error bloquea, advertencia se confirma | Respeta los saberes ancestrales sin impedir el trabajo real |
| D10 | Puntos por hora, otorgados solo tras la validación del MSP | Acordado con el MSP; evita puntos por registros falsos |
| D11 | Libro de movimientos de puntos con totales en caché | Auditable y recalculable dentro de la misma transacción |
| D12 | Huerto virtual, misiones y ranking derivados | Nunca se desincronizan de lo registrado |
| D13 | Archivos en el volumen `uploads` con nombres aleatorios | Simple para v2.0.0; el almacenamiento se puede cambiar por configuración (RNF-015) |
| D14 | Mailpit como servidor de correo de prueba | Las claves temporales se ven en una bandeja local sin enviar correos reales. Al desplegar, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `SMTP_FROM` apuntan al correo real |
| D15 | Monorepo con pnpm y Docker Compose | Entorno reproducible para todo el equipo y para el CI |
