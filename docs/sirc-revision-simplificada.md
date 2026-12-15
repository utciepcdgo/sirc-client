# Revisión de expedientes del SIRC

El cotejo se hace por candidatura. El folio reúne su avance, pero el cierre de una candidatura no cierra la revisión de su compañera de fórmula. La resolución administrativa registra, por separado, la procedencia o improcedencia.

- Un documento digital puede quedar revisado o marcado como no válido. Si no hay archivo, se puede registrar que se revisó en papel. Para los documentos obligatorios que tampoco se recibieron en papel, se registra «No presentado».
- La observación al cerrar el cotejo es opcional y sólo se consulta en el SII. No genera notificaciones ni acciones para el partido.
- Una corrección o sustitución presentada desde el expediente anterior queda vinculada a ese folio. La nueva presentación muestra cuántas candidaturas cambiaron y cuáles; el detalle identifica los datos y documentos afectados.

## Despliegue

Actualizar la API y ambos clientes en la misma ventana de despliegue. En la API, las migraciones de `2026_12_14` agregan el cotejo y devuelven los expedientes con requerimientos pendientes a «En revisión». La segunda migración elimina exclusivamente las tablas `registration_requirements`, `requirement_responses` y `requirement_response_documents`: hay que respaldarlas antes del despliegue si se necesita conservar su contenido. El código no puede restaurar esos datos con un rollback.

No se requiere reiniciar la base ni ejecutar el comando de reinicio del SIRC. Verificar en un entorno de pruebas la apertura de un folio anterior, el cierre de una candidatura, el acceso a una corrección presentada y el registro de la resolución.
