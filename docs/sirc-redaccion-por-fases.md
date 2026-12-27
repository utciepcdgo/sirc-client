# Adecuación de textos por fases

## Criterio acordado

La interfaz informa; no conversa ni se dirige de tú a la persona. Los títulos identifican contenido o estados sin forzar un verbo inicial. Las descripciones de opciones explican su efecto. Los botones nombran acciones. Se conservan las consecuencias necesarias para decidir y los términos propios del registro: siglado, postulación y fórmula.

Referencia: `sii-client/docs/redaccion-interfaz.md` y precisiones acordadas con el usuario.

## Fase 1: solicitudes

Primera adecuación en listado, creación, borrador y presentación. Incluye estados vacíos, descripciones del sujeto de registro, avisos de etapa y mensajes del comprobante. Se corrige el singular y plural del contador de impedimentos.

No modifica permisos, validaciones, plazos, contratos de API, siglado ni comportamiento de formularios. Los mensajes recibidos de la API conservan su contenido. No constituye una revisión completa de todos los textos del sistema.

Ejemplos:

| Antes | Después |
|---|---|
| Aún no hay registros dentro de tu alcance. | No hay solicitudes disponibles para esta cuenta. |
| Ajusta los filtros para ampliar la búsqueda. | Ninguna solicitud coincide con los filtros seleccionados. |
| Estamos consultando el comprobante asociado con esta presentación. | Consultando el comprobante de presentación. |

## Fase 2: Administración del SIRC en el SII

Adelantada por indicación del usuario. Se adecuan estados vacíos, descripciones, ayudas y errores locales en procesos electorales, sujetos de registro, convenios, siglado, cobertura municipal, bloques de competitividad, responsables, equipos de revisión y consulta de listas oficiales.

Se conservan los términos electorales, las advertencias sobre permisos, revocación y publicación, y los mensajes específicos recibidos de la API. Los cambios no alteran diseño, reglas ni operaciones. Incluye singular y plural del contador de partidos en la comparación de bloques.

Verificación: TypeScript y ESLint de toda la carpeta de administración aprobados. Revisión estática, sin inspección visual ni operaciones en base de datos.

## Fase 3: captura de candidaturas e integrantes

Se adecuan los textos de selección de cargo y demarcación, información personal, credencial para votar, residencia y candidatura en los tres componentes de captura. Los errores nombran el dato faltante o inválido. Se mantienen las acciones «Guardar y continuar» y «Guardar candidatura», así como sus mensajes de confirmación.

Las ayudas explican qué datos se conservan o reemplazan y el formato del periodo de elección consecutiva. La descripción de fechas de residencia refleja el límite existente: día actual sin superar la fecha de la elección.

No cambia la lógica de validación, el guardado por pasos, las opciones disponibles, el diseño ni los mensajes procedentes de la API. TypeScript, lint y detector estático aprobados. Sin inspección visual.

## Fase 4: documentación, cumplimiento y expediente

Se adecuan los textos locales de carga de documentos, resumen de cumplimiento, expediente, respuesta a requerimientos y sustituciones en cinco componentes del cliente.

Los mensajes identifican estados y datos pendientes. La ayuda de documentación complementaria conserva explícitamente que cargar un archivo no lo adjunta por sí solo a la respuesta: requiere selección. Se mantienen los avisos sobre vigencia del registro anterior, aprobación del IEPC y revisión del cumplimiento.

No se modifican plazos, validaciones, permisos, acciones, diseño ni mensajes recibidos de la API. TypeScript, lint, detector estático y 20 pruebas de contratos de solicitudes, documentos y expedientes aprobados. Sin inspección visual.

## Fase 5: mensajes de la API y panel de revisores

Se adecuan mensajes en 16 archivos de la API del SIRC y dos componentes del panel de revisores del SII. Incluye asignación de revisión, coincidencias de identidad, consulta de datos sensibles, requerimientos, presentación, comprobantes, conciliación de listas y configuración.

Se conservan códigos de error, claves de respuesta, condiciones de validación y decisiones del flujo. Los textos capturados por el personal y los mensajes almacenados previamente no se reescriben. Esta fase no elimina bloqueos ni modifica condiciones de aprobación: su alcance es exclusivamente de redacción.

Verificación: tipos y lint del panel, detector estático, sintaxis de los archivos PHP y 20 pruebas de API con 246 comprobaciones aprobados. Las pruebas utilizaron SQLite en memoria, sin modificar la base habitual. No hay migraciones ni inspección visual.

## Fase 6: glosario y unificación de términos

Cada concepto tiene un solo término y cada término designa un solo concepto. Ante varios candidatos se elige, en este orden, el de los lineamientos 2026-2027, el que no se confunde con otro concepto de la interfaz y el más frecuente.

| Concepto | Término | No usar |
|---|---|---|
| Persona que encabeza la fórmula | Propietaria | Propietario |
| Persona que acompaña a la propietaria | Suplente | Suplencia |
| Postulación contenida en una solicitud | Candidatura | Registro integrado, registro de candidatura |
| Acto jurídico y su plazo | Registro | |
| Constancia que emite el SIRC al presentar | Comprobante | Acuse |
| Cambio de una persona postulada | Sustitución | Reemplazo (reservado para archivos) |
| Condición de propietaria o suplente en el siglado | Carácter | Posición (reservada para Lista A y regidurías) |
| Territorio de la candidatura | Demarcación acreditada | Alcance acreditado, demarcación autorizada |
| Nombre alterno para la boleta | Sobrenombre | Mote |
| Número interno | n.º 42 («N.º» al inicio) | #42 |
| Dato obligatorio vacío | Falta la clave de elector. | Clave de elector: dato obligatorio. |

«Propietaria» concuerda con «persona», no con el sexo de quien se postula. «Solo» se escribe sin tilde. Los errores locales no mencionan la API.

Los mensajes recibidos de la API y el archivo del comprobante conservan su contenido.

## Estado

Las seis fases de adecuación están entregadas. Esto no implica una certificación de todos los mensajes posibles del sistema ni modifica los pendientes funcionales del SIRC.

Cada fase se entrega por separado. No se realiza inspección visual.
