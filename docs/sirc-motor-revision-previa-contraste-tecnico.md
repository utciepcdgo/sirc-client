# Revisión previa: contraste con la implementación

15 de noviembre de 2026 · Lectura estática de los tres proyectos locales. Sin cambios funcionales, ejecución de pruebas, inspección visual ni comprobación del despliegue.

## Qué se reutiliza y qué falta

| Área | Comportamiento encontrado | Decisión para el piloto |
| --- | --- | --- |
| API: comprobación previa | `ApplicationValidationController` exige permiso de presentación. `ApplicationPrevalidator` separa observaciones de impedimentos mediante una lista de códigos; los códigos desconocidos bloquean. `PresentRegistrationApplication` revalida y conserva las observaciones recibidas en el expediente presentado. | Mantener los controles y el contrato actual. Entregar los resultados del piloto como observaciones explícitas, nunca como códigos nuevos dentro de la clasificación que bloquea por defecto. |
| API: datos de la fórmula | Ya existen fecha electoral, fecha de nacimiento, carácter, principio de elección, distrito, convenio y partido de origen. `SircStatisticsQuery` calcula edad al día de la elección para estadísticas, no para evaluar la medida. | Reutilizar los datos; no pedir otra fecha ni agregar una configuración manual de edad. Probar fechas límite y distinguir edad calculada de acreditación documental. |
| API: conteo | `ApplicationComplianceSummary` combina el borrador actual con registros presentados o en estados posteriores. Agrupa por partido de origen y tipo de elección. Los mínimos genéricos cuentan fórmulas completas por categoría de fórmula, sin comprobar ambas edades, principio ni beneficio compartido por convenio. | Conservar ese resumen para sus indicadores actuales. Añadir un cálculo separado para el piloto: borrador como proyección, registros presentados por separado y atribución por convenio sin doble conteo. |
| API: declaraciones | `ApplicationDraftController::saveMember` recibe una lista de declaraciones por integrante. Si se envía, reemplaza la lista y crea las declaraciones con verificación pendiente. La categoría declarada para la fórmula es un campo distinto. | No deducir condiciones individuales a partir de la categoría de fórmula. El piloto de lectura no necesita modificar declaraciones, el esquema ni la verificación existente. |
| SIRC: captura | `application-member-details-form.tsx` inicializa el selector con la categoría de fórmula. Al guardar, usa el mismo valor para actualizar esa categoría y enviar cero o una declaración del integrante. | No usar ese selector como fuente exclusiva del piloto. Separar los controles en una entrega posterior: editar a una persona no debe reemplazar la medida de la fórmula ni borrar otras declaraciones de esa persona. |
| SIRC: resultados | Consume `GET /applications/{id}/compliance` para el resumen y `POST /applications/{id}/prevalidate` para la presentación. La observación actual trae código, ubicación y mensaje; el esquema no define nivel de atención, versión de regla ni etapa de evaluación. | Extender el contrato sin renombrar campos. Conservar los mensajes operativos y diferenciar alcance, resultado y nivel del piloto. La consulta en borrador debe tener permiso de lectura apropiado y no depender del permiso de presentación. |
| SII: administración | `process-compliance-rules.tsx` configura mínimos por categoría para diputaciones o ayuntamientos, no por principio ni por regla de convenio. | No agregar campos al formulario de administración para el piloto. Configurar los criterios del proceso en la API; no aplicar el art. 54 como un mínimo genérico por categoría. |
| SII: revisión y resolución | El expediente consumido por `reviews.api.ts` ya tiene la pestaña **Cumplimiento**, verificaciones y resultados internos. `CandidacyRuleEngine` ya evalúa reglas para la revisión; `ResolveCandidacyRegistration` usa sus fallas bloqueantes al aprobar. | Reutilizar la pestaña, pero no incorporar el piloto a la ruta que determina fallas bloqueantes. Entregar resultados de lectura con permisos de revisión, sin alterar requerimientos ni resolución. |
| Medida indígena | `requiredCategoryForDistrict()` devuelve `null`, incluso para XV. El servicio conserva la categoría disponible y la exige como parte de la configuración del proceso, no como postulación obligatoria. El prevalidor todavía contiene una rama que emitiría el bloqueo si aquel método devolviera una categoría. | No reactivar la rama. Conservar una prueba de captura y presentación sin declaración indígena en XV. |

