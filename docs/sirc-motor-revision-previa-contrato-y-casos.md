# Revisión previa de candidaturas: alcance, contrato y casos

Fecha: 15 de noviembre de 2026.

Estado: propuesta para implementación por etapas. Esta entrega no modifica código, datos ni reglas activas.

## 1. Propósito y límites

Apoyar a partidos políticos y revisores con observaciones explicables sobre personas, fórmulas y conjuntos de postulaciones. El motor no determina la procedencia de una candidatura, no emite requerimientos y no sustituye la resolución de la autoridad.

Las observaciones electorales no impiden guardar ni presentar. Este compromiso no elimina controles de acceso, seguridad, concurrencia o integridad técnica. El motor no debe convertir una observación en una excepción de validación que interrumpa esas operaciones.

No se construirá un editor universal de reglas ni un subsistema de auditoría. Las reglas serán funciones verificables en la API, con un perfil acotado por proceso electoral. Las interpretaciones pendientes no se resolverán mediante valores predeterminados.

## 2. Referencias y alcance de la lectura

- Documento aportado por el usuario: [Lineamientos PEL 2026–2027](<C:/Users/Alejandro/Downloads/Lineamientos PEL 2026-2027.md>). Se consultaron especialmente los artículos 54, 55 y 56 para esta propuesta.
- [Análisis previo](sirc-analisis-lineamientos-aprobados-2026-2027.md): inventario histórico de diferencias y asuntos pendientes; no prueba del estado actual del código.
- [Entrega de observaciones y medida indígena](sirc-entrega-observaciones-y-medida-indigena.md): antecedente del contrato no bloqueante ya documentado.
- [Modelo de redacción del SII](../../sii-client/docs/redaccion-interfaz.md): referencia para los mensajes de interfaz.
- [Contraste técnico con la implementación](sirc-motor-revision-previa-contraste-tecnico.md): inventario de componentes reutilizables y diferencias para el piloto.
- [Propuesta avanzada anterior](sirc-advanced-compliance-engine-future.md): antecedente, no catálogo normativo vigente. Contiene referencias históricas a obligatoriedad indígena y mínimos genéricos que no deben trasladarse a este motor.

Este documento analiza el texto facilitado; no certifica su publicación, vigencia frente a acuerdos posteriores ni todas las condiciones de elegibilidad. El contraste con el código se documenta por separado.

## 3. Tres conceptos separados

| Concepto | Qué registra o determina | Qué no significa |
| --- | --- | --- |
| Condición declarada por persona | La información manifestada y su documentación | Que su fórmula cubra una cuota |
| Evaluación de la fórmula | Si su integración reúne las condiciones de una regla aplicable | Que sus integrantes pierdan su identidad o declaración |
| Cómputo conjunto | Cuántas fórmulas reúnen esas condiciones en el universo correspondiente | Aprobación de todas las candidaturas |

Una persona puede declarar pertenencia a un grupo aunque su fórmula no reúna las condiciones para contabilizarse en una medida. La evaluación no borra ni sustituye esa declaración. Para la medida de persona joven, la edad al día de la elección es un dato distinto de la declaración. En diversidad sexual, no se infiere la pertenencia a partir del sexo, nombre o apariencia.

Las condiciones individuales pueden coexistir. No debe suponerse que elegir una excluye todas las demás. La representación actual de estos datos y las reglas de cómputo entre medidas deben revisarse antes de cambiar el esquema.

## 4. Reglas candidatas para el primer alcance

La siguiente síntesis corresponde al texto aportado, no a una extensión automática a otros procesos o tipos de elección.

| Regla | Alcance descrito en el documento | Consecuencia para el diseño |
| --- | --- | --- |
| Persona joven, art. 54.1 | Al menos una fórmula de mayoría relativa con propietario y suplente que no hayan cumplido 31 años al día de la elección; acreditación mediante acta | Evaluar principio, ambos integrantes y edad a la fecha electoral. No contar personas sueltas como fórmulas completas |
| Persona joven en convenio, art. 54.2 | Una fórmula dentro de la cobertura puede satisfacer la obligación de los partidos integrantes; sin ella, cumplimiento individual fuera del convenio | No limitar la búsqueda al partido de siglado ni a una sola solicitud. Separar fórmula única y sujetos beneficiados |
| Grupos del art. 55.1 | Una fórmula de alguno de los grupos enumerados en los primeros tres lugares de Lista A, con ambos integrantes del mismo grupo | No convertir alternativas en cuatro mínimos independientes. Fuera de ese ámbito no negar la pertenencia individual |
| Medida indígena, art. 56 | Postulación optativa en XV y en otros distritos | No exigir una fórmula indígena por territorio ni considerar vacíos como cumplimiento |

La pertenencia declarada, la documentación recibida y su verificación deben mostrarse por separado. Una fecha capturada permite una evaluación preliminar; un archivo cargado no equivale a documento acreditado.

## 5. Resultado y nivel de atención

