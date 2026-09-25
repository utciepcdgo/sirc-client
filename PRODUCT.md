# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas responsables de registro designadas por partidos políticos o
acreditadas para candidaturas independientes. Trabajan con
plazos legales, expedientes extensos y documentos sensibles.

## Product Purpose

SIRC permite preparar, guardar, validar, presentar y dar seguimiento a
solicitudes de registro de candidaturas. El producto tiene éxito cuando la
persona usuaria entiende el estado del expediente, identifica lo pendiente y
ejecuta la siguiente acción permitida sin perder trazabilidad.

## Positioning

Es una mesa de trabajo de expedientes electorales conectada directamente al
contrato, permisos, alcances y reglas jurídicas de `sii_api`; la interfaz guía
la captura, pero la API conserva la autorización y la verdad del proceso.

## Operating Context

El trabajo incluye solicitudes, candidaturas, fórmulas, personas propietarias y
suplentes, documentos, prevalidación, requerimientos, resoluciones, folios,
versiones y plazos. La sesión se comparte con el ecosistema SII mediante
Laravel Sanctum, cookies HttpOnly y protección CSRF.

## Capabilities and Constraints

- `RegistrationApplication` es la solicitud agrupadora y
  `CandidacyRegistration` una candidatura hija.
- La experiencia autenticada es client-first y usa TanStack Router, Query,
  Form y Table.
- La interfaz no replica reglas jurídicas ni inventa estados o endpoints.
- Los cambios jurídicos usan comandos explícitos; no se presentan como
  actualizaciones optimistas.
- Datos personales, secretos de sesión y expedientes sensibles no se persisten
  en almacenamiento web.
- La aplicación es un producto final: el texto visible debe servir a la tarea,
  no explicar la arquitectura ni enseñar cómo funciona la API.

## Brand Commitments

El nombre visible es “Registro de Candidaturas” y la abreviatura operativa es
“SIRC”. La interfaz adopta el sistema de diseño de `sii-client` —sus tokens,
su shell de sidebar y su carácter sobrio, preciso y confiable— para que ambos se
sientan un solo producto. La base es neutra (tinta sobre papel) y el color es
funcional: el rojo señala lo destructivo y un acento configurable, compartido
con SII, resalta acción y datos. El color nunca es la única señal de estado.

## Evidence on Hand

- `docs/sirc-frontend-implementation-plan.md`
- Contratos y documentación SIRC en `sii_api/docs/`
- Implementación y convenciones vigentes de `sii-client`
- Componentes shadcn base-nova instalados en `src/components/ui/`

No deben fabricarse testimonios, métricas, resultados electorales ni afirmaciones
institucionales que no estén respaldadas por la API o la documentación.

## Product Principles

- Mostrar primero estado, plazo y siguiente acción.
- Hacer visible el alcance sin convertirlo en explicación técnica.
- Mantener una sola fuente de verdad remota: `sii_api`.
- Priorizar densidad escaneable y controles familiares.
- Comunicar estados por texto, forma e icono; nunca sólo por color.

## Accessibility & Inclusion

La interfaz debe mantener contraste AA, navegación completa por teclado, foco
visible, etiquetas accesibles, áreas táctiles suficientes, mensajes de estado
anunciables y respeto a `prefers-reduced-motion`. Las tablas deben conservar
legibilidad mediante desplazamiento horizontal antes que comprimir columnas.
