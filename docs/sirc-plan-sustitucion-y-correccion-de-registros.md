# Sustitución y corrección de candidaturas presentadas

Disponible: sustitución y corrección de datos por integrante durante el periodo de registro, incluso si la solicitud de origen sigue en revisión. Desde **Ver expediente** se puede iniciar cada acción y agregarla a un borrador compatible del mismo tipo. La corrección reutiliza los datos y documentos de la candidatura y conserva el folio de origen. El panel de revisión muestra los datos anteriores y propuestos y distingue los archivos actualizados de los que se deben cotejar de nuevo.

En el SII, **Revisores → Capturas físicas → Registrar sustitución** permite localizar la candidatura de origen por folio, tanto si se presentó en línea como si se presentó físicamente. Se transcribe la recepción y la resolución físicas, sin cargar archivos ni abrir otra revisión. Para comprobar el plazo se usa la fecha y hora asentadas en el expediente, no la fecha en que el revisor realiza la captura. Después del cierre, el portal no presenta sustituciones: la vía física admite únicamente fallecimiento, inhabilitación, incapacidad o renuncia con las restricciones de los artículos 67 y 68 de los Lineamientos y 190 de la Ley Local.

El nuevo folio conserva el vínculo entre la candidatura que entra y la que sale. La decisión favorable reemplaza solo ese carácter; una decisión desfavorable conserva vigente la candidatura anterior. El concentrado y su Excel incluyen el antecedente y el reemplazo; la base oficial conserva solo la versión vigente. El despliegue de esta ampliación reutiliza las tablas existentes y no requiere migraciones nuevas.

Despliegue: en la versión nueva de `sii_api`, ejecutar `php artisan migrate --force` para aplicar las migraciones incrementales `2026_11_29_000001_link_individual_candidacy_substitutions` y `2026_11_29_000002_link_inherited_sirc_documents`. No se reescriben los registros históricos ni se copian objetos en S3. Si el entorno usa caché de rutas, regenerarlo con `php artisan route:cache` para habilitar la ruta de correcciones. Publicar después los clientes compatibles.

## Flujo propuesto

Desde **Ver expediente**, la persona responsable selecciona la candidatura y el carácter que desea cambiar. El sistema ofrece las acciones que autorice la API según el estado, el plazo y el alcance de la cuenta.

Durante el plazo de registro, un borrador se edita en la misma solicitud. Si la solicitud ya se presentó, el cambio se prepara en un borrador vinculado a la última versión presentada de esa candidatura, incluso si todavía está en revisión o tiene un requerimiento abierto. La aprobación previa no es condición para corregir datos ni para solicitar una sustitución en ese plazo. La fecha de cierre se vuelve a comprobar al presentar: guardar un borrador no amplía el plazo. El mecanismo excepcional posterior al cierre se mantiene separado del registro en línea.

| Acción | Qué conserva | Qué se presenta en una nueva solicitud |
| --- | --- | --- |
| Solicitar sustitución | El expediente anterior y la otra candidatura de la fórmula, incluida su revisión | La persona que entra, el carácter que ocupa, el vínculo con quien sale y sus documentos aplicables. En el plazo ordinario no se exige seleccionar una causal excepcional. |
| Solicitar corrección de datos | La misma persona, su postulación y los datos originalmente presentados | Los campos corregidos y los documentos que respaldan esos cambios. |

El borrador funciona como carrito. Desde el expediente se selecciona una solicitud compatible sin presentar o se crea una nueva. Se separan registros iniciales, sustituciones y correcciones. Los borradores compatibles comparten sujeto de registro, proceso electoral y vía de presentación.

Cada entrada vincula el folio, la versión y el integrante de origen con el folio, la versión y el integrante nuevos. La solicitud agrupadora genera un folio y un acuse, pero las candidaturas se revisan y resuelven por separado. La API comprueba el destino al agregar el cambio y vuelve a comprobar su alcance, la fecha límite y la versión de origen antes de presentar. Si esa versión ya cambió, no se aplica el borrador sobre ella en silencio. Crear un borrador no altera la revisión; presentarlo avisa al equipo revisor de la nueva versión y deja consultable la anterior, con su folio, acuse, documentos y decisiones. Una solicitud nueva no reemplaza por sí sola un registro aprobado ni modifica las listas oficiales.

## Qué vuelve a revisión

