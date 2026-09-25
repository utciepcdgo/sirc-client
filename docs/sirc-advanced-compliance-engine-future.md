# Motor avanzado de cumplimiento — propuesta para una fase futura

## Estado de esta propuesta

Este documento describe una ampliación futura. **No forma parte de la función reducida implementada actualmente** y no debe usarse para interpretar el comportamiento vigente del SIRC.

La versión actual busca responder tres preguntas sencillas durante la captura:

1. ¿Cuántas personas se han capturado y cómo se distribuyen por sexo?
2. ¿El conjunto de postulaciones de cada partido alcanza el porcentaje mínimo de mujeres propietarias?
3. ¿Cuántas fórmulas se han registrado para cada medida compensatoria y cuántas faltan para cubrir el mínimo definido?

La postulación indígena conserva un tratamiento distinto: se exige en cada distrito designado y puede declararse también en otros espacios. Por esa razón no se reduce a una cantidad manual.

## Configuración base vigente

Cuando un proceso electoral todavía no tiene una configuración propia, la API utiliza estos valores:

```json
{
  "parity": {
    "aggregate": {
      "enabled": true,
      "minimum_female_primary_ratio": 0.5,
      "enforce_after_registrations": 15
    }
  },
  "affirmative_actions": {
    "minimums": {
      "sexual_diversity": {
        "legislative": 2,
        "municipal": 2
      },
      "disability": {
        "legislative": 1,
        "municipal": 1
      }
    }
  }
}
```

En la interfaz estos nombres internos se presentan con lenguaje directo:

- `minimum_female_primary_ratio`: porcentaje mínimo de mujeres propietarias.
- `enforce_after_registrations`: cantidad de fórmulas necesaria para que la comparación deje de ser preliminar.
- `legislative`: diputaciones.
- `municipal`: ayuntamientos.
- Un mínimo igual a cero: no existe una cantidad mínima que comparar para esa medida y tipo de elección.

## Qué problema resolvería la versión avanzada

La función reducida aplica una misma cantidad a todos los partidos dentro de cada tipo de elección. Una versión avanzada sería necesaria si un acuerdo aprobado establece reglas diferentes según el principio de elección, un territorio, una clase de sujeto de registro o un periodo específico.

También permitiría conservar con precisión qué conjunto de reglas se utilizó para evaluar una solicitud, aun cuando el Instituto prepare después una configuración distinta para otro momento del proceso.

## Capacidades propuestas

### Reglas con un alcance específico

Cada regla podría indicar a quién y dónde corresponde:

- Tipo de elección: diputaciones o ayuntamientos.
- Principio: mayoría relativa o representación proporcional.
- Sujeto de registro: partido político, coalición, candidatura común o candidatura independiente.
- Territorio: todo el estado, distritos determinados o municipios determinados.
- Carácter de la candidatura: propietaria, suplente o fórmula completa.

La interfaz debería expresar el resultado como una oración antes de guardar, por ejemplo:

> Cada partido político deberá registrar al menos dos fórmulas de diversidad sexual en diputaciones de mayoría relativa.

### Vigencia y versiones

Las reglas se agruparían en versiones. Una versión preparada podría corregirse libremente; una versión utilizada por solicitudes presentadas quedaría cerrada para consulta.

Esto permitiría:

- Preparar cambios sin alterar el registro en curso.
- Saber qué versión se aplicó a cada solicitud.
- Comparar una versión nueva con la anterior antes de ponerla en uso.
- Evitar que una modificación posterior cambie el resultado histórico de una solicitud.

### Simulación antes de activar

Antes de utilizar una versión, el SII mostraría su efecto sobre los registros existentes sin cambiar su estado. La simulación respondería:

- Cuántos partidos cubrirían cada regla.
- Cuántos quedarían pendientes.
- Qué territorios o tipos de elección no tienen información suficiente.
- Qué reglas se contradicen o se superponen.

La simulación debe explicar los resultados con nombres y cantidades; nunca mostrar únicamente códigos internos.

### Resultado detallado para revisión

El equipo revisor podría consultar, por solicitud y por partido:

- Regla evaluada.
- Cantidad necesaria.
- Cantidad encontrada.
- Fórmulas que se contabilizaron.
- Fórmulas que quedaron fuera y la razón.
- Resultado: cumple, pendiente, no aplica o información insuficiente.

Este resultado sería una ayuda para la revisión, no una resolución automática. La determinación seguiría correspondiendo al IEPC.

## Modelo de información sugerido

La ampliación justificaría separar la configuración del campo general `rules_config` y crear estructuras propias:

- `sirc_compliance_rule_sets`: identifica cada versión y su estado.
- `sirc_compliance_rules`: contiene la regla, la cantidad y el porcentaje.
- `sirc_compliance_rule_scopes`: define elecciones, principios, sujetos y territorios a los que corresponde.
- `sirc_application_compliance_snapshots`: conserva el resultado utilizado al presentar una solicitud.

No se propone crear estas tablas mientras la configuración reducida sea suficiente. Añadirlas ahora introduciría mantenimiento sin resolver una necesidad inmediata.

## Experiencia de administración sugerida

La versión avanzada debería ser una página, no un diálogo. Su composición mínima sería:

1. Lista de versiones y estado.
2. Editor de reglas en filas, con filtros por tipo de elección y alcance.
3. Oración legible que traduzca cada regla.
4. Panel de advertencias por contradicciones o campos incompletos.
5. Vista previa del resultado antes de activar.

La edición por lotes sería necesaria para aplicar una misma regla a varios distritos o municipios sin repetir capturas.

## Camino de migración desde la función reducida

1. Crear una versión inicial a partir de los valores guardados en `electoral_processes.rules_config`.
2. Convertir el porcentaje de paridad en una regla estatal por partido y tipo de elección.
3. Convertir cada mínimo de medida compensatoria en una regla por tipo de elección.
4. Mantener la obligación indígena como regla territorial derivada de los distritos designados.
5. Comparar los resultados del motor nuevo y del cálculo actual con datos de prueba.
6. Cambiar la lectura al nuevo modelo únicamente cuando ambos resultados coincidan.

La migración debe conservar la configuración anterior hasta completar la verificación y permitir volver a ella sin pérdida de información.

## Pruebas necesarias antes de implementar esta fase

- Un partido con postulaciones directas y postulaciones dentro de una coalición.
- Una coalición parcial o flexible con siglado distinto por distrito, carácter y posición.
- Una candidatura común con partidos de origen distintos.
- Una candidatura independiente limitada a un distrito o municipio.
- Diputaciones de mayoría relativa y representación proporcional.
- Ayuntamientos con presidencia, sindicatura y regidurías.
- Distritos con postulación indígena obligatoria y fórmulas indígenas adicionales fuera de ellos.
- Reglas que se superponen, se contradicen o no encuentran registros suficientes.

## Criterio para decidir su implementación

Conviene iniciar esta fase sólo cuando exista una regla aprobada que la configuración reducida no pueda expresar de manera fiel. Hasta entonces, la solución actual ofrece una operación más clara: pocas cantidades, un resultado entendible y ninguna carga de administración innecesaria.
