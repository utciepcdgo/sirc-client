# SIRC Client: plan de implementación frontend

**Fecha de corte:** 31 de julio de 2026  
**Proyecto:** `sirc-client`  
**Stack:** TanStack Start, React 19, TanStack Router, Query, Form y Table, shadcn/ui, T3 Env y Sentry  
**API única:** `sii_api`, bajo `/api/sirc/*`  
**Estado:** implementación en curso; contratos partido-responsable e independiente-responsable implementados

## 1. Objetivo

Construir el portal externo `sirc.appsiepcdurango.mx` para las personas
responsables de operar SIRC designadas por un partido político o acreditadas
para una candidatura independiente autorizada. El portal
debe permitir preparar, guardar, validar, presentar y dar seguimiento a
expedientes de candidaturas usando la autenticación, permisos, alcances,
estados y reglas de la API del SII.

El frontend debe guiar el trabajo y representar fielmente el estado del
expediente. No debe reproducir ni sustituir las reglas jurídicas, la
autorización o los cálculos de la API.

## 2. Fuentes revisadas

Este plan se construyó a partir de:

- `sii_api/docs/sirc-technical-implementation-plan.md`
- `sii_api/docs/sirc-frontend-implementation-spec.md`
- `sii_api/docs/sirc-phase-one-api-testing.md`
- `sii_api/docs/sirc-phase-two-api-testing.md`
- `sii_api/docs/sirc-phase-three-api-testing.md`
- `sii_api/docs/sirc-phase-four-api-testing.md`
- `sii_api/docs/sirc-phase-five-api-testing.md`
- `sii_api/docs/sirc-phase-six-a-api-testing.md`
- `sii_api/docs/sirc-phase-six-b-api-testing.md`

Para resolver contradicciones que afectan directamente al cliente también se
contrastaron las rutas, controladores y modelos actuales de `sii_api`. La
rectificación del contrato partido-responsable se aplicó coordinadamente en
ambos proyectos.

Orden de autoridad para la implementación:

1. Contrato efectivamente implementado por rutas, validadores y controladores.
2. Guía de pruebas de la fase correspondiente.
3. Especificación frontend general.
4. Plan técnico y ejemplos ilustrativos.

Las diferencias encontradas deben registrarse y resolverse antes de considerar
terminado el flujo afectado. Los cambios de backend pertenecen a `sii_api`; el
cliente solo implementa y documenta el contrato público resultante.

## 3. Alcance del portal externo

### Incluido

- Inicio de sesión SII mediante Sanctum, incluida la segunda etapa de 2FA.
- Consulta de `/api/auth/me` y `/api/sirc/context`.
- Selección del proceso y del sujeto de registro dentro del alcance asignado.
- Inicio con ventana de registro, tareas y estado operativo.
- Bandeja de solicitudes propias.
- Creación y edición de borradores.
- Captura de fórmulas y personas propietarias/suplentes.
- Formulario contextual y versionado por proceso.
- Resolución segura de identidad mediante CURP y clave de elector.
- Autoguardado con `lock_version`.
- Carga directa de documentos a S3 y confirmación ante la API.
- Prevalidación, navegación a incidencias y presentación formal.
- Comprobante en pantalla con folio, fecha y huella de los datos recibidos.
- Comprobante electrónico foliado en formato XLSX con las candidaturas y el
  inventario de anexos recibidos.
- Atención de requerimientos propios y carga de evidencia.
- Consulta de estados, resoluciones e historial de sustituciones.
- Apertura del borrador de reemplazo cuando una sustitución ya autorizada lo
  produzca y el contexto lo permita.

### Fuera de alcance

- Administración de procesos, geografía, elecciones, partidos políticos,
  alianzas o independientes.
- Alta o revocación de personas responsables de captura.
- Grupos de revisión, asignación de expedientes o revisión interna.
- Verificación humana de documentos o medidas compensatorias.
- Revelación de identidad sensible mediante step-up.
- Bloques de competitividad.
- Estadísticas globales.
- Generación, validación, publicación o exportación de listas aprobadas.
- Auditoría administrativa.
- Resultados electorales, PREP, cómputos, ganadores, Lista B o asignación de
  cargos.
- Una API separada en `apisirc.appsiepcdurango.mx`.

## 4. Decisiones rectoras

1. La API única es `https://apisii.appsiepcdurango.mx`.
2. La identidad y los permisos provienen de `/api/auth/me`.
3. Los procesos, partidos políticos, candidaturas independientes y
   demarcaciones accesibles provienen de
   `/api/sirc/context`.
4. Los guards del frontend mejoran navegación y UX; la API conserva toda la
   seguridad.
5. La sesión usa cookie HttpOnly y CSRF. No se usarán bearer tokens ni secretos
   de sesión en almacenamiento web.
6. El portal hará las peticiones autenticadas desde el navegador con
   `credentials: "include"`. No se añadirá un BFF por defecto.
7. Las vistas autenticadas no renderizarán datos privados en SSR. La frontera
   autenticada será client-first para evitar duplicar o reenviar de forma
   implícita cookies de Sanctum desde el servidor de TanStack Start.