Son dimensiones independientes. No se calificará automáticamente como una falta jurídica toda diferencia detectada.

| Resultado | Uso |
| --- | --- |
| No aplica | La regla no corresponde al tipo, principio, territorio o sujeto |
| Datos pendientes | Falta información indispensable; no es éxito ni incumplimiento definitivo |
| Coincidencia preliminar | Los datos capturados reúnen la condición; no equivale a acreditación o aprobación |
| Observación | Los datos completos difieren de la condición evaluada |
| Verificación documental pendiente | La comprobación requiere revisión de evidencia |
| Criterio institucional pendiente | Falta una definición de las áreas competentes; no se fuerza un resultado |

| Nivel | Criterio |
| --- | --- |
| Informativo | Explica alcance o cómputo sin un déficit conjunto detectado |
| Atención | Existe una diferencia o pendiente que requiere revisar datos, documentos o integración |
| Prioritario | Existe un déficit relevante en un conjunto presentado, suficientemente evaluable y bajo un criterio confirmado |

No aplica y coincidencia preliminar pueden carecer de nivel de atención. La prioridad no se deduce únicamente de mezclar grupos en una fórmula. Debe incluir una razón concreta y no debe activar bloqueos ni resoluciones.

Ejemplo con edades verificables y cuota cubierta por otra fórmula:

> Informativo
>
> Excluye esta fórmula del conteo de la medida de persona joven: la persona suplente tiene 31 años o más el día de la elección.
>
> Cubre el mínimo con otra fórmula.

Ejemplo de conjunto presentado, completo para esta evaluación y sin fórmula computable:

> Prioritario
>
> No identifica fórmulas que reúnan las condiciones de la medida de persona joven entre las postulaciones presentadas.
>
> Mínimo: 1 · Identificadas: 0

Ejemplo de captura incompleta:

> Datos pendientes
>
> Deja pendiente la evaluación de la medida de persona joven por falta de la fecha de nacimiento de la persona suplente.

Los mensajes deben identificar ámbito, hecho y consecuencia concreta. Evitar «registro inválido», «incumple la ley» o «cumple» cuando solo se ha revisado la captura.

## 6. Universo de evaluación

1. Determinar proceso, elección, principio, territorio, sujeto y cobertura aprobada antes de aplicar la regla.
2. Evaluar la fórmula con sus integrantes; una fórmula vacía nunca cuenta.
3. Consultar transversalmente las solicitudes del universo correspondiente, no solo la solicitud abierta.
4. Separar proyección de borradores, postulaciones presentadas y documentación verificada. No sumarlas entre sí.
5. Contar cada fórmula una sola vez dentro de un cómputo. Una fórmula de convenio puede beneficiar a varios sujetos cuando la regla lo dispone: eso no crea varias fórmulas.
6. Conservar por separado partido de origen para revisión, sujeto postulante y atribución del cómputo. Una candidatura común no se convierte en partido político.
7. En sustituciones, no sumar simultáneamente original y reemplazo pendiente al conjunto vigente. Mostrar la proyección por separado; después de la aprobación, considerar el reemplazo según su estado efectivo.
8. No contabilizar registros cancelados como vigentes. Los cortes históricos conservan su significado; no deben confundirse con la evaluación actual.

Si no se dispone de todo el universo autorizado necesario, informar evaluación parcial: nunca presentar un cero local como déficit global confirmado.

## 7. Contrato técnico propuesto

Una única implementación en `sii_api` alimentará SIRC y el panel de revisión del SII. Los clientes presentan resultados; no duplican las reglas electorales.

Cada resultado incluirá:

- Identificador estable y versión de regla; referencia al artículo y numeral aplicable.
- Ámbito evaluado y etapa: borrador, presentado o verificado.
- Resultado y nivel de atención opcional, con motivo de clasificación.
- Mensaje descriptivo, cantidad esperada y encontrada cuando corresponda.
- Motivos de inclusión, exclusión o imposibilidad de evaluación.
- Fecha de evaluación y versión de los datos necesarios para detectar resultados desactualizados.

La versión identifica la lógica aplicada, no incorpora un sistema nuevo de auditoría. Las observaciones no se devuelven como errores HTTP de guardado o presentación. El `valid` del contrato existente expresa impedimentos operativos; no se reutiliza como resultado de cumplimiento normativo.

La forma exacta de integrar estos campos en el contrato actual se fijará después de revisar recursos, esquemas Zod y consumidores. No reemplazar ni renombrar campos existentes sin pruebas de compatibilidad y orden de despliegue.

Actualizar evaluaciones tras cambios relevantes en integrantes, fechas, medida declarada, documentos, convenios, presentación, sustitución o cancelación. Los resultados antiguos no deben mostrarse como actuales mientras se recalculan.

El acceso sigue sujeto a permisos: el partido recibe el resultado necesario para su ámbito, sin identidades, expedientes o notas internas de otros partidos. La API aplicará este filtrado; ocultar elementos en pantalla no basta.

