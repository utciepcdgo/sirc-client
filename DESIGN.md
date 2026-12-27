---
name: SIRC
description: Mesa de expedientes de candidaturas, alineada al sistema de sii-client
colors:
  background: 'oklch(1 0 0)'
  foreground: 'oklch(0.145 0 0)'
  primary: 'oklch(0.205 0 0)'
  muted-foreground: 'oklch(0.556 0 0)'
  border: 'oklch(0.922 0 0)'
  destructive: 'oklch(0.577 0.245 27.325)'
  information: 'oklch(0.49 0.17 253)'
  warning: 'oklch(0.48 0.13 76)'
  success: 'oklch(0.43 0.14 151)'
  accent: 'configurable (data-accent-color)'
typography:
  headline:
    fontFamily: 'Geist Variable, Arial, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: '-0.025em'
  metric:
    fontFamily: 'Geist Variable, Arial, sans-serif'
    fontSize: '2rem'
    fontWeight: 650
    lineHeight: 1
    letterSpacing: '-0.03em'
  body:
    fontFamily: 'Geist Variable, Arial, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Geist Variable, Arial, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: '0.04em'
rounded:
  sm: '6px'
  md: '8px'
  lg: '10px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.background}'
    rounded: '{rounded.lg}'
    height: '36px'
    padding: '8px 12px'
  card:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.lg}'
    padding: '16px'
  input:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.md}'
    height: '36px'
    padding: '8px 10px'
---

# Design System: SIRC

## Overview

**Creative North Star: "Expediente del ecosistema SII"**

SIRC es la cara externa del sistema; el lado interno del registro de candidaturas
vive dentro de `sii-client`. Para que ambos se sientan un solo producto, SIRC
adopta el sistema de diseño de `sii-client`: sus tokens de color, su shell de
sidebar colapsable, su radio de 10px y su carácter sobrio, preciso y confiable.

La base sigue siendo neutra —tinta sobre papel para el trabajo diario— pero el
color cumple funciones concretas: el rojo señala lo destructivo y peligroso, y un
acento configurable (compartido con SII) puede resaltar la acción y los datos.
La interfaz es plana, compacta y silenciosa; desaparece detrás de la tarea.

**Key Characteristics:**

- Neutro por defecto, con color funcional (peligro y acento), no decorativo.
- Familia visual directa de `sii-client`: mismos tokens, shell y radios.
- Compacto, con controles y foco claramente visibles.
- Estados redundantes mediante texto, icono y tratamiento de borde —nunca sólo color.

## Colors

La paleta y los tokens provienen de `sii-client` (variables OKLCH en
`src/styles.css`).

### Primary

- **Primary (tinta neutra):** acción primaria, texto principal y selección.

### Functional

- **Destructive (rojo):** acciones y estados peligrosos o irreversibles; siempre
  acompañado de texto e icono.
- **Information (azul):** contexto o condición relevante que no exige corrección.
- **Warning (ámbar):** bloqueo recuperable, atención o intervención pendiente.
- **Error (rojo):** condición inválida, indisponible o fallida.
- **Success (verde):** disponibilidad, validación o conclusión satisfactoria.
- **Accent (configurable):** vía `data-accent-color`, comparte el sistema de
  acento de SII para resaltar acción y series de datos.

### Neutral

- **Background / Card:** superficies de trabajo y controles.
- **Muted:** encabezados de tabla, estados deshabilitados y metadatos.
- **Border:** divisores, bordes y estructura de un píxel.
- **Input:** borde de campos e interruptores en reposo. Es más oscuro que Border
  porque identifica un control: 3:1 como mínimo sobre su fondo (WCAG 1.4.11).
- **Ring:** anillo y borde de foco, en color sólido y con 3:1 como mínimo.

Input y Ring difieren de `sii-client` mientras no se lleve allá el mismo ajuste.

**The Redundancy Rule.** El color nunca es la única señal: todo estado se
comunica también con texto, icono o borde, para contraste AA y daltonismo.

## Typography

**Display & Body Font:** Geist Variable (con Arial y sans-serif como respaldo).