8. TanStack Query será el único caché remoto.
9. TanStack Form será el motor de formularios; no se añadirá React Hook Form.
10. Zod validará contratos estructurales y datos de interfaz. Las reglas
    jurídicas seguirán perteneciendo a la API.
11. Los cambios de estado jurídicos usarán comandos explícitos, nunca
    mutaciones optimistas.
12. CURP, clave de elector, URLs firmadas, expedientes completos y respuestas
    de requerimiento no se persistirán en `localStorage`, IndexedDB ni cachés
    persistentes.
13. Las fechas y plazos se mostrarán con la zona horaria entregada por la API,
    normalmente `America/Mexico_City`; el navegador no recalculará plazos.
14. La lógica dependerá de códigos de dominio y rutas de validación, no de
    textos traducidos.

## 5. Estado actual de `sirc-client`

El portal ya cubre el recorrido desde la autenticación hasta la presentación de
una solicitud. El contrato vigente permite:

- consultar asignaciones de partido político o candidatura independiente;
- elegir únicamente sujetos publicados por `/api/sirc/context`;
- crear solicitudes partidistas con autoridad seleccionada;
- crear solicitudes independientes sin solicitar autoridad o demarcación, ya
  que la API las deriva de la acreditación;
- mostrar en la bandeja el partido, convenio o candidatura independiente
  correspondiente;
- leer en cada candidatura la referencia directa al convenio (`alliance_id`) y,
  en cada integrante, la asignación de siglado que determina su partido de
  origen (`alliance_nomination_assignment_id`);
- iniciar fórmulas únicamente en espacios disponibles o siglados al partido de
  la cuenta;
- integrar personas propietarias y suplentes, completar los cinco bloques de
  información y guardar cada avance editable en la API con `lock_version`;
- mostrar y cargar únicamente los documentos que corresponden a la solicitud,
  candidatura o persona capturada;
- consultar el resumen reducido de paridad y medidas compensatorias;
- prevalidar y presentar la solicitud con una llave de idempotencia;
- consultar después de la presentación el estado real, folio, fecha, cantidades
  y hash de integridad del envío.

La captura inicial de una persona se mantiene únicamente en memoria mientras el
formulario está abierto. CURP, clave de elector y los demás datos personales no
se escriben en `localStorage`, `sessionStorage` o IndexedDB. Al completar esa
integración, la información se guarda en la solicitud; los pasos posteriores se
persisten directamente en la API.

Permanece pendiente F4: consulta del expediente de revisión, atención de
requerimientos, resoluciones, línea de tiempo e historial de sustituciones.
También falta completar F5 con pruebas E2E contra la API real, endurecimiento de
sesión y archivos, scrubbing de Sentry y ensayo de despliegue.

Versiones resueltas relevantes:

| Paquete                  | Versión    |
| ------------------------ | ---------- |
| `@tanstack/react-start`  | `1.168.32` |
| `@tanstack/react-router` | `1.170.18` |
| `@tanstack/react-query`  | `5.101.4`  |
| `@tanstack/react-form`   | `1.33.2`   |
| `@tanstack/react-table`  | `8.21.3`   |
| `react`                  | `19.2.8`   |
| `zod`                    | `4.4.3`    |

shadcn/ui está configurado con Tailwind v4, base Base UI, estilo `base-nova`,
alias `#/` e iconos Lucide. Componentes instalados:

```text
button
input
label
select
slider
switch
textarea
```

La hoja global aplica la dirección monocromática vigente documentada en
`DESIGN.md`: tinta negra, papel blanco y grises neutros, con Geist como única
familia de trabajo. El shell autenticado prioriza legibilidad, estados y
evidencia sin tratamientos decorativos.

### Deuda de arranque a resolver en F0

- Revisar y retirar `verbatimModuleSyntax: true`; la guía vigente de TanStack
  Start advierte que puede provocar filtraciones entre bundles servidor y
  cliente.
- Cambiar idioma, metadatos y contenido del starter.
- Definir variables públicas tipadas para API y aplicación.
- Mover los paquetes de Devtools de uso exclusivo de desarrollo a
  `devDependencies` y conservar el stripping de producción del plugin Vite.
- Añadir boundaries de error, not-found y sesión vencida.
- Añadir las dependencias y scripts de pruebas acordados.
- Normalizar los componentes shadcn existentes con Prettier/ESLint antes de
  componer pantallas sobre ellos.

## 6. Dirección de producto e interfaz

### Persona, tarea y sensación

La persona usuaria es una de las responsables de operar SIRC designadas por un
partido político o acreditadas para una candidatura independiente. Trabaja con una ventana legal
limitada, expedientes extensos y documentos sensibles. Necesita saber qué falta,
qué se guardó, qué cambió y cuál es el siguiente acto permitido.

La interfaz debe sentirse institucional, serena y verificable: más cercana a
una mesa de control de expedientes que a un dashboard genérico.

### Exploración del dominio

- **Conceptos:** expediente, folio, fórmula, sujeto de registro, ventana legal,
  evidencia, prevalidación, requerimiento, resolución y trazabilidad.
- **Mundo visual:** papel oficial, tinta negra, reglas documentales, acuse y
  carpeta de expediente.