## 8. Matriz mínima de aceptación

En todos los casos electorales siguientes, la observación por sí misma permite guardar y presentar; la recepción no equivale a aprobación.

| Caso | Resultado esperado |
| --- | --- |
| MR, ambos integrantes menores de 31 al día de la elección | Fórmula computable preliminarmente para la medida de persona joven; verificación documental separada |
| Cumple 31 exactamente el día de la elección | No computa para la medida de persona joven; no se elimina la declaración |
| Tiene 30 el día de la elección y cumple 31 después | Satisface el límite superior de edad de la medida; no supone verificar toda la elegibilidad |
| MR, persona propietaria joven y persona suplente adulta mayor | Conserva ambas declaraciones; no computa para la medida de persona joven |
| Mismo caso, mínimo cubierto en otra solicitud | Información sobre la fórmula, sin déficit conjunto falso |
| Mismo caso, conjunto presentado sin otra fórmula computable | Observación conjunta separada, prioritaria si el universo y criterio están completos |
| Falta suplencia, fecha de nacimiento o fecha electoral | Datos pendientes; nunca «cumple» |
| Fórmula RP con personas jóvenes | La cuota MR del art. 54 no aplica; conserva los datos individuales |
| Declaración de persona joven con edad fuera del límite | Conserva declaración e informa diferencia; no bloquea ni corrige identidad automáticamente |
| Diversidad sexual en un solo integrante | Conserva autoadscripción; no presume homogeneidad para la regla específica del art. 55 |
| Fórmula del art. 55 homogénea en posición 1, 2 o 3 de Lista A | Cómputo preliminar sujeto a acreditación, no cuatro cuotas separadas |
| Misma fórmula en posición 4 | No cubre por sí sola el mínimo de primeros tres lugares; no impide su registro |
| Distrito XV sin declaración indígena | No exige la medida ni genera déficit territorial indígena |
| Declaración indígena en otro distrito | Permite declaración y evaluación documental aplicable |
| Fórmula joven en cobertura de coalición o candidatura común | Fórmula única; evaluar efecto del art. 54.2 para integrantes, sin alterar asignación de revisión |
| Ambigüedad de atribución en otra regla de convenio | Criterio institucional pendiente; no extrapolar el art. 54.2 a todas las medidas |
| Otra fórmula válida para el cómputo en una solicitud distinta | Incluida en el conjunto correcto; sin duplicar por consultas o relaciones |
| Original con sustitución pendiente | Original en conjunto vigente; reemplazo solo en proyección diferenciada |
| Sustitución aprobada o candidatura cancelada | Recalcular conjunto efectivo, sin doble conteo |
| Documento presente pero sin revisión | Recibido, no acreditado |
| Datos cambiaron después de calcular | Resultado pendiente de actualizar, no éxito vigente |
| Datos de otro partido necesarios para cálculo | Cómputo autorizado sin revelar expediente o información personal ajena |
| Sin permiso de acceso o archivo inseguro | Control operativo independiente; no desactivar por la política no bloqueante electoral |

Las pruebas deben cubrir tanto la función de cálculo como la presentación efectiva de solicitudes con observaciones. No basta probar que el mensaje se genera.

## 9. Consultas reservadas a las áreas correspondientes

- Confirmación de instrumentos y versiones aplicables al proceso, incluidas modificaciones posteriores al documento aportado.
- Interpretaciones identificadas en el análisis previo sobre paridad, bloques y candidaturas comunes; no extrapolar la regla de persona joven a esos ámbitos.
- Fechas de corte, denominadores y tratamiento de situaciones excepcionales para cada regla agregada.
- Cómputo simultáneo entre medidas cuando una persona o fórmula reúne varias condiciones.
- Tratamiento de expedientes pendientes de acreditación en cada indicador y criterios para elevar atención a prioridad.

Cada asunto pendiente se documentará con pregunta y efecto sobre el cálculo. Hasta resolverse, la regla afectada debe informar esa limitación y no emitir una conclusión definitiva.

## 10. Secuencia de entregas

1. **Esta entrega:** contrato, alcance y matriz; documentación únicamente.
2. **Documentada:** [contraste de reglas, controles, datos y contratos](sirc-motor-revision-previa-contraste-tecnico.md) en API, administración SII y SIRC.
3. **Siguiente, previa autorización:** piloto de la medida de persona joven: cálculo individual, fórmula y conjunto; edades a fecha electoral, MR y convenios. Pruebas no bloqueantes y de permisos antes de integrar interfaces.
4. Presentación de resultados a partidos y revisores, reutilizando componentes y convenciones existentes. Sin requerimientos automáticos ni cambios de resolución.
5. Ampliación a otras medidas y reglas únicamente con criterios confirmados y casos acordados.

Cada etapa se entrega y se autoriza por separado. No se ejecutan migraciones, reinicios de datos ni cambios en producción como parte de este documento.
