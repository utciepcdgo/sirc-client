# SIRC: contraste con los lineamientos aprobados 2026–2027

Fecha del análisis: 13 de septiembre de 2026.

Estado: diagnóstico y propuesta; no se implementaron cambios de código, configuración ni base de datos.

## 1. Resultado ejecutivo

La obligación indígena del Distrito XV implementada en el SIRC no corresponde al artículo 56 de los lineamientos proporcionados. Ese artículo permite una fórmula mestiza o indígena; fuera del XV también permite la postulación indígena. Debe conservarse la posibilidad de declararla y acreditar su pertenencia, no imponerla por el distrito.

El problema no es sólo un mensaje: la obligación está repetida en el guardado de borradores, el esquema del formulario, la prevalidación, el resumen de cumplimiento, la configuración administrativa y las pruebas.

Ya existe un motor de reglas para revisión, pero no satisface el acuerdo de funcionar exclusivamente como retroalimentación. Sus resultados pueden impedir una aprobación; además, la prevalidación impide presentar expedientes con faltantes documentales o determinadas observaciones electorales. El portal de los partidos y el panel revisor tampoco consumen un resultado común de evaluación.

Hay otras discrepancias importantes: mínimos de medidas sin el alcance normativo correcto, falta de reglas específicas de jóvenes y Lista A en el motor registrado, fórmula de género incompleta para personas no binarias, ámbitos de paridad insuficientes, excepciones de bloques y solventación presencial.

`reglas.md` es una buena base de inventario, pero no puede importarse como contrato definitivo: contiene referencias desactualizadas y varias interpretaciones que no equivalen al texto aprobado.

## 2. Fuentes y límites del análisis

Fuentes locales:

- [Lineamientos proporcionados](<C:/Users/Alejandro/Downloads/Lineamientos PEL 2026-2027.md>), identificados por el usuario como aprobados y oficiales. Las citas de artículos de este informe corresponden a este documento, salvo indicación expresa.
- [Reglas del simulador](<C:/Users/Alejandro/WebstormProjects/simulador27/docs/reglas.md>). Se contrastó el documento, no se certificó la implementación ni la suite del simulador.
- Código actual de `sii_api`, `sii-client` y `sirc-client`, en los puntos de configuración, captura, documentación, presentación y revisión indicados abajo.
- [Propuesta anterior del motor avanzado](<C:/Users/Alejandro/WebstormProjects/sirc-client/docs/sirc-advanced-compliance-engine-future.md>) y documentación existente del cliente.