- **Firma del producto:** una **barra de integridad del expediente** persistente
  que reúna avance por fórmula, estado de autoguardado, bloqueos,
  documentación, ventana legal y siguiente acción.
- **Defaults rechazados:** tarjetas KPI genéricas como inicio; formulario
  monolítico; estados comunicados sólo por color; navegación que esconde el
  folio o el partido político activo.

### Reglas visuales iniciales

- Geist para trabajo, tablas, formularios y encabezados. No se usa una familia
  editorial o decorativa.
- Base espacial de 4 px y densidad media: compacta para operar, con áreas de
  toque de 44 px.
- Paleta estrictamente monocromática: negro, blanco y grises neutros. Los
  estados se distinguen mediante texto, icono, relleno y borde, nunca sólo por
  color.
- Jerarquía mediante tipografía, espacio, reglas y superficies planas; sin
  gradientes, transparencias o sombras ambientales.
- Números, folios, versiones y plazos con cifras tabulares.
- Estados siempre con texto e icono, además de un tratamiento de forma.
- Diseño de escritorio desde 1280 px y adaptación móvil mediante listas,
  paneles y pasos; no comprimir tablas hasta volverlas ilegibles.
- Respetar `prefers-reduced-motion`; no animar operaciones repetitivas.

## 7. Arquitectura objetivo

### 7.1 Frontera de ejecución

TanStack Start es isomórfico por defecto. Los loaders pueden ejecutarse en
servidor y navegador. Para este portal:

- login, 2FA y llamadas autenticadas a `apisii` se ejecutarán en el navegador;
- la rama privada del router se configurará sin SSR de datos sensibles;
- no se usarán `createServerFn` como proxy de Laravel salvo que una necesidad
  futura lo justifique y se diseñe explícitamente el reenvío seguro de sesión;
- Web Crypto, cookies CSRF y carga S3 se aislarán como capacidades de cliente;
- sólo variables `VITE_*` no secretas podrán llegar al bundle.

Variables propuestas:

```dotenv
VITE_API_URL=https://apisii.appsiepcdurango.mx
VITE_APP_URL=https://sirc.appsiepcdurango.mx
```

T3 Env debe validarlas como URL. `SENTRY_AUTH_TOKEN` permanece sólo del lado de
build/servidor y nunca recibe prefijo `VITE_`.

### 7.2 Estructura por característica

```text
src/
  components/
    ui/
  features/
    auth/
      api/
      components/
      hooks/
      schemas/
      types/
    sirc/
      api/
        client.ts
        context.api.ts
        lomkit.api.ts
        applications.api.ts
        people.api.ts
        documents.api.ts
        requirements.api.ts
        substitutions.api.ts
      components/
        shell/
        applications/
        editor/
        documents/
        requirements/
        shared/
      context/
      hooks/
      lib/
      schemas/
      types/
  integrations/
    tanstack-query/
  routes/
  workers/
    sha256.worker.ts
```

Las rutas sólo orquestan guards, validación de parámetros, precarga y layout.
Los contratos API, formularios y componentes viven en las características.

### 7.3 Rutas propuestas

```text
/login
/login/two-factor

/_portal                         layout protegido, sin segmento URL
  /                              inicio
  /solicitudes                      bandeja
  /solicitudes/nueva                creación
  /solicitudes/$applicationId       editor o detalle
  /requerimientos                bandeja propia
  /requerimientos/$requirementId respuesta y evidencia
  /candidaturas/$registrationId  estado, resolución e historial
```

El paso activo del editor, la fórmula y la persona seleccionadas deben usar
search params validados y compartir sólo IDs, nunca datos personales. Ejemplo
conceptual:

```text
/solicitudes/72?paso=documentos&registro=190&miembro=301
```

Los strings internos de `createFileRoute()` quedan a cargo del generador de
TanStack Router; no se editarán manualmente.

## 8. Cliente HTTP, sesión y errores

### 8.1 Cliente único

Crear un helper equivalente al `apiRequest()` documentado para `sii-client`:

- URL base tipada.
- `credentials: "include"`.
- `Accept: application/json`.
- inicialización de `GET /sanctum/csrf-cookie`;
- lectura y decodificación completa de `XSRF-TOKEN`;
- `X-XSRF-TOKEN` en métodos inseguros, incluidos los `POST /search`;
- JSON y `FormData` sin mezclar encabezados;
- soporte de `Idempotency-Key`;
- `AbortSignal`;
- respuesta vacía/204;
- `ApiError` con `status`, `code`, `message`, `details`, `errors` y `trace_id`.

El navegador aporta `Origin` y `Referer`; el código no intentará falsificarlos.

Para un `419`, el helper podrá refrescar CSRF y repetir una sola vez. No repetirá
automáticamente comandos con resultado incierto salvo que conserven la misma
llave de idempotencia.

### 8.2 Flujo de autenticación

1. `GET /sanctum/csrf-cookie`.
2. `POST /api/auth/login`.
3. Si `requires_two_factor=true`, mostrar el reto.
4. `POST /api/auth/two-factor/challenge` con `code` o `recovery_code`.
5. `GET /api/auth/me`.
6. `GET /api/sirc/context`.

