# Observaciones del expediente y postulación indígena

## Alcance de esta entrega

Se retira la asignación obligatoria de la medida indígena por territorio, incluido el Distrito XV. La medida permanece disponible en el catálogo y puede declararse voluntariamente. No se eliminan ni se cambian las declaraciones ya guardadas: corresponde confirmar que reflejan la postulación elegida.

Esta entrega no resuelve los criterios pendientes de consulta identificados en `sirc-analisis-lineamientos-aprobados-2026-2027.md`, ni sustituye el análisis de las áreas competentes. Tampoco implementa el motor normativo completo.

## Guardado, presentación y revisión

- La elección de distrito ya no impone ni bloquea la elección de medida indígena al guardar.
- En la comprobación previa a presentar, las fórmulas incompletas, personas con datos pendientes, documentos faltantes y diferencias en la medida declarada por integrantes se comunican como observaciones. No impiden por sí mismas presentar.
- Permanecen los controles de acceso, pertenencia y autorización del sujeto, siglado, vigencia de la etapa, estado y versión de la solicitud e integridad técnica. Una solicitud sin candidaturas sigue siendo un impedimento. Un archivo identificado como infectado debe reemplazarse antes de presentar.
- La presentación conserva las observaciones existentes dentro de la copia del expediente recibida. Recibir no equivale a aprobar.
- No se cambian en esta entrega las condiciones de resolución del panel de revisores ni los formularios generales de datos obligatorios.

## Qué significan los indicadores

Se distinguen las personas capturadas, los documentos recibidos y los documentos verificados. En las declaraciones indígenas se separan las fórmulas declaradas, las que tienen integrantes completos y las que tienen la medida verificada para sus integrantes.

Alcanzar una cantidad configurada se muestra como «Captura suficiente», no como aprobación del expediente. Los parámetros de cantidades y paridad existentes no se reinterpretan en esta entrega. Una fórmula vacía no cuenta como completa ni acreditada.

## Contrato de la API

`POST /api/sirc/applications/{id}/prevalidate` devuelve en `data`:

```json
{
  "valid": true,
  "issues": [],
  "observations": [
    {
      "code": "FORMULA_INCOMPLETE",
      "path": "registrations.1.members",
      "message": "La fórmula tiene integrantes pendientes de capturar."
    }
  ],
  "lock_version": 1
}
```

Ejemplo ilustrativo: `valid` expresa ausencia de impedimentos detectados por esta comprobación, no cumplimiento normativo ni garantía de que el plazo continúe abierto al presentar. `issues` conserva los impedimentos; `observations` contiene los pendientes de revisión. La acción de presentación vuelve a comprobar las condiciones y guarda `observations_at_submission` en su copia del expediente.

Los clientes admiten la ausencia de los nuevos campos para evitar errores de contrato durante el despliegue. Sin embargo, una API anterior conserva su comportamiento bloqueante: es necesario desplegar la API y ambos clientes para obtener el comportamiento completo.

## Verificación y despliegue

- Pruebas de presentación: 13 pruebas y 180 comprobaciones, incluyendo presentación sin personas/documentos/medida indígena, control de archivo infectado e idempotencia.
- Pruebas del cliente: 17 aprobadas en `applications.api.test.ts`, incluido el nuevo contrato de observaciones.
- Comprobación de tipos en ambos clientes; lint de los archivos modificados del SII y detector estático de impeccable sin incidencias.
- El lint global del SII mantiene errores ajenos a estos cambios; no se considera una comprobación global aprobada.
- Las pruebas de API se ejecutan en SQLite en memoria. No se reinició ni modificó la base habitual. Esta entrega no agrega migraciones ni requiere cambiar datos existentes.
- Sin inspección visual: corresponde al usuario.

## Siguiente entrega, previa autorización

Ampliar el motor informativo únicamente con criterios confirmados y casos de prueba acordados. Mantener por separado los asuntos pendientes de consulta y revisar expresamente las condiciones de resolución de los revisores antes de modificarlas.