Las rutas indicadas se contrastaron con `sii_api/routes/sirc.php` y sus consumidores; se omite el prefijo `/api/sirc` en la tabla. El expediente de revisión usa `GET /registrations/{id}/dossier`. La presentación permite observaciones electorales, pero mantiene impedimentos operativos. La aprobación sigue siendo un acto distinto y conserva sus controles actuales.

### Catálogo de medidas y revisión de declaraciones

El alta y la edición de medidas en el SII ya no incluyen una casilla de
homogeneidad. La API conserva el campo anterior para compatibilidad, pero
no lo usa para exigir que ambas personas declaren la misma medida. La categoría
indígena permanece disponible en el catálogo para la postulación voluntaria.

La comprobación general de revisión distingue las declaraciones individuales
verificadas, pendientes y ausentes para la medida seleccionada. Sus resultados
no bloquean el cierre de revisión ni la resolución. El resumen vigente no muestra
resultados bloqueantes históricos de esta comprobación; el historial se conserva.
Los controles independientes
de documentos obligatorios y del flujo de revisión permanecen sin cambios. El
cómputo de la medida de persona joven se mantiene separado y no toma como dato
la antigua opción del catálogo.

## Orden recomendado

1. Implementar en la API un evaluador de lectura para la medida de **persona joven**. Usar el principio de la candidatura y la edad de ambas personas al día de la elección. Distinguir fecha incompleta, resultado preliminar y documento pendiente de revisión.
2. Añadir el cómputo de postulaciones presentadas. Usar el convenio aprobado y su cobertura para determinar a qué partidos les corresponde el resultado. Mantener el siglado y la asignación al equipo revisor sin cambios. Separar las proyecciones del borrador del conjunto efectivo.
3. Añadir pruebas de edades límite, MR/RP, integración mixta, cómputo entre solicitudes, convenio, sustitución y permisos. Comprobar con una presentación real de prueba que una observación prioritaria no impide recibir la solicitud. El código ya tiene pruebas de observaciones conservadas al presentar, pero no se ejecutaron en esta fase.
4. Integrar el resultado en SIRC y en la pestaña de revisión del SII. Mantener fuera del piloto la refactorización de captura y las reglas que esperan respuesta institucional.

El art. 54 se toma del documento aportado para el alcance del piloto. Este contraste no resuelve otras interpretaciones de los lineamientos ni verifica su vigencia frente a acuerdos posteriores.

## Piloto en la API

La consulta `GET /api/sirc/applications/{id}/compliance` puede incluir
`data.summary.young_person_review`. No cambia el contrato anterior cuando el
piloto no está habilitado. Para habilitarlo, configurar
`SIRC_YOUNG_PERSON_PROCESS_CODE` con el código exacto del proceso en `sii_api`
y reconstruir la caché de configuración según el procedimiento de despliegue.
No requiere migraciones.

El resultado distingue:

- `formulas`: evaluación de las fórmulas de la solicitud consultada.
- `current_draft`: conteo del borrador consultado, independiente del presentado.
- `presented`: conteo vigente de postulaciones presentadas en el ámbito del
  partido o del convenio, sin fechas de nacimiento ni expedientes ajenos.

El conteo preliminar no acredita la medida. El resultado distingue cuántas
fórmulas tienen ambas actas verificadas. El piloto no interviene en guardado,
presentación ni resolución.

### Consulta en los clientes

- En SIRC, **Cumplimiento de la solicitud** separa las postulaciones presentadas
  del borrador actual. Identifica los pendientes por distrito y oculta el
  resultado mientras corresponda a una versión anterior de la solicitud.
- En SII, la pestaña **Cumplimiento** muestra la evaluación de la fórmula
  consultada. La API la entrega solo a quienes pueden ver la sección interna
  del expediente; no incluye el conteo ni los expedientes ajenos.
- Sin el piloto habilitado, ambos clientes conservan los indicadores
  existentes. El despliegue no requiere migración.

### Cobertura de pruebas

- La prueba de siglado de `SircPhaseThreeTest` consulta el cómputo desde ambos
  partidos integrantes y desde el convenio. Cubre coalición parcial y
  candidatura común, sin exponer el expediente directo del otro partido.
- La misma prueba reproduce los estados que genera una sustitución. Comprueba
  que el borrador y la sustitución presentada no alteren el conteo vigente, y
  que la fórmula aprobada reemplace a la anterior sin duplicarla.
- `SircPhaseFiveTest` usa la validación real en la presentación de una
  sustitución pendiente. Comprueba que un documento faltante se informe como
  observación y no impida presentar.