El logout usa `POST /api/auth/logout` y después limpia únicamente el estado y
caché en memoria del cliente.

### 8.3 Guard y permisos

Un layout pathless protegido ejecutará la comprobación antes de renderizar las
rutas hijas y conservará un `redirect` local sanitizado para volver después del
login.

Permisos externos principales:

```text
sirc-access
sirc-candidacy-view
sirc-candidacy-create
sirc-candidacy-edit
sirc-candidacy-submit
sirc-requirement-respond
```

`sirc-substitution-manage` no se asumirá para el operador externo. El portal
puede consultar historia y editar un borrador de reemplazo ya creado, pero sólo
mostrará un comando de creación si `/api/auth/me`, el alcance y el contrato
vigente lo autorizan.

## 9. Estado remoto con TanStack Query

Factoría inicial:

```ts
;['auth', 'me'][('sirc', 'context')][
  ('sirc', 'applications', normalizedFilters)
][('sirc', 'application', applicationId)][
  ('sirc', 'form-schema', normalizedContext)
][('sirc', 'prevalidation', applicationId, lockVersion)][
  ('sirc', 'requirements', normalizedFilters)
][('sirc', 'requirement', requirementId)][('sirc', 'dossier', registrationId)][
  ('sirc', 'substitutions', registrationId)
]
```

Reglas:

- query keys inmutables y filtros ordenados;
- bandejas paginadas en servidor;
- filtros de bandejas en search params;
- `staleTime` explícito por tipo de dato;
- sin persistencia de Query Client;
- no precargar más de un expediente privado;
- cancelar peticiones al cambiar de ruta;
- invalidaciones dirigidas después de mutaciones;
- no usar actualizaciones optimistas en presentación, respuesta de
  requerimiento, sustitución o cualquier resolución.

## 10. Editor de candidaturas

### 10.1 Modelo

TanStack Form administrará el agregado editable. El frontend separará:

- solicitud;
- candidaturas o fórmulas;
- persona propietaria;
- persona suplente;
- detalles de participación;
- medidas compensatorias;
- documentos.

La identidad se resuelve primero en
`POST /api/sirc/candidate-people/resolve`. Después de recibir `person.id`, CURP
y clave de elector se eliminan del estado del formulario y sólo se conserva la
representación enmascarada devuelta por la API.

### 10.2 Esquema contextual

Antes de construir los campos de una persona se consulta:

```text
GET /api/sirc/processes/{process}/form-schema
```

La query key debe incluir sujeto de registro, elección, modalidad, cargo,
demarcación y rol. Cuando cambie `schema_version`:

1. detener autoguardado;
2. volver a consultar el esquema;
3. reconciliar los campos aún compatibles;
4. avisar qué cambió;
5. exigir revisión antes de continuar.

La UI puede aplicar formato, required y validaciones estructurales descritas por
el esquema. La API conserva la evaluación jurídica final.

La capa de datos implementada normaliza estos parámetros y valida la respuesta
antes de exponerla al editor. El `PATCH` valida localmente su estructura y exige
`lock_version >= 1`; una respuesta `DRAFT_VERSION_CONFLICT` expone
`current_lock_version` sin convertirla en una actualización optimista.

**Dependencia detectada antes de construir la interfaz:** `/api/sirc/context`
entrega al responsable los renglones de siglado visibles, pero el comando de
actualización del borrador todavía no contrasta cada cargo, posición y rol con
`alliance_nomination_assignments`. La UI podrá restringir opciones, pero esa
restricción no sustituye una validación de integridad en la API. Debe cerrarse
este punto antes de habilitar captura editable para convenios.

### 10.3 Pasos

1. Elección, modalidad, cargo y demarcación.
2. Siglado o Lista A cuando aplique.
3. Persona propietaria.
4. Persona suplente.
5. Domicilio y residencia.
6. Elección consecutiva.
7. Medidas compensatorias.
8. Documentos.
9. Revisión y presentación.

Cada paso debe mostrar completo, incompleto, con advertencias o con bloqueos.
Cambiar de paso fuerza el último guardado válido.

### 10.4 Autoguardado

- debounce inicial de 1,000 ms dentro del rango documentado de 800–1,500 ms;
- un solo guardado en vuelo;
- conservar la versión más reciente pendiente mientras haya una petición;
- enviar el agregado completo y el `lock_version`;
- reconciliar los IDs y el nuevo `lock_version` de la respuesta;
- estados estables: `Sin cambios`, `Guardando`, `Guardado`, `Sin conexión` y
  `Conflicto`;
- en `DRAFT_VERSION_CONFLICT`, detener la cola y abrir conciliación; nunca
  sobrescribir en silencio;
- no guardar el expediente en almacenamiento local.

## 11. Documentos

Flujo único:

1. Validar extensión, MIME y tamaño contra `form-schema`.
2. Calcular SHA-256 en Web Crypto, preferentemente en Web Worker.
3. `POST /api/sirc/documents/uploads/initiate`.
4. `PUT` directo a `upload.url` con el archivo y exactamente los headers
   devueltos.
