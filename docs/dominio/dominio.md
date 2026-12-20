# Estudio del dominio: huertos medicinales

Este documento resume lo que el equipo aprendió sobre los huertos medicinales antes de construir Hampi Yura, y cómo ese conocimiento se refleja en la aplicación. Responde al punto 3 de la asignación: estudiar los lineamientos del MSP e investigar información complementaria con apoyo de IA.

## Fuentes

1. Ministerio de Salud Pública del Ecuador, *Implementación de huertos medicinales en los establecimientos de salud del primer nivel de atención. Lineamientos*, 1.ª ed., Quito: Dirección Nacional de Salud Intercultural, 2017 (85 páginas).
2. Definición del proyecto «Huertos medicinales comunitarios», ISWD652 Calidad de Software, período 2026B.
3. Taller en clase con el cliente (preguntas del equipo sobre el alcance).
4. Investigación complementaria con IA generativa (Claude, de Anthropic): resúmenes de los lineamientos, cálculo de fases lunares y buenas prácticas de accesibilidad. El equipo contrastó cada dato con las fuentes 1 y 2 antes de usarlo.

## Qué dicen los lineamientos

Los lineamientos buscan un diálogo entre la medicina ancestral de los pueblos y nacionalidades y la medicina de los establecimientos de salud. El huerto es un trabajo de la comunidad, no solo del personal de salud, y se organiza en cuatro fases.

| Fase | Contenido principal |
| --- | --- |
| I. Planificación | Comité local, espacio físico, tipo de suelo y piso climático, espacio para bodega y para secado, asamblea de socialización y reparto de roles. |
| II. Preparatoria | Cercas de seguridad, abono natural, diseño del huerto, preparación de la tierra y selección de las plantas más usadas en el lugar. |
| III. Implementación | Técnicas y tipos de siembra, rituales, tiempos según la luna, señalética, cuidados, cosecha, limpieza, secado, etiquetado, caducidad, empacado y almacenaje. |
| IV. Abastecimiento y uso | Entrega de plantas frescas o secas, indicación por el personal de salud y réplica de la experiencia. |

### Reglas que tomamos de los lineamientos

- **Todo el trabajo de la tierra sigue las fases de la luna.** La preparación, el abonado, la siembra, los cuidados y la cosecha tienen su fase recomendada.
- **Preparación de la tierra:** se retira la maleza en un día soleado y en luna oscura (nueva), se esparce desmenuzada en vez de quemarla y se dejan 15 días para que se convierta en abono.
- **Siembra:** en cuarto creciente o luna llena, después del ritual a la salida del sol. Las técnicas son surcos, andenes o terrazas y camellones; los tipos, por semillas, estacas, esquejes o plántulas.
- **Señalética:** cada planta lleva nombre en idioma local, nombre común, nombre científico, familia, uso y un color: rojo si es caliente; verde o blanco si es fría o fresca.
- **Cuidados:** deshierbe, replante y aporque. No se fumiga con ningún producto.
- **Cosecha:** después del ritual de gratitud, cuando el sol ha secado el rocío. Hojas, flores y frutos en creciente o llena; semillas y raíces en menguante. Las plantas de ciclo corto están listas en unas 6 a 8 semanas.
- **Baño:** riego uno o dos días antes de la cosecha para limpiar las plantas.
- **Secado:** a la sombra. Las hojas, flores y raíces se secan sobre papel periódico y las plantas completas se cuelgan boca abajo.
- **Empacado y caducidad:** fundas herméticas de 100 gramos, en un lugar fresco y seco. Duran 12 meses en la Sierra y 6 meses en la Costa y la Amazonía.
- **Cercas:** viva, con material natural, con material reciclado, con material metálico o con material de construcción convencional.
- **Bodega:** debe ser segura, seca y con luz natural, para herramientas, semillas, abonos y plantas empacadas.

## Cómo se refleja en Hampi Yura

| Lineamiento | En la aplicación | Dónde |
| --- | --- | --- |
| Los 13 pasos del ciclo, en orden | El responsable registra cada paso después de hacerlo; el sistema muestra el que sigue con «cuándo» y «cómo» y marca como no cumplido el que se salta | `packages/shared/src/pasos.ts` (HU-044) |
| Cada actividad tiene su fase lunar | La app calcula la fase de cualquier fecha sin Internet, en Inicio dice qué conviene hacer hoy y en Saberes muestra el calendario del mes | `lunar.ts` (HU-017, HU-052) |
| Preparar la tierra en luna oscura; sembrar y cosechar hojas en creciente o llena | Fuera de fase, la app advierte y pide confirmar; si se sigue el calendario, suma un 10 % de puntos | `actividades.ts`, `gamificacion.ts` (HU-044, HU-045) |
| Ritual al amanecer, siembra desde las 8:00, cosecha después del rocío | Advertencias por hora en el registro del paso | `actividades.ts` |
| Técnicas y tipos de siembra; riego sin aspersor | Opciones obligatorias en el formulario; el aspersor no se acepta | HU-044 |
| Señalética roja para plantas calientes y verde o blanca para frías | El color se valida con la cualidad de la planta | `actividades.ts` |
| Baño dos días antes, secado de 10 a 15 días a la sombra, caducidad de hasta 12 meses | Validaciones del baño, el secado y el empaquetado con su etiqueta | HU-044, `Gestion.tsx` |
| Plantas calientes y frías, de ciclo corto o largo, del piso climático | Catálogo del MSP filtrado por la altitud del huerto, con nombres locales, usos, dosis, contraindicaciones y fuentes | HU-042, HU-043, HU-056 |
| Cercas, suelo, agua, abono y bodega | Datos operativos del huerto y bodega con sus tres espacios | HU-011 a HU-015 |
| El huerto es de la comunidad | Un responsable con cuenta registra a los voluntarios, sus horas y sus fotos; el MSP valida la evidencia | HU-040, HU-045 |
| Del huerto real al huerto virtual | Cada paso hace avanzar el dibujo de la planta; el huerto interactivo y el juego de `/jugar` enseñan el orden de los pasos | `huerto-virtual.ts`, `Juego.tsx` (HU-016, HU-054) |
| Saberes de cada territorio | Calendario andino (Raymikuna), horchata lojana, cualidad cálida y fresca y formas andinas de sembrar, con sus fuentes; interfaz en español, inglés y kichwa | `fuentes.ts` (HU-053, HU-056) |

## Decisiones que tomamos al estudiar el dominio

- **Advertir en lugar de prohibir.** Los lineamientos recomiendan, pero cada comunidad tiene su realidad. Por eso, hacer una actividad fuera de la fase recomendada no se bloquea: la app advierte, la persona confirma y solo pierde el bono.
- **Fase lunar calculada en la app.** El huerto puede estar en un lugar sin buena señal, así que la fase lunar no depende de un servicio externo.
- **Respeto por la diversidad cultural.** Los lineamientos piden investigar en cada territorio los nombres y colores de la señalética. Se usan los colores del mundo kichwa andino (rojo para caliente; verde o blanco para fresco), y los textos se escriben en un lenguaje sencillo.
- **Prácticas que la app no registra.** Los lineamientos incluyen indicaciones sobre quién puede trabajar en el huerto. La app no registra ese tipo de información personal, en línea con la protección de datos (HU-036).