**Character:** una sola familia de trabajo reduce ruido y mantiene continuidad
con el ecosistema SII. El contraste proviene de peso, tamaño y ritmo. El tamaño
base es configurable (`data-site-font-size`), igual que en SII.

### Hierarchy

- **Headline** (650, 1.5rem, 1.2): títulos de pantalla.
- **Metric** (650, 2rem, 1): conteos operativos aislados.
- **Title** (600, 1rem, 1.35): secciones y superficies.
- **Body** (400, 0.875rem, 1.5): contenido operativo.
- **Label** (600, 0.75rem, 0.04em): etiquetas breves y metadatos.

Folios, versiones, fechas y conteos usan cifras tabulares. No se usa serif ni
tipografía decorativa.

## Layout

El shell replica el de `sii-client`: un **sidebar colapsable a icono** a la
izquierda y un área `inset` con barra superior compacta (disparador del sidebar,
proceso activo y tema). El contenido dinámico **usa todo el ancho** del inset
(con 16–32px de padding), sobre una escala base de 4px; los formularios y tarjetas
acotan su propia medida donde conviene.

En móvil el sidebar se presenta como panel deslizable (sheet) y las columnas se
apilan. Las tablas conservan su ancho útil mediante desplazamiento horizontal.
En dispositivos de puntero grueso, botones, campos y selectores mantienen un
área táctil mínima de 44px.

### Inicio

El orden responde a tres preguntas: qué falta, qué sigue en trámite y cuándo
vence. Los pendientes van primero y solo el primero usa el botón primario. No se
muestran datos que no cambian una decisión, como la zona horaria o el número de
distritos.

### Lista de candidaturas

- Una fila por candidatura, con propietaria y suplente en la misma línea cuando
  hay ancho suficiente.
- Desde seis candidaturas se ofrecen búsqueda y filtro por estado de captura.
- El estado de una candidatura es el menos avanzado de sus integrantes: sin
  capturar < datos incompletos < datos completos. Cada candidatura con captura
  a cargo de la cuenta pertenece a un solo estado.
- Una fila abierta permanece visible aunque deje de cumplir el filtro, hasta que
  el filtro cambie.

## Elevation & Depth

El sistema es mayormente plano: la profundidad se comunica con fondos neutros,
reglas de un píxel y el contraste entre lienzo y papel. Igual que en SII, se
permite una sombra sutil sólo en superficies flotantes (popovers, menús, sidebar
flotante); nunca como decoración ambiental.

## Shapes

Los controles usan esquinas contenidas (radio base de 10px, campos de 8px). Las
superficies son rectangulares con borde fino; no hay píldoras decorativas ni
contenedores excesivamente redondeados.

## Components

### Buttons

- **Primary:** tinta sólida; reservado para la acción principal.
- **Secondary / Outline:** superficie con borde.
- **Ghost:** sin borde, para acciones de bajo énfasis.
- **Destructive:** reservado a acciones peligrosas, con texto e icono.
- **Focus:** anillo sólido de 3px en color Ring. Los componentes lo declaran con
  transparencia (`ring-ring/50`); `src/styles.css` la retira en una sola regla.
- **Touch:** altura mínima de 44px con puntero grueso; 36px en escritorio.

### Chips

Los estados usan `Badge`. Cambian relleno, borde e icono, y siempre incluyen una
etiqueta textual. Los tonos semánticos reutilizables son `information`,
`warning`, `error` y `success`; no se recrean con colores Tailwind locales.

### Cards / Containers

Superficie, borde fino, radio de 10px. El contenido evita tarjetas dentro de
tarjetas.

### Inputs / Fields

Superficie, borde neutro y radio de 8px. El foco usa borde y anillo. Los errores
usan icono, texto y borde reforzado; el rojo acompaña, no sustituye.

### Navigation

Sidebar colapsable con enlaces reales e iconos. El estado activo usa relleno de
`sidebar-accent` y peso semibold. En colapsado, cada enlace muestra tooltip; en
móvil, el sidebar es un panel deslizable con etiquetas visibles.

### User Menu