5. No enviar cookies ni CSRF a S3.
6. `POST /api/sirc/documents/{document}/confirm`.
7. Mostrar `ready` sólo después de la confirmación.

La UI debe manejar progreso, cancelación, expiración de URL, mismatch de
integridad y reintento desde el inicio. La URL firmada sólo vive en la operación
en memoria.

## 12. Prevalidación y presentación

### Prevalidación

`POST /api/sirc/applications/{id}/prevalidate` devuelve incidencias con `code` y
`path`. La interfaz debe:

- agrupar por fórmula, persona y sección;
- permitir navegar y enfocar el control;
- anunciar el resumen de forma accesible;
- conservar mensajes para la persona, pero decidir acciones por `code`;
- reemplazar el `lock_version` con el recibido.

### Presentación

Secuencia:

1. forzar el último autoguardado;
2. ejecutar prevalidación;
3. mostrar resumen y declaración de envío;
4. crear una llave UUID para esa intención;
5. ejecutar una sola vez
   `POST /api/sirc/applications/{id}/submit`;
6. conservar la llave durante timeouts o resultado incierto;
7. mostrar folio, fecha, estado, huella de los datos y versión;
8. consultar el comprobante electrónico generado por la API;
9. permitir generar nuevamente el archivo si su preparación falló, sin volver
   a presentar la solicitud;
10. distinguir la huella de los datos presentados de la huella del XLSX;
11. cambiar el expediente a sólo lectura.

El controlador actual de `sii_api` acepta `Idempotency-Key` y **no recibe
cuerpo**. No se enviarán `expected_version` ni `confirmation` mientras ese
contrato no cambie de forma explícita y documentada.

El comprobante electrónico se consulta en
`GET /api/sirc/applications/{id}/receipt`. La generación o recuperación usa
`POST /api/sirc/applications/{id}/receipt`, y la descarga autorizada obtiene una
URL temporal desde `GET /api/sirc/applications/{id}/receipt/download`.

## 13. Requerimientos y seguimiento

- Bandeja paginada con estado, asunto, instancia, candidatura y
  `response_due_at`.
- Plazo mostrado en la zona horaria de la API.
- Detalle con motivo, fundamento, reglas, documentos y estado.
- Carga de evidencia con el mismo flujo S3.
- Respuesta mediante
  `POST /api/sirc/requirements/{id}/responses` y llave de idempotencia.
- El frontend no ofrece aceptar o rechazar respuestas; son actos internos.
- Después de responder, invalidar requerimientos, solicitud, dossier y
  notificaciones relacionadas.
- El detalle de candidatura debe mostrar resolución e historia sin intentar
  revelar CURP, clave de elector o documentos fuera del permiso.

## 14. Componentes

Antes de componer cada pantalla se consultará el inventario local y la
documentación de shadcn. Incorporaciones probables, sólo cuando una solicitud las
necesite:

```text
field
input-group
checkbox
radio-group
toggle-group
card
badge
alert
progress
skeleton
spinner
empty
table
pagination
tabs
accordion
collapsible
breadcrumb
dropdown-menu
dialog
alert-dialog
popover
tooltip
sheet
scroll-area
sonner
```

Reglas:

- formularios con `FieldGroup` y `Field`;
- diálogos y sheets siempre con título accesible;
- `Alert` para avisos, `Empty` para vacíos, `Skeleton` para carga y `Badge`
  para estados;
- componentes instalados antes de importarlos;
- tokens semánticos, sin colores crudos en las vistas;
- `gap-*` para espaciado; no `space-*`;
- iconos Lucide mediante `data-icon` dentro de botones.

## 15. Entregas de implementación

### F0. Contrato y cimientos

**Trabajo**

- Sanear starter, metadatos, idioma y configuración de build.
- Definir T3 Env para API/app.
- Implementar cliente HTTP, CSRF, errores e idempotencia.
- Implementar login, 2FA, `/auth/me`, logout y contexto SIRC.
- Crear layout protegido client-first y guards de permisos/alcance.
- Definir tipos, schemas Zod y query keys.
- Configurar pruebas unitarias, de componentes y E2E.
- Definir tokens y shell visual del portal.
- Verificar CORS, Sanctum stateful domains y cookie compartida sin cambiar la
  API desde este proyecto.

**Aceptación**

- Un operador real inicia sesión, completa 2FA si aplica, ve sólo su partido o
  candidatura independiente asignada y cierra sesión.
- `401`, `403` y `419` tienen comportamientos distintos.
- No hay tokens o payloads privados en storage o logs.

### F1. Inicio, bandeja y creación

**Trabajo**

- Inicio con sujeto de registro, proceso, ventana, tareas y acciones permitidas.
- Bandeja de solicitudes con TanStack Table y paginación Lomkit.
- Filtros en URL.
- Estados sin datos, sin coincidencias, sin alcance y error.
- Creación partidista con autoridad competente y creación independiente con
  autoridad derivada de la demarcación acreditada.
- Resumen del alcance de siglado aprobado, filtrado al partido de la cuenta.
- Ruta del editor y barra de integridad.

**Aceptación**