| Cambio presentado | Qué revisa el equipo | Qué conserva su cotejo |
| --- | --- | --- |
| Corrección de la fecha de nacimiento | Fecha anterior y nueva, acta de nacimiento y aquellas comprobaciones que dependan de la fecha. | Los datos y documentos de esa persona que no dependan de la fecha, y la revisión de la otra candidatura de la fórmula. |
| Sustitución de la persona propietaria | Datos y documentos de quien entra y comprobaciones de fórmula afectadas por el cambio. | La revisión y los requerimientos de la suplencia. Ninguna aprobación de quien sale se atribuye a quien entra. |
| Cambio de un documento sin cambiar datos | Documento nuevo y los cotejos que lo usaban como respaldo. | Los demás documentos sin cambios y sus decisiones. |

La comparación se hace entre versiones efectivamente presentadas, no contra un borrador ni contra la ficha actual de una persona. Un documento puede conservar su cotejo solo si pertenece a la misma candidatura y se acredita que mantiene el mismo contenido; el nombre de archivo por sí solo no basta. Se conserva la referencia a la revisión previa, no una aprobación nueva. Si cambia un dato que respaldaba un documento o afecta una regla de fórmula, se reabre esa comprobación aunque el PDF sea el mismo. En datos protegidos se puede indicar que hubo un cambio, sin exponer valores en el resumen ni en el historial.

Un requerimiento se mantiene vinculado a la versión, persona y elementos que motivaron su emisión. Presentar un cambio no lo da por atendido ni reabre la revisión de la otra persona. Una corrección voluntaria y una respuesta a un requerimiento se identifican como acciones distintas.

## Etapas

1. **Aplicar el plazo ordinario y el alcance de la cuenta.** Eliminar la aprobación previa como condición de captura y presentación en ese plazo, tanto en la disponibilidad como en la resolución. Para este flujo, usar las fechas del registro y distinguir la sustitución de una corrección o respuesta a requerimiento. Mantener separado el tratamiento de las excepciones posteriores al cierre.
2. **Reutilizar la sustitución existente por integrante.** Completar el vínculo entre integrante saliente y entrante sin clonar ni reemplazar automáticamente a la otra persona de la fórmula. No crear un equipo especial para un convenio: corresponde al partido de origen según el siglado. Implementar esta parte junto con la regla de apertura, para no habilitar una sustitución que obligue a rehacer la revisión completa.
3. **Incorporar la corrección de datos.** Crear un borrador a partir de la versión presentada, con un vínculo explícito a la persona y al integrante de origen. No usar coincidencias de nombre, CURP ni clave de elector para decidir automáticamente si es la misma persona. Una corrección no altera otras postulaciones de esa persona. No introducir bloqueos por coincidencias de identidad.
4. **Mostrar cambios en revisión.** Comparar en la API las dos versiones presentadas. Mostrar primero los campos modificados, con valor anterior, propuesto y documento de respaldo; dejar disponible el expediente completo. Comparar fechas y formatos equivalentes sin reportarlos como cambios. Los valores protegidos permanecen ocultos hasta la consulta autorizada y no se incluyen en avisos ni registros de actividad.
5. **Resolver y verificar.** Aprobar o requerir solo la candidatura afectada. Registrar la decisión en ambos expedientes; aplicar el reemplazo o la corrección a las listas oficiales únicamente después de la resolución que corresponda. Cubrir rechazo, desistimiento, envíos duplicados, cambios concurrentes, independencia, convenios y fórmulas con una persona sin cambios. Cualquier migración debe ser incremental y conservar los registros existentes.

## Criterios de aceptación

- Los folios y acuses permanecen consultables; se puede navegar entre las solicitudes relacionadas.
- Un partido puede corregir o sustituir durante el plazo a una persona de una solicitud presentada que aún está en revisión. Un borrador guardado antes del cierre no se puede presentar después por esa vía.
- En una sustitución se identifica sin ambigüedad quién sale, quién entra y qué carácter cambia.
- En una corrección se ven primero los cambios reales, con acceso al expediente completo. La versión anterior permanece intacta.
- Cambiar la fecha de nacimiento no vuelve a abrir todo el expediente, pero sí su cotejo contra el acta y las comprobaciones que dependan de la edad. Cambiar a la persona propietaria no elimina ni reinicia el trabajo de revisión de la suplencia.
- Los permisos y la aprobación se aplican al integrante seleccionado. Una observación no bloquea la captura por sí sola.