Contraste externo puntual: [Ley de Instituciones y Procedimientos Electorales publicada por el Congreso de Durango](https://congresodurango.gob.mx/Archivos/legislacion/LEY%20DE%20INSTITUCIONES%20Y%20PROCEDIMIENTOS%20ELECTORALES.pdf), cuya compilación consultada indica última reforma del 26 de abril de 2026. Su artículo 12.6 contempla procurar alternancia indígena/mestiza. El segundo transitorio del Decreto 407 de 2023 distingue la obligación para el proceso inmediato de entonces y la entrada en vigor del numeral 12.6 en enero de 2026. No corresponde perpetuar aquella obligación transitoria como reserva automática para 2026–2027.

El artículo 26.4 de esa ley impide concentrar exclusivamente un género en territorios de menor votación; no formula por sí mismo una exclusión absoluta de mujeres. Esta diferencia importa al interpretar el artículo 28 de los lineamientos.

La revisión es estática y focalizada en el motor y sus consumidores: no hubo inspección visual, acceso a datos de producción, migraciones ni pruebas de flujo con escrituras. Los valores efectivos de un proceso pueden diferir de los valores predeterminados del código. No se verificó el acuerdo de publicación del archivo local ni posibles resoluciones posteriores; antes de activar un perfil normativo debe vincularse con el instrumento aplicable. Este informe no sustituye un criterio de la autoridad competente.

## 3. Qué cambia frente a `reglas.md`

| Tema | Documento aprobado | Resultado del contraste |
|---|---|---|
| Indígenas | Art. 56.1 admite fórmula mestiza o indígena en XV; 56.2 permite indígenas fuera de XV. | Coincide la conclusión optativa. Corregir la frase del simulador que atribuye «procurarán» al artículo: el lineamiento dice «podrán»; «procurarán» aparece en la ley. |
| Fórmulas con medidas distintas | Art. 5, definiciones de fórmula y homogeneidad, exige la misma condición a la suplencia si la propietaria se postula bajo una medida. Art. 55.1 exige mismo grupo para la cuota de Lista A. | No es correcto asegurar sin reserva que toda combinación conserva «plena validez». Guardar sin bloquear no equivale a acreditar la medida ni a declarar procedencia. Debe emitirse observación, sujeta a revisión. |
| Jóvenes | Art. 54.1: una fórmula MR con ambas personas de hasta 30 años al día de la elección. Art. 54.2: una dentro del convenio satisface a todos los integrantes; si no existe, cada partido debe cumplir fuera del convenio. | El análisis del simulador debe incorporar expresamente el numeral 2. No inventar una cuota fraccionaria a partir de una referencia proporcional general. |
| Cuota en Lista A | Art. 55.1: al menos una fórmula en posiciones 1–3 de discapacidad permanente, diversidad sexual, personas adultas mayores o migrantes, con ambas personas del mismo grupo. | Coincide. Es una alternativa entre cuatro grupos, no cuatro mínimos independientes. Indígena por sí sola no acredita esta cuota. |
| Acreditación | Art. 57. | El simulador cita el 56 al explicar acreditación; debe actualizarse. |
| Subsanación | Arts. 58, 62 y 64. | La referencia inicial del simulador a «57.1.b» no corresponde al documento aprobado. Además, el art. 62.2 exige solventación presencial. |
| Bloques: exclusiones | Arts. 23.2 y 29.2: no aplican a independientes, partidos nacionales de nuevo registro ni partidos locales. | Falta esta excepción en el inventario descrito. No equiparar «sin histórico» a «obligado a bloques predeterminados». |
| Coalición total | Art. 20.2.I: paridad sobre el conjunto; no exigir un 50% separado por integrante. | Coincide la exención descrita por el simulador. El SIRC actual no la modela en su regla agregada. |
| Coalición parcial/flexible | Art. 20.2.II: convenio y consolidado de cada PP. | Medir separadamente convenio, registros individuales y consolidado según cada regla, no por solicitud aislada. |
| Candidatura común | Art. 20.3: convenio y paridad global de cada integrante. | El texto habla de sumar «estos espacios» a cada partido; no reproduce literalmente la limitación de coalición a «los que le correspondan». No asumir automáticamente que sólo computan los siglados. Hace falta fijar este criterio, sin convertir la candidatura común en otro PP. |
| Distritos planeados frente a registrados | Arts. 20 y 27 distinguen postulaciones y territorios donde se realizarán. | El denominador `ambito` del simulador es una decisión de evaluación, no una cita literal concluyente. Mostrar cobertura prevista, captura y presentación separadas. No tratar un borrador incompleto como incumplimiento definitivo. |
| Encabezado de bloque | Art. 28.1: al menos un bloque encabezado por fórmula de mujeres cuando son los 15 distritos. | Usar el distrito de mayor porcentaje es una interpretación operativa coherente con el orden, pero debe identificarse como tal, no como frase literal del artículo. |
| Menor votación | Arts. 21 y 28.2/7 tienen redacciones de distinto alcance. | El simulador adopta una lectura estricta que incluye suplencias. Debe explicitarse y contrastarse con las otras disposiciones; no usarla para deshabilitar candidaturas o imponer sustituciones automáticas. |
| Once distritos | Art. 75: condición para participar en asignación RP. | Puede mostrarse como advertencia de alcance; no bloquea guardar una Lista A o presentar solicitudes parciales. Distinguir postulación conjunta y siglado. |
| Simultaneidad | Art. 76, no 75 de estos lineamientos. | Correlación de persona y postulaciones; no unicidad de CURP que prohíba capturar. No interpretar «hasta dos» como permiso universal para cualquier combinación de cargos. |

### Conflictos aritméticos: no culpar al usuario

El simulador identifica ámbitos de 5, 7 y 11 distritos sin solución bajo su lectura restrictiva. Hice una comprobación combinatoria independiente, sin modificar archivos ni ejecutar el simulador: reparto equilibrado con remanentes en los primeros bloques, paridad por bloque, mayorías femeninas en bloques impares, al menos 50% de propietarias y prohibición de los dos últimos lugares del bloque bajo; la excepción de un lugar se aplicó cuando los tres bloques tienen dos distritos.

Bajo esos supuestos también aparece el caso de **8 distritos**, distribuidos 3–3–2: el bloque bajo debe tener una fórmula femenina, pero la prohibición estricta de sus dos lugares lo impide. Los ámbitos sin solución encontrados entre 4 y 15 fueron 5, 7, 8 y 11.

Esto no es un dictamen de invalidez de los lineamientos ni una verificación del código del simulador. Demuestra por qué hay que fijar el alcance de las excepciones, los bloques pequeños y el criterio aplicable antes de convertir una lectura en una regla computable. El resultado apropiado es «Estas condiciones requieren un criterio del Instituto», no «Sustituye una candidatura» cuando ninguna sustitución resuelve la combinación.

## 4. Contraste con la API y ambos clientes

### 4.1 La obligación indígena está implementada de extremo a extremo

| Lugar | Comportamiento encontrado |
|---|---|
| `sii_api/app/Domain/Sirc/Services/IndigenousAffirmativeActionRequirement.php` | `requiredCategoryForDistrict` convierte `is_indigenous_designated` en obligación. `validateSelection` asigna indígena si no se elige medida y rechaza otra. `assertProcessConfiguration` exige categoría activa y homogénea. |
| `sii_api/app/Domain/Sirc/Http/Controllers/ApplicationDraftController.php:239` | Usa `validateSelection` al guardar la candidatura. No es únicamente una validación al presentar. |
| `sii_api/app/Domain/Sirc/Http/Controllers/FormSchemaController.php:67` | Devuelve la medida requerida por el distrito. |
| `sii_api/app/Domain/Sirc/Services/ApplicationPrevalidator.php:136` | Produce `INDIGENOUS_AFFIRMATIVE_ACTION_REQUIRED` si la candidatura no declara la medida requerida. |
| `sii_api/app/Domain/Sirc/Services/ApplicationComplianceSummary.php` | `indigenousSummary` considera obligatorios los distritos designados de la solicitud. |
| `sii_api/app/Domain/Sirc/Actions/Processes/TransitionElectoralProcess.php:92` | Verifica la configuración indígena al cambiar de etapa; también lo hace en otra transición en la línea 103. |
| `sii_api/app/Domain/Sirc/Rest/Resources/AffirmativeActionCategoryResource.php:74` | Impide desactivar o cambiar la condición estructural de la medida. Mantener un catálogo disponible puede ser válido; justificarlo como cuota obligatoria no lo es. |
| `sirc-client/src/features/sirc/components/applications/application-member-details-form.tsx:885` | Muestra «Medida indígena obligatoria» y deshabilita el selector cuando recibe la medida requerida. |
| `sirc-client/src/features/sirc/components/applications/application-compliance-panel.tsx:168` | Presenta el resumen indígena recibido de la API. |
| `sii-client/src/features/sirc/components/admin/processes/process-affirmative-action-categories.tsx:204` | Etiqueta «Estructural», impide edición/desactivación y describe la medida como obligatoria en distritos designados. |
| `sii-client/src/features/sirc/components/admin/processes/process-compliance-rules.tsx:345` | Explica expresamente que la medida se exige por distrito designado. |
| `sii-client/src/features/sirc/components/admin/geography/electoral-district-form-dialog.tsx:287` | Permite marcar el distrito como indígena sin distinguir característica territorial de obligación de postulación. |

Corrección propuesta: conservar la característica territorial y el catálogo indígena; eliminar la inferencia «distrito designado = candidatura indígena obligatoria». No borrar declaraciones existentes: algunas pudieron asignarse automáticamente y deben identificarse para confirmación por el responsable, sin presumir que todas son erróneas o que todas fueron voluntarias.

### 4.2 No hay todavía un motor común exclusivamente informativo

`CandidacyRuleEngine` registra seis reglas: composición de fórmula, género, acreditación de medida, documentos verificados, paridad agregada y revisión de simultaneidad. Reutilizar esta estructura es preferible a crear otro motor desconectado.

Pero existen dos rutas de bloqueo distintas:

1. **Presentación:** `PresentRegistrationApplication.php:105` obtiene todas las incidencias de `ApplicationPrevalidator`; cualquier incidencia produce `APPLICATION_PREVALIDATION_FAILED`. El cliente reproduce el bloqueo en `application-submission-panel.tsx:127`, condicionando `maySubmit` a `prevalidation.valid`.
2. **Resolución:** `ResolveCandidacyRegistration.php:107` impide aprobar si `hasBlockingFailures` encuentra un resultado con severidad `Blocking`. También hay una condición separada de atención pendiente de identidades antes de aprobar; no debe confundirse con un bloqueo durante captura.

La redacción del SII dice que las comprobaciones apoyan al personal, pero técnicamente ciertos resultados deciden si se permite concluir. `sirc-reviewer-dossier-page.tsx:1721` muestra esas comprobaciones, aunque no despliega allí el detalle completo de fundamento y evidencia que ya puede almacenar la API.

Además, `RegistrationDossierController.php:269` sólo entrega las evaluaciones a quienes pueden consultar revisión interna. Es correcto proteger información interna, pero falta una proyección segura de observaciones para el PP. No se debe resolver exponiendo indiscriminadamente el expediente revisor completo.

### 4.3 Paridad y medidas: el resumen simplificado ya no alcanza

Hallazgos comprobados:

- `config/sirc.php:105` conserva mínimos predeterminados de dos fórmulas de diversidad sexual y una de discapacidad para diputaciones. Los arts. 54–55 no establecen esos dos mínimos separados: requieren jóvenes en MR y una alternativa entre cuatro grupos en los primeros tres lugares de Lista A.
- `SircComplianceConfiguration` combina valores predeterminados con `rules_config` del proceso. Cambiar sólo el archivo de configuración no garantiza corregir procesos que ya guardaron valores propios.
- `ApplicationComplianceSummary::groupKey` agrupa por PP de origen y tipo de elección, sin separar principio MR/RP. Puede mezclar ambos en el resumen de diputaciones.
- `AggregatePoliticalPartyParityRule` sí separa concurso y principio, pero agrupa por `sponsoring_party_id`, no contempla la excepción de coalición total ni calcula el convenio como conjunto. No coincide completamente con el resumen mostrado al PP.
- El umbral fijo de 15 fórmulas deja casos parciales en evaluación preliminar indefinida y no representa el ámbito real de cada obligación.
- El resumen de medidas cuenta una categoría reclamada y personas capturadas; no comprueba en ese conteo que ambas personas tengan pertenencia acreditada. «Cumple» puede significar sólo captura suficiente, mientras la regla del revisor exige verificación. Son resultados distintos bajo una misma palabra.
- El resumen mezcla registros presentados con el borrador consultado. Hace falta distinguir proyección y resultado presentado, y resolver sustituciones para no sumar simultáneamente original y reemplazo.
- Las seis reglas registradas en `CandidacyRuleEngine` no incluyen evaluaciones específicas de edad juvenil, primeras tres posiciones de Lista A, alternancia de lista, encabezado compensatorio ni reglas de cada bloque.
- Existe `ProportionalListResource`, limitado a tipo A, con `expected_formulas` configurable entre 1 y 255. Tener la estructura no equivale a comprobar las cinco fórmulas del perfil 2026–2027.

### 4.4 Fórmulas de género

`FormulaGenderCompositionRule` sólo admite mismo género o propietario hombre con suplente mujer. Por tanto, marca como incumplimiento combinaciones admitidas expresamente por el art. 53:

- Propietario hombre y suplente no binaria.
- Propietaria no binaria y suplente hombre o mujer.

El conteo de personas no binarias en lugares masculinos, previsto en art. 53.4, es una regla de cómputo; no debe cambiar su identidad registrada ni su etiqueta visible. El art. 57 también obliga a respetar la autoadscripción de personas trans e intersexuales al computar paridad.

### 4.5 Bloques de competitividad

La API y el SII sí tienen infraestructura útil: porcentajes oficiales capturados, votos, importación CSV, origen de datos, clasificación y bloques equilibrados. No hace falta desecharla.

Sin embargo:

- `CompetitivenessBlockReadiness` exige por defecto los tres niveles y cobertura total a los partidos vinculados; permite excepciones manuales mediante `competitiveness.exempt_political_party_ids`, pero en ese servicio no se derivan de la condición legal del partido.
- `CompetitivenessBlockCsvService` construye bloques por PP y exige el catálogo completo para datos históricos. Ese histórico puede conservarse completo como insumo, pero el conjunto efectivo a evaluar debe reconstruirse conforme a la cobertura aplicable.
- El importador revisado no suma porcentajes por convenio ni genera los dos ámbitos autónomos del art. 28.8/9. El motor registrado tampoco evalúa su paridad.
- Los porcentajes del convenio deben sumar aportaciones históricas conforme a arts. 24–26; no promediar porcentajes ni calcularlos a partir de los votos capturados si ya son datos oficiales.
- Para partidos exentos, no presentar un orden predeterminado como obligación. Los distritos sin antecedente de un sujeto que sí está obligado constituyen un supuesto diferente, previsto en art. 27.1.IV.
- El desempate actual del importador usa votos y luego orden territorial. Esa decisión no aparece expresamente en los artículos examinados: documentarla como criterio operativo y validar contra el Anexo 1, no atribuirle fundamento inexistente. Los porcentajes/orden del Anexo 1 no quedaron certificados en este análisis.

### 4.6 Documentos y formatos

`ApplicationDocumentRequirements` ya distingue propietario del documento (solicitud, candidatura, integrante) y aplica condiciones para reelección, fotografía MR, mujer y medidas declaradas. Debe reutilizarse, corrigiendo estos puntos:

| Hallazgo | Ajuste necesario |
|---|---|
| Siempre exige constancia separada de selección estatutaria. | Art. 41 admite escrito separado **o manifestación dentro de la solicitud**. Representar alternativas válidas sin obligar a cargar dos documentos. |
| Informa acuse de precampaña INE/SNR, pero no explica el escrito alternativo por no haber precampaña. | Incorporar la alternativa del art. 41 y explicar cuándo satisface el requisito. |
| Constancia ordinaria de residencia para todo integrante de PP. | Art. 41 distingue el supuesto migrante y domicilio simultáneo. No exigir indiscriminadamente el supuesto nativo/no nativo al migrante. |
| El catálogo de independientes no incluye constancia de residencia. | Incluir la prevista en art. 50.2. |
| Independientes no reciben en ese método Formato 6 ni fotografía. | Art. 50.3 permite Formato 6 a mujeres; art. 43 incluye fotografía para propietarios MR independientes. |
| Constancia de separación del cargo no está en los requisitos condicionales del servicio. | Art. 41 la requiere si se utiliza ese supuesto; identificarlo sin pedir el documento a todas las personas. |
| Cualquier categoría reclamada por la fórmula se añade a los requisitos de cada integrante. | Mostrar qué medida declaró cada persona y qué requisito falta para acreditar la fórmula. No convertir una inferencia automática antigua en una autoadscripción personal. |
| Extensiones generales PDF/JPG/JPEG/PNG para documentos, excepto restricciones especiales. | Arts. 41 y 60 piden documentación digitalizada a color en PDF; fotografía y emblema son excepciones. Separar validación técnica del archivo de valoración documental. |
| Vigencias, contenido, firmas y condiciones de imágenes figuran principalmente como instrucciones. | No afirmar verificación automática de esos aspectos. Edad, fechas y dimensiones pueden comprobarse si existen datos; autenticidad, legibilidad y contenido requieren revisión humana. |

El Formato 1/7 permanece en la **presentación de la solicitud**, no se duplica como carga individual. La medida indígena opcional no vuelve opcionales sus pruebas cuando se pretende acreditar esa adscripción. Jóvenes y personas mayores pueden aprovechar el acta ya cargada, sin otro archivo duplicado.

Una ausencia documental debe describirse como observación y no confundirse con malware o archivo ilegible técnicamente. El art. 46.2 prevé expresamente requerimiento ante la ausencia del Formato 5: eso refuerza la necesidad de separar recepción y procedencia.

### 4.7 Requerimientos: cambio de canal con impacto real

El art. 62.2 indica solventación exclusivamente física/presencial. El flujo actual permite enviar respuesta y documentos por API:

- `RegistrationRequirementWorkflowController::respond` recibe texto y documentos.
- `RespondToRegistrationRequirement` guarda la respuesta, cambia el requerimiento a `Responded` y la candidatura a `CorrectionSubmitted`.
- El expediente del cliente consume `requirementResponseMutationOptions`.

Por tanto, no basta con agregar una leyenda. Para este perfil debe diferenciarse apoyo digital de **recepción formal presencial**, registrada por personal autorizado con fecha de recepción y referencia de entrada. No borrar respuestas históricas. La fecha en que se digitaliza no debe sustituir la fecha en que se recibió físicamente, especialmente para los plazos.

La recomendación no elimina seguimiento, adjuntos, notificaciones ni decisión del revisor; cambia qué acto acredita la solventación.

## 5. Motor propuesto: informar, no decidir

### Alcance acotado

Un motor determinista en la API, con perfil legislativo Durango 2026–2027, consumido por ambos clientes. No un sistema de IA que interprete cada expediente, ni un editor general de leyes, ni nuevas tablas de auditoría como requisito de esta fase.

Reutilizar reglas, resultados, documentos y requerimientos existentes. La evaluación no debe modificar registros, cambiar adscripciones, generar requerimientos, resolver ni bloquear presentación por observaciones electorales.

Separar:

1. **Integridad y acceso:** autenticación, pertenencia al expediente, siglado autorizado, referencia al proceso correcto, concurrencia, idempotencia y seguridad de archivos. Conservan controles técnicos. No esconder una cuota electoral dentro de esta categoría.
2. **Observaciones electorales/documentales:** faltantes, inconsistencias, edades, distribución, cuotas, simultaneidad y documentos aplicables. Informan sin negar automáticamente recepción o resolución.
3. **Actos administrativos:** presentación, notificación, requerimiento y resolución, con sus permisos y plazos. El motor no sustituye a la autoridad ni altera automáticamente esos actos. Un resultado favorable tampoco es aprobación.

### Información que devuelve cada evaluación

- Identificador estable y versión del perfil.
- Título humano y fundamento específico: instrumento, artículo y numeral.
- Ámbito: persona, fórmula, Lista A, PP consolidado, convenio o conjunto de bloques.
- Resultado: `Por completar`, `Hay una observación`, `Coincide con los datos capturados`, `No aplica` o `Requiere criterio del Instituto`.
- Qué se esperaba, qué se encontró y cuáles candidaturas se contaron o excluyeron.
- Si evalúa borradores como proyección, postulaciones presentadas o acreditación revisada.
- Fecha de cálculo y referencias a los datos evaluados para detectar resultados desactualizados.

No convertir falta de información en `passed=true`; tampoco convertir automáticamente `passed=false` en «incumplimiento definitivo». Para lo optativo sin declaración, basta «No se declaró esta medida; no es obligatoria».

Ejemplos de mensajes:

> **Distrito XV:** Puedes registrar una fórmula sin medida indígena. Si deseas acreditar esa medida, declara la pertenencia de las personas y adjunta los documentos correspondientes.

> **Fórmula joven pendiente:** Todavía no se identifica una fórmula de mayoría relativa con ambas personas de hasta 30 años al día de la elección. Esta observación no impide guardar o presentar la solicitud.

> **Lista A:** En los primeros tres lugares no se identifica una fórmula completa del mismo grupo entre discapacidad permanente, diversidad sexual, personas adultas mayores o migrantes. Revisa las posiciones indicadas.

> **Constancia por revisar:** El archivo está recibido. Su vigencia y contenido todavía no han sido confirmados por el IEPC.

### Ámbitos y cómputos

- No usar la solicitud agrupadora como denominador universal: una misma obligación puede abarcar varias solicitudes.
- Separar MR y RP, elección, proceso, convenio y PP.
- Coalición total: paridad del conjunto. Parcial/flexible: conjunto más consolidado de cada integrante según el criterio aprobado.
- Candidatura común: conservar su identidad y resolver expresamente el alcance de «estos espacios» del art. 20.3 antes de reutilizar el cálculo de coaliciones.
- Fórmulas compartidas: revisión por PP de origen conforme al siglado; agregación electoral por el ámbito normativo, no por grupo revisor. No contar una fórmula dos veces porque tiene dos partidos de origen.
- Registros sustituidos, cancelados y borradores deben tratarse por separado. Al prever un reemplazo, mostrar su efecto sin sumarlo definitivamente al original.
- Usar género de propietaria para alternancia; comprobar la composición de ambas personas por separado.
- Edad a la fecha de elección: jóvenes menores de 31; mayores de 60 incluyendo 60 cumplidos. No usar la fecha actual.
- Quota de Lista A: pertenencia coincidente de ambas personas a uno de los cuatro grupos; no basta seleccionar la categoría de la fórmula.
- Simultaneidad: correlacionar indicios de identidad sin fusionar personas ni rechazar captura. El revisor determina si la coincidencia es real y si las postulaciones actualizan una incompatibilidad.

### Consumo por los usuarios

**Partidos:** resumen por ámbito, observaciones explicadas y enlaces a la candidatura o documento. Mantener guardado por pasos y acceso a presentación; distinguir pendientes técnicos de observaciones. No mostrar notas internas ni identidades ajenas a sus permisos.

**Revisores:** mismo cálculo y fundamento, con evidencia autorizada y estado de acreditación. El revisor puede usarlo para formular requerimientos mediante el flujo existente; nunca generarlos automáticamente por una incidencia.

**Administración:** mostrar el perfil aplicable y los insumos que faltan; no obligar a transcribir porcentajes y mínimos que ya fija el instrumento. Conservar parámetros operativos sin añadir un constructor universal de reglas.

## 6. Orden de implementación sugerido, pendiente de autorización

1. Corregir la obligación indígena en API, contratos, formulario, SII, textos y pruebas. Conservar datos y catálogo; identificar declaraciones antiguas autocompletadas para confirmación.
2. Separar controles técnicos de observaciones y unificar el resultado del motor para partidos/revisores. Retirar dependencia automática de cuotas/documentación electoral para permitir presentación, sin suprimir seguridad y permisos.
3. Incorporar reglas inequívocas: composición de género art. 53, jóvenes art. 54, Lista A art. 55, edades y documentos condicionales. Actualizar referencias normativas.
4. Construir ámbitos transversales y bloques del convenio, excepciones y paridad. Cerrar criterios interpretativos de candidatura común, encabezados, empate y bloques pequeños antes de calificarlos como incumplimiento cierto.
5. Adaptar solventación presencial y su registro en SII sin perder historial; corregir mensajes y efectos del envío digital.
6. Integrar simultaneidad, sustituciones y reglas temporales con el mismo contrato de observaciones; verificar rutas, permisos y resultados en ambos clientes.

Las listas B/Definitiva, distribución de curules y ajustes de integración final requieren resultados electorales posteriores. No confundirlos con las listas de candidaturas aprobadas/exportaciones ni ampliar esta fase hasta un sistema de cómputos electorales. El dato para vincular siglado debe conservarse.

## 7. Archivos y documentación afectados cuando se autorice

Además de los archivos de las matrices anteriores:

- API: `CandidacyRuleEngine`, `RuleResult`, `ApplicationComplianceSummary`, `SircComplianceConfiguration`, `ApplicationDocumentRequirements`, `ApplicationPrevalidator`, `ResolveCandidacyRegistration`, `PresentRegistrationApplication` y controladores de cumplimiento/expediente.
- API: servicios de competitividad y rutas de respuesta a requerimientos; ajuste incremental de contratos/datos únicamente si se confirma necesario. No modificar migraciones históricas para borrar registros.
- Cliente: `application.schemas.ts`, consumidores API, panel de cumplimiento, formulario de integrantes, presentación y expediente.
- SII: categorías y configuración de cumplimiento, geografía, competitividad y expediente revisor; mantener su sistema de diseño.
- Pruebas existentes: `tests/Feature/Sirc/SircPhaseOneTest.php`, `SircPhaseThreeTest.php`, `tests/Unit/Sirc/FormulaGenderCompositionRuleTest.php` y `SircComplianceConfigurationTest.php`. Hoy varias prueban explícitamente la obligación indígena; pasar esas pruebas no certifica conformidad con el documento aprobado.
- Documentos previos: `sirc-advanced-compliance-engine-future.md` mantiene la obligación territorial y mínimos antiguos; no usar su estrategia de exigir resultados idénticos al cálculo viejo para validar la migración normativa. `sirc-documentacion-candidaturas-2026-2027.md` describe bloqueo documental de presentación y también requiere actualización futura. No fueron editados en esta revisión.
- `simulador27/docs/reglas.md`: comunicar las diferencias; al ser un archivo generado, una futura corrección deberá hacerse en su fuente de inventario, no sobrescribiendo el documento. Este proyecto no fue modificado.

## 8. Pruebas de aceptación necesarias

1. XV sin medida indígena: guardar y presentar sin asignación ni exigencia automática; cualquier otro distrito con medida indígena voluntaria: mostrar documentación pertinente.
2. XV vacío: no mostrar cumplimiento indígena ni autoacreditación; información optativa, no deuda de una cuota.
3. Todas las combinaciones de género del art. 53; identidad no binaria conservada y cómputo correcto.
4. Fórmula joven 30/30, 30/31 y fechas alrededor del cumpleaños electoral; convenio con joven dentro y sin ella, comprobando responsabilidad fuera conforme al art. 54.2.
5. Lista A posiciones 1, 3 y 4; cuatro grupos alternativos; indígena sola no satisface cuota; dos personas de distintos grupos generan observación sin impedir captura.
6. Paridad de coalición total, parcial/flexible, común y PP solo, abarcando varias solicitudes y sin mezclar MR/RP.
7. Exentos de bloques, sujeto obligado con territorios sin histórico, suma oficial por convenio y reparto parcial. Conflictos aritméticos producen solicitud de criterio, no sustitución imposible.
8. Declarado/capturado/documentado/verificado no se confunden; sustituir una candidatura no duplica el conteo vigente.
9. Ausencia de Formato 5 genera observación y seguimiento humano; recepción no equivale a aprobación. Archivo infectado o documento ajeno sigue rechazándose por seguridad.
10. Formato 6 sólo cuando corresponde y opcional, fotografía sólo propietarios MR incluyendo independientes, constancia de residencia independiente y alternativas documentales correctas.
11. Mismos resultados compartibles para PP y revisores, sin filtrar notas ni datos privados de terceros; respuesta contractual validada por ambos clientes.
12. Solventación presencial registrada por personal autorizado; fecha de recepción física distinta de digitalización; un envío digital no produce por sí solo el efecto formal de solventación.
13. Ninguna observación del motor modifica estado, emite requerimiento, aprueba, rechaza, fusiona identidades o deshabilita por sí sola guardar/presentar.

Estas pruebas deben usar una base aislada. No se ejecutaron en este análisis y no se autoriza ningún reinicio de bases por este documento.