- El operador sólo consulta solicitudes propias.
- Puede crear un borrador y abrir su URL.
- La UI bloquea una nueva captura cuando el proceso o el sujeto asignado no lo permite.

### F2. Editor dinámico y autoguardado

**Trabajo**

- Consumir y versionar `form-schema`.
- Implementar gestor de fórmulas.
- Resolver identidad y limpiar valores sensibles.
- Capturar propietaria, suplente, residencia, declaraciones, elección
  consecutiva y medidas.
- Habilitar cada espacio de captura por elección, demarcación, cargo, posición y
  carácter conforme a `nomination_assignments`; `-` se interpreta como el mismo
  partido del propietario, no como un valor persistente.
- Implementar autoguardado serializado y conciliación de conflicto.
- Cubrir la matriz de modalidades para partido político y candidatura independiente.

**Aceptación**

- Se puede reanudar un borrador y guardar desde todos los pasos.
- Dos pestañas no se sobrescriben silenciosamente.
- Partido político e independiente reciben únicamente campos válidos para su
  contexto; la alianza conserva su función de convenio y siglado, no de cuenta.
- Una cuenta partidista sólo edita los espacios asignados a su partido y puede
  consultar el resto de la fórmula como contexto de sólo lectura.

### F3. Documentos y presentación

**Trabajo**

- Worker SHA-256.
- Flujo initiate/PUT/confirm.
- Gestión de documentos por owner.
- Prevalidación y navegación por `path`.
- Resumen final e idempotencia de presentación.
- Comprobante y modo de sólo lectura.

**Aceptación**

- Un archivo alterado no llega a `ready`.
- Un expediente inválido navega a sus bloqueos.
- Un reintento incierto con la misma llave no duplica la presentación.

### F4. Requerimientos y seguimiento

**Trabajo**

- Bandeja y detalle de requerimientos.
- Evidencia documental y respuesta idempotente.
- Estado de candidatura, resolución y timeline.
- Historial de sustituciones.
- Apertura del `replacement_application_id` con el mismo editor cuando exista.

**Aceptación**

- El operador atiende un requerimiento vigente sin acceder a datos ajenos.
- Un requerimiento vencido o ya resuelto es de sólo lectura.
- Las fechas mostradas coinciden con `response_due_at` y `timezone`.

### F5. Endurecimiento

**Trabajo**

- Accesibilidad por teclado, lector de pantalla y foco.
- Responsive en escritorio, tablet y móvil.
- Pruebas de sesión vencida, suspensión, CSRF, CORS y multi-tab.
- Pruebas de carga para formularios y archivos permitidos.
- Sentry con scrubbing de PII, cookies, CSRF, step-up, cuerpos y URLs firmadas.
- Devtools fuera del build de producción.
- Ensayo de despliegue, recuperación y ventana de registro.

**Aceptación**

- Los flujos críticos pasan E2E contra la API real de pruebas.
- No aparecen CURP, clave de elector, cookies, documentos ni URLs firmadas en
  Sentry, consola, storage o HTML SSR.
- El build, TypeScript, ESLint y pruebas son verdes.

## 16. Estrategia de pruebas

### Unitarias

- decodificación de CSRF y reintento único de 419;
- normalización de query keys;
- sanitización del redirect de login;
- matriz permiso/estado/acción;
- mapeo de `ApiError` y códigos de dominio;
- cola de autoguardado;
- idempotency key lifecycle;
- navegación de incidencias por `path`;
- formato de fechas con zona horaria;
- payloads por modalidad.

### Componentes

- login y 2FA;
- access boundary;
- barra de integridad;
- editor con esquema cambiante;
- conflicto de versión;
- carga/confirmación de documento;
- prevalidación;
- estados loading/empty/error/denied;
- respuesta de requerimiento.

### E2E

1. Login Sanctum y 2FA.
2. Contexto limitado al partido o candidatura independiente asignada.
3. Crear y reabrir borrador.
4. Guardar desde varias secciones.
5. Resolver identidad sin persistir CURP/clave.
6. Subir y confirmar documentos.
7. Prevalidar y presentar.
8. Reintentar presentación sin duplicar.
9. Responder requerimiento.
10. Perder acceso al suspender la cuenta.
11. Conflicto entre dos pestañas.
12. Navegación completa con teclado.

MSW puede usarse para pruebas unitarias y de componentes. La aceptación de cada
entrega exige además pruebas de contrato/E2E contra un entorno real de API con
datos controlados; no se considerará terminado un flujo que sólo funcione con
mocks.

## 17. Seguridad y observabilidad

- Lista explícita de headers censurados:
  `Cookie`, `Set-Cookie`, `X-XSRF-TOKEN`, `X-SIRC-STEP-UP` y
  `Authorization`.
- No capturar cuerpos de identity resolve, draft, documentos o requerimientos.
- No enviar nombres de archivos ni parámetros sensibles como breadcrumbs de
  Sentry.
- `trace_id` de la API sí puede registrarse para correlación.
- Borrar caché de usuario y SIRC al cerrar sesión o recibir suspensión.
- No usar `localStorage` para proceso como fuente de autorización; si se
  recuerda una preferencia visual, debe revalidarse contra contexto.
