# Papelera de borradores del SIRC

En **Solicitudes**, las cuentas acreditadas pueden mover a la papelera un borrador de su partido aunque ya tenga candidaturas y archivos. La papelera muestra la fecha y la hora límite para recuperarlo. Al restaurarlo, vuelve a la lista con el mismo número y contenido.

El plazo vence a la misma hora local, dos días naturales después. Las solicitudes presentadas, los expedientes físicos y los borradores compartidos de convenio quedan fuera de esta acción.

## Despliegue y mantenimiento

1. Aplica la migración incremental de `sii_api` que agrega `deleted_at` y `trash_expires_at` a `registration_applications`. No requiere reiniciar la base de datos.
2. Despliega la API y el cliente. Verifica que el servidor ejecute el programador de Laravel. La tarea `sirc:purge-expired-drafts` busca borradores ya vencidos cada cinco minutos. La recuperación queda deshabilitada en cuanto vence el plazo, aunque el borrado definitivo siga pendiente.
3. Verifica el resultado con un borrador de prueba que incluya una candidatura y un documento. Confirma que reaparezca completo después de restaurarlo y que una solicitud presentada no pueda retirarse.

La limpieza borra únicamente borradores vencidos que no se presentaron. Conserva archivos heredados y datos de personas que aparecen en otros registros o que respaldan una bitácora de acceso. Si el almacenamiento no responde, la tarea conserva el borrador vencido fuera de la papelera y vuelve a intentar la limpieza.