Al pie del sidebar, un avatar con menú desplegable (identidad de la persona y
cierre de sesión), como en `sii-client`.

### Marca (logotipos)

Los assets institucionales viven en `public/` y se usan igual que en
`sii-client`:

- **`logo.svg`** en la cabecera del sidebar (centrado, `w-3/5 max-w-16`,
  `dark:brightness-100`); colapsa a la abreviatura "SIRC".
- **`logo.png`** sobre la tarjeta en las pantallas de sesión (`AuthStage`), con
  `dark:brightness-[0.9] dark:invert`.
- **`bg_iepc_light.jpeg`** como panel lateral de la tarjeta de login en escritorio
  (oculto en móvil).

## Transiciones y movimiento

Las transiciones son **necesarias** y forman parte del sistema: comunican
continuidad entre páginas/secciones y el cambio de estado del shell, sin llamar
la atención sobre sí mismas. El movimiento sirve a la tarea (Operate), no la
adorna.

### Transición de página/sección (obligatoria)

Se usa **framer-motion (`motion`)**, la misma técnica que `sii-client`. Cada
cambio de ruta o sección anima la entrada del contenido del área principal con un
`motion.div` con `key` = ruta activa: **fade + leve ascenso de 8px**,
`transition={{ duration: 0.3, ease: 'easeOut' }}` (valores idénticos a los del
`Template` de SII). En las pantallas de sesión, `AuthStage` anima el logotipo y
la tarjeta como el login de SII.

- Solo anima `opacity` y `transform`: se compone en GPU, sin capturas ni
  congelamiento de la página, sin bloquear la interacción.
- Anima al cambiar de página o sección (cambia el pathname).
- **No** anima ante cambios de filtros o paginación (misma ruta, solo query),
  porque el `key` sigue al pathname.
- Solo transita el contenido; el shell (sidebar y barra superior) permanece
  estático.

> No se usa la **View Transitions API**: en páginas con mucho DOM (tablas)
> rasteriza y congela la vista por navegación, degradando el rendimiento. SII no
> la usa.

### Sidebar (mostrar/ocultar)

El sidebar anima su colapso/expansión (ancho, ~200ms `ease-linear`) y, en móvil,
se desliza como panel (sheet). Es el comportamiento nativo del componente, igual
que en `sii-client`; no se personaliza.

### Consideraciones

- **Técnica de SII.** `motion.div` declarativo con `initial`/`animate`; sin
  `AnimatePresence`/`exit` en las rutas, porque su salida real (crossfade con la
  vista previa) exigiría congelar el contexto del router (un `cloneDeep` por
  render) que reintroduciría el costo que evitamos. SII tampoco muestra la salida
  (su `template` se remonta), así que la entrada replica lo que se ve.
- **Reduced motion.** `<MotionConfig reducedMotion="user">` en la raíz respeta
  `prefers-reduced-motion` (framer-motion no lo hace por CSS): con movimiento
  reducido se conserva el fundido y se omite el desplazamiento.
- **Rendimiento primero.** Solo propiedades baratas (`opacity`, `transform`);
  nada que fuerce layout o rasterice la vista por navegación.
- **Disciplina.** Sin animaciones decorativas ni _stagger_ llamativo; duración
  corta y una sola curva. Si una animación no comunica un cambio de estado real,
  no va.

## Do's and Don'ts

### Do:

- **Do** priorizar estado, plazo y acción sobre explicación.
- **Do** mostrar el contexto compartido una sola vez. En listas y formularios,
  repetir el sujeto, la elección o el principio solo si distingue registros o
  cambia el alcance de una acción.
- **Do** usar el color de forma funcional (peligro, acento) y siempre redundante.
- **Do** usar espacio, peso y reglas para construir jerarquía.
- **Do** mantener estados completos de hover, foco, activo, deshabilitado y carga.
- **Do** mantener una acción primaria visible por pantalla.

### Don't:

- **Don't** usar color decorativo, gradientes o glassmorphism.
- **Don't** comunicar estado únicamente con color.
- **Don't** usar serif, titulares editoriales o texto didáctico.
- **Don't** convertir cada bloque de información en una tarjeta.