- No precargar dossiers o URLs firmadas.
- No registrar eventos de analítica a nivel de campo.

## 18. Gates y discrepancias detectadas

### G1. Rehidratación completa de borradores

La documentación exige recuperar el borrador desde otro equipo. Sin embargo:

- `/api/sirc/applications/search` expone sólo campos de la solicitud;
- `/api/sirc/registrations/search` expone sólo campos de candidatura;
- ambos Resources declaran `relations(): []`;
- no existe una ruta dedicada para obtener el agregado completo de una solicitud
  en borrador;
- `PATCH /applications/{id}/draft` sí devuelve el agregado completo, pero sólo
  después de una mutación;
- `/registrations/{id}/dossier` está orientado a una candidatura y no resuelve
  una solicitud nueva sin registros.

**Impacto:** no puede cumplirse de forma segura la reanudación tras recarga,
cierre del navegador u otro equipo.

**Decisión de plan:** F0 y F1 pueden iniciar. F2 no se considera completa hasta
que exista un read-model documentado del agregado o se confirme un contrato
equivalente. Este documento no propone modificar `sii_api`; registra la
dependencia.

### G2. Fórmula compartida entre partidos integrantes

La matriz de siglado puede asignar propietario y suplente de una misma fórmula
a partidos distintos. El contrato actual conserva la solicitud como agregado
exclusivo de un solo partido y la API sólo permite que esa cuenta escriba sus
propios caracteres. Por tanto, aún no existe una escritura colaborativa sobre
una candidatura canónica ni un mecanismo que consolide las aportaciones sin
duplicar la fórmula.

**Impacto:** el cliente puede mostrar el resto del siglado como contexto de sólo
lectura, pero no debe simular una fórmula completa ni permitir su presentación
hasta que la API defina el expediente compartido, permisos por integrante y
control de concurrencia. La revisión por partido de origen también depende de
este contrato; no se crearán equipos especiales para alianzas.

**Decisión de plan:** mantener `Alliance` como convenio, nunca como partido;
usar `alliance_id` en la candidatura y
`alliance_nomination_assignment_id` en cada integrante. Antes de concluir F2 se
debe implementar el agregado colaborativo que permita a cada partido editar
únicamente su integrante y consultar la fórmula consolidada.

### G3. Contrato de presentación

La especificación general propone `expected_version` y `confirmation`, mientras
que la guía de fase 3 y el controlador actual no aceptan cuerpo.

**Contrato adoptado:** `POST /applications/{id}/submit` con
`Idempotency-Key`, sin body.

### G4. HTTP de ventana cerrada

El plan técnico general lo ejemplifica como `409`, pero la fase 3 y la Action
actual responden `403 REGISTRATION_WINDOW_CLOSED`.

**Contrato adoptado:** decidir por `code`; tratar el status actual como `403`.

### G5. Especificación escrita para Next.js

La especificación general del portal externo menciona Next.js y variables
`NEXT_PUBLIC_*`.

**Adaptación:** usar rutas y fronteras de ejecución de TanStack Start y
variables públicas `VITE_*`, sin alterar endpoints ni semántica HTTP.

### G6. Notificaciones

Los documentos indican reutilizar el canal global de SII, pero no detallan en
los archivos `sirc-*` el contrato de lectura del centro de notificaciones para
este cliente.

**Decisión:** no inventar endpoints. F1 mostrará tareas derivadas de solicitudes y
requerimientos; la vista de notificaciones se añade cuando se confirme el
contrato global existente.

## 19. Checklist previo a producción

Fuera de este repositorio, el entorno debe confirmar:

- `sirc.appsiepcdurango.mx` en CORS con origen exacto;
- dominio stateful de Sanctum;
- cookie segura y compartida para los subdominios requeridos;
- CSRF funcional desde el navegador real;
- CORS del bucket S3 para el origen del portal y headers prefirmados;
- worker/colas para notificaciones y exportaciones que afecten seguimiento;
- scheduler para ventanas y vencimientos;
- llaves y secretos SIRC estables;
- reglas y fundamentos jurídicos definitivos o claramente versionados.

El frontend no debe compensar una configuración faltante relajando seguridad,
guardando tokens o proxyficando credenciales sin diseño.

## 20. Primer lote ejecutable

El inicio recomendado, sin depender todavía del gate G1, es:

1. Sanear el starter y validar build/lint.
2. Configurar T3 Env para `VITE_API_URL` y `VITE_APP_URL`.
3. Implementar `ApiError`, CSRF y el cliente HTTP único.
4. Implementar login, 2FA, `/auth/me`, logout y `/api/sirc/context`.
5. Crear el layout protegido y el shell del portal.
6. Construir inicio y bandeja de solicitudes reales.
7. Implementar creación de solicitud.
8. Ejecutar un smoke test real de cookies, CSRF, CORS y alcance.
9. Cerrar el contrato de lectura del borrador antes de desarrollar la
   reanudación completa del editor.

Este lote entrega una base funcional conectada a la API, valida la topología
real y reduce el riesgo antes de abordar el formulario jurídico extenso.

## 21. Definición de terminado por entrega

Una entrega sólo se cierra cuando:

- usa la API real y no deja mocks en producción;
- respeta permiso, alcance, estado y ventana;
- maneja `401`, `403`, `419`, `422` y `409`;
- tiene loading, empty, error, denied y success;
- invalida las queries correctas;
- conserva la idempotencia durante incertidumbre;
- no persiste datos sensibles;
- funciona por teclado y con foco predecible;
- pasa TypeScript, ESLint, formato, pruebas y build;
- se verifica con una cuenta responsable de partido y una cuenta responsable
  de candidatura independiente;
- queda documentado cualquier contrato todavía provisional.

## 22. Refactorización de captura de candidaturas (5 de agosto de 2026)

La captura individual se organiza en cinco bloques estables, distribuidos en
dos momentos: la integración inicial de la persona y la edición completa de su
expediente dentro de la solicitud en borrador.

1. **Información general:** primer apellido, segundo apellido, nombre(s),
   ocupación, CURP y sexo.
2. **Fecha y lugar de nacimiento:** país, entidad, municipio y fecha.
3. **Credencial para votar:** clave de elector y, opcionalmente, CIC, OCR,
   sección y año de emisión.
4. **Residencia:** entidad, municipio, calle, colonia o localidad, números
   exterior e interior y fecha de inicio. El tiempo de residencia se calcula a
   la fecha de la elección y no se captura por duplicado.
5. **Candidatura:** postulación, carácter, medida compensatoria, género cuando
   la medida sea Diversidad Sexual, sobrenombre sólo para la persona
   propietaria y periodo de elección consecutiva.

La postulación y el carácter se muestran como contexto de sólo lectura. Sus
valores provienen de la fórmula, el siglado y la solicitud; el formulario no
puede contradecir esas fuentes.

### Contrato resultante

- `POST /api/sirc/candidate-people/resolve` integra una identidad con
  `given_names` y `birth_country_id`.
- `PATCH /api/sirc/candidate-people/{person}` corrige la identidad únicamente
  desde una solicitud editable que ya contenga a la persona.
- `POST /api/sirc/countries/search` expone el catálogo de países de sólo
  lectura mediante Lomkit.
- `GET /api/sirc/processes/{process}/form-schema` entrega categorías de medidas,
  la marca `requires_gender_detail` y el catálogo de géneros.
- CURP y clave de elector se validan estructuralmente; la fecha contenida en la
  CURP debe coincidir con la fecha de nacimiento.
- CIC, OCR, sección y año de emisión son opcionales. Los identificadores
  sensibles no se devuelven al cliente y dejarlos vacíos durante una edición no
  sustituye sus valores existentes.
- Los textos capturados se normalizan a mayúsculas tanto en el cliente como en
  la API.

### Datos iniciales y despliegue

La migración crea los catálogos y conserva MÉXICO como valor mínimo para la
conversión de registros existentes. `CountriesSeeder`, incluido al inicio de
`SircFoundationSeeder`, carga de forma idempotente los 249 países del catálogo
entregado. Después de migrar un entorno debe ejecutarse el seeder fundacional
para publicar el catálogo completo.

## 23. Expediente individual y atención de requerimientos (15 de agosto de 2026)

Cada candidatura presentada cuenta con una vista de consulta propia en
`/solicitudes/{solicitud}/candidaturas/{candidatura}`. Esta vista no sustituye
al editor del borrador: reúne lo que ya fue enviado, el estado actual de la
candidatura, sus documentos y los acontecimientos posteriores a la
presentación.

La información se organiza con este orden de importancia:

1. requerimiento que necesita atención y su fecha límite;
2. candidatura, personas integrantes y documentos recibidos;
3. requerimientos anteriores, respuestas y resolución;
4. línea de tiempo del expediente.

La persona responsable puede responder un requerimiento abierto con una
explicación y seleccionar documentos que ya pertenecen a la candidatura. Si
necesita agregar un documento, puede cargarlo desde la misma vista y después
incorporarlo a la respuesta. El cliente no permite enviar una respuesta vacía,
duplicar documentos ni responder después del plazo; la API conserva la
autoridad final sobre permisos, estado y vigencia.

El expediente que ve una persona responsable no incluye notas internas,
conclusiones de identidad, evaluaciones de reglas ni etapas internas de
revisión. Esa información sólo se entrega a personal autorizado del Instituto.
La línea de tiempo externa sí explica, con lenguaje directo, cuándo se presentó
la candidatura, cuándo se emitió o contestó un requerimiento y cuál fue su
resolución.

### Contratos consumidos

- `GET /api/sirc/registrations/{candidatura}/dossier` obtiene el expediente y
  las capacidades vigentes de la cuenta.
- `POST /api/sirc/requirements/{requerimiento}/responses` envía la explicación
  y los documentos seleccionados con una clave de idempotencia.
- `POST /api/sirc/documents` permite adjuntar documentación adicional a una
  candidatura presentada cuando existe un requerimiento pendiente.
- `GET /api/sirc/documents/{documento}/download` conserva la descarga privada y
  autorizada de cada archivo.

Después de responder, se actualizan tanto el expediente como la solicitud para
mostrar el nuevo estado sin obligar a recargar la página.
