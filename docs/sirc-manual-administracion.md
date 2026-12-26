# Manual de administración del SIRC

## Índice

1. [Preparar el proceso electoral](#1-preparar-el-proceso-electoral)
    - [1.1. Entrar a la administración](#11-entrar-a-la-administración)
    - [1.2. Crear el proceso y registrar las fechas](#12-crear-el-proceso-y-registrar-las-fechas)
    - [1.3. Revisar o corregir el calendario](#13-revisar-o-corregir-el-calendario)
    - [1.4. Habilitar las elecciones](#14-habilitar-las-elecciones)
    - [Revisar los datos del proceso](#revisar-los-datos-del-proceso)
2. [Geografía electoral](#2-geografía-electoral)
    - [2.1. Registrar o corregir un distrito](#21-registrar-o-corregir-un-distrito)
    - [2.2. Exportar la geografía](#22-exportar-la-geografía)
    - [2.3. Preparar un CSV](#23-preparar-un-csv)
    - [2.4. Revisar y aplicar el CSV](#24-revisar-y-aplicar-el-csv)
3. [Sujetos de registro](#3-sujetos-de-registro)
    - [3.1. Vincular partidos políticos](#31-vincular-partidos-políticos)
    - [3.2. Registrar una coalición o candidatura común](#32-registrar-una-coalición-o-candidatura-común)
    - [3.3. Configurar la cobertura y el siglado](#33-configurar-la-cobertura-y-el-siglado)
    - [3.4. Aprobar o consultar un convenio](#34-aprobar-o-consultar-un-convenio)
    - [3.5. Registrar una persona aspirante independiente](#35-registrar-una-persona-aspirante-independiente)
    - [Revisar los sujetos antes de preparar los bloques](#revisar-los-sujetos-antes-de-preparar-los-bloques)
4. [Bloques de competitividad](#4-bloques-de-competitividad)
    - [4.1. Elegir el origen de los datos](#41-elegir-el-origen-de-los-datos)
    - [4.2. Descargar y llenar la plantilla CSV](#42-descargar-y-llenar-la-plantilla-csv)
    - [4.3. Importar el CSV](#43-importar-el-csv)
    - [4.4. Preparar bloques sin importar un archivo](#44-preparar-bloques-sin-importar-un-archivo)
    - [4.5. Confirmar y comprobar la versión](#45-confirmar-y-comprobar-la-versión)
5. [Medidas compensatorias](#5-medidas-compensatorias)
    - [5.1. Agregar o editar una medida](#51-agregar-o-editar-una-medida)
    - [5.2. Configurar los documentos de acreditación](#52-configurar-los-documentos-de-acreditación)
    - [5.3. Fijar un mínimo general por elección](#53-fijar-un-mínimo-general-por-elección)
    - [5.4. Fijar un mínimo de diputaciones por principio](#54-fijar-un-mínimo-de-diputaciones-por-principio)
6. [Accesos de captura y equipos de revisión](#6-accesos-de-captura-y-equipos-de-revisión)
    - [6.1. Crear un acceso individual](#61-crear-un-acceso-individual)
    - [6.2. Autorizar la captura y la presentación para todo un convenio](#62-autorizar-la-captura-y-la-presentación-para-todo-un-convenio)
    - [6.3. Crear un equipo e incorporar a sus integrantes](#63-crear-un-equipo-e-incorporar-a-sus-integrantes)
    - [6.4. Asignar los partidos de origen a los equipos](#64-asignar-los-partidos-de-origen-a-los-equipos)
7. [Verificar la configuración y abrir el registro](#7-verificar-la-configuración-y-abrir-el-registro)
    - [7.1. Revisar y resolver los pendientes](#71-revisar-y-resolver-los-pendientes)
    - [7.2. Marcar el proceso como configurado](#72-marcar-el-proceso-como-configurado)
    - [7.3. Comprobar o realizar la apertura](#73-comprobar-o-realizar-la-apertura)
8. [Concentrado de registros](#8-concentrado-de-registros)
    - [8.1. Buscar una candidatura](#81-buscar-una-candidatura)
    - [8.2. Filtrar los resultados](#82-filtrar-los-resultados)
    - [8.3. Consultar los datos o el expediente](#83-consultar-los-datos-o-el-expediente)
    - [8.4. Consultar y copiar observaciones](#84-consultar-y-copiar-observaciones)
9. [Captura física](#9-captura-física)
    - [9.1. Habilitar un espacio por carácter](#91-habilitar-un-espacio-por-carácter)
    - [9.2. Guardar un expediente físico](#92-guardar-un-expediente-físico)
    - [9.3. Consultar las candidaturas capturadas](#93-consultar-las-candidaturas-capturadas)
10. [Listas y bases oficiales](#10-listas-y-bases-oficiales)
    - [10.1. Generar la base](#101-generar-la-base)
    - [10.2. Elegir las columnas](#102-elegir-las-columnas)
    - [10.3. Descargar la base y abrirla en Excel](#103-descargar-la-base-y-abrirla-en-excel)

[Lista de verificación](#lista-de-verificación)

- [Antes de abrir el registro](#antes-de-abrir-el-registro)
- [Durante la recepción y la consulta de expedientes](#durante-la-recepción-y-la-consulta-de-expedientes)
- [Al preparar la base oficial](#al-preparar-la-base-oficial)

## 1. Preparar el proceso electoral

Tenga a la mano el código del proceso y el calendario autorizado. De ahí se toman la fecha de la jornada electoral y las fechas y horas de recepción de solicitudes.

### 1.1. Entrar a la administración

1. Inicie sesión en el SII con una cuenta autorizada para administrar el SIRC.
2. En el menú lateral, abra **Registro de Candidaturas** y seleccione **Administración del SIRC**. El menú está en **Secretaría Técnica**.
3. En el menú de la administración, abra **Configuración** y seleccione **Proceso electoral**.

![Ruta del menú: Secretaría Técnica, Registro de Candidaturas, Administración del SIRC, Configuración, Proceso electoral.](./sirc-manual-ilustraciones/01-entrada-al-proceso.svg)

El selector **Proceso electoral**, arriba del contenido, indica sobre qué proceso se trabaja. Revise el código antes de guardar cambios. Si el proceso ya está registrado, selecciónelo y pase a la sección [Revisar o corregir el calendario](#13-revisar-o-corregir-el-calendario).

Si la cuenta no muestra **Administración del SIRC** o **Proceso electoral**, solicite al personal responsable del SII que revise los permisos de la cuenta.

### 1.2. Crear el proceso y registrar las fechas

1. Pulse **Crear proceso**. Si ya hay otros procesos, el botón está en **Registro de procesos**.
2. En **Nuevo proceso electoral**, complete los campos:

   | Campo | Dato que se registra |
   | --- | --- |
   | **Código** | Identificador del proceso. Admite letras mayúsculas, números y guiones. El SII genera el nombre a partir del código. |
   | **Área administradora** | Área responsable del proceso. El campo es opcional y admite **Sin área asignada**. |
   | **Jornada electoral** | Fecha de la elección. |
   | **Apertura del registro** | Fecha y hora previstas para iniciar la recepción de solicitudes. |
   | **Cierre del registro** | Fecha y hora previstas para terminar la recepción. Deben ser posteriores a las de apertura. |

3. Revise las horas en horario de la Ciudad de México. Por ejemplo, 13:00 corresponde a la una de la tarde.
4. Pulse **Crear proceso** al pie del formulario. El SII muestra el aviso **Proceso creado** y agrega el proceso con estado **Borrador**.
5. En el selector **Proceso electoral**, elija el código recién registrado. Compruebe que la ficha muestre el proceso correcto.

![Crear proceso abre Nuevo proceso electoral. El botón Crear proceso del formulario guarda el alta.](./sirc-manual-ilustraciones/01-crear-proceso.svg)

Guardar el calendario no abre el registro. La apertura requiere completar la configuración.

### 1.3. Revisar o corregir el calendario

1. Seleccione el proceso por su código en **Proceso electoral**.
2. Revise **Apertura del registro**, **Cierre del registro** y **Jornada electoral** en la ficha del proceso.
3. Para corregir un dato, pulse **Editar datos y fechas**. Cambie el campo correspondiente en **Editar proceso electoral** y pulse **Guardar cambios**.
4. Verifique en la ficha que aparezcan las nuevas fechas y horas.

![Editar datos y fechas abre Editar proceso electoral. Guardar cambios confirma la corrección.](./sirc-manual-ilustraciones/01-editar-calendario.svg)

**Editar datos y fechas** aparece para las cuentas con permiso de administración mientras el proceso está en **Borrador**. Si el botón no aparece, revise primero el código y el estado del proceso seleccionado.

### 1.4. Habilitar las elecciones

1. En **Proceso electoral**, abra la pestaña **General** y busque **Habilitar elecciones**.
2. Marque las elecciones que corresponden al proceso: **Diputaciones**, **Ayuntamientos** o **Gubernatura**. Puede marcar más de una. **Diputaciones** incluye mayoría relativa y representación proporcional.
3. Pulse **Guardar elecciones**. El aviso **Elecciones habilitadas actualizadas** confirma el guardado.
4. Compruebe que las casillas sigan marcadas y que desaparezca el aviso **Cambios sin guardar**.

![En General, Habilitar elecciones contiene las casillas Diputaciones, Ayuntamientos y Gubernatura, y el botón Guardar elecciones. Diputaciones aparece marcada como ejemplo.](./sirc-manual-ilustraciones/01-habilitar-elecciones.svg)

El botón **Guardar elecciones** queda deshabilitado si no se marcó al menos una elección o si no hay cambios por guardar. La selección sólo se puede modificar en **Borrador**, con permiso de administración.

### Revisar los datos del proceso

- El código de la ficha coincide con el proceso que se está preparando.
- La jornada electoral y las horas de apertura y cierre coinciden con el calendario autorizado.
- Las elecciones correspondientes están guardadas.
- El proceso sigue en **Borrador**.

Continúe con **Geografía electoral** y **Sujetos de registro**. Deje **Marcar como configurado** para el final de la preparación: esa acción bloquea la edición de las fechas, las elecciones y la geografía.

## 2. Geografía electoral

Seleccione el **Proceso electoral**. En el menú de la administración, abra **Configuración** y seleccione **Geografía electoral**. La tabla **Distritos electorales** muestra la cabecera y la cobertura de cada distrito.

La geografía se puede editar e importar mientras el proceso esté en **Borrador**. El aviso **Geografía en solo lectura** indica que la pantalla está disponible para consulta.

### 2.1. Registrar o corregir un distrito

1. En **Distritos electorales**, pulse **Nuevo distrito**. Para corregir uno existente, localice su fila y pulse el botón del lápiz, identificado como **Editar distrito** seguido del número romano.
2. Revise **Número**, **Romano**, **Nombre** y **Cabecera distrital**. Capture **Localidad cabecera** cuando corresponda y compruebe el **Estado** del distrito.
3. Pulse **Crear distrito** para el alta o **Guardar cambios** para una corrección.
4. En la columna **Cobertura**, pulse el botón que indica cuántos municipios tiene el distrito. En **Cobertura municipal**, marque los municipios y elija **Completa** o **Parcial** para cada uno.
5. Revise la lista completa y pulse **Guardar cobertura**. El guardado reemplaza la cobertura anterior del distrito. La cabecera siempre forma parte de la lista.

![En Distritos electorales, Nuevo distrito abre el formulario Nuevo distrito electoral, con el botón Crear distrito.](./sirc-manual-ilustraciones/02-crear-distrito.svg)

![En la columna Cobertura, el número de municipios abre Cobertura municipal. Ahí se elige Completa o Parcial y se pulsa Guardar cobertura.](./sirc-manual-ilustraciones/02-cobertura-municipal.svg)

### 2.2. Exportar la geografía

1. Confirme que el selector **Proceso electoral** muestre el proceso que desea copiar.
2. En **Importar y exportar geografía**, pulse **Exportar CSV**.
3. Localice el archivo en las descargas del navegador. Guarde una copia sin editar antes de preparar una importación.

La descarga contiene los distritos, las cabeceras y las relaciones con sus municipios. Si el SII indica que un distrito tiene cabecera o cobertura incompleta, corrija ese distrito antes de volver a exportar.

### 2.3. Preparar un CSV

Puede partir de una exportación existente. Para preparar un archivo desde cero, abra **Importar CSV** y pulse **Descargar plantilla**. Guarde el archivo como CSV UTF-8, con un tamaño máximo de 1 MB.

| Columna | Dato que se captura |
| --- | --- |
| `DISTRITO` | Número del distrito en cifras. Por ejemplo, `7`, no `VII`. |
| `CABECERA_MUNICIPAL` | Nombre del municipio cabecera, tal como aparece en el catálogo del SII. Se repite en todas las filas del mismo distrito. |
| `MUNICIPIO` | Nombre de uno de los municipios que forman parte del distrito. Incluya una fila para el municipio cabecera. |
| `COBERTURA` | `TOTAL` si el distrito comprende todo el municipio; `PARCIAL` si comprende sólo una parte. |

Agregue una fila por cada relación entre un distrito y un municipio. No repita la misma relación. El siguiente ejemplo muestra el formato; la cobertura se captura según la configuración autorizada del proceso.

```csv
DISTRITO,CABECERA_MUNICIPAL,MUNICIPIO,COBERTURA
7,SANTIAGO PAPASQUIARO,SANTIAGO PAPASQUIARO,TOTAL
7,SANTIAGO PAPASQUIARO,TEPEHUANES,TOTAL
```

La exportación puede incluir `CABECERA_LOCALIDAD` como última columna. Si la conserva, use la misma localidad en todas las filas del distrito. Una celda vacía en esa columna quita la localidad registrada para el distrito; omita la columna si desea conservar ese dato.

### 2.4. Revisar y aplicar el CSV

1. Confirme el proceso de destino y pulse **Importar CSV**.
2. En **Archivo de geografía**, pulse **Seleccionar CSV**. Elija el archivo y pulse **Revisar archivo**.
3. Revise la cabecera y el **Resultado** de cada distrito. Preste atención a **Relaciones retiradas**: indica los municipios que dejarán de formar parte de ese distrito.
4. Si el resultado coincide con la configuración esperada, pulse **Aplicar configuración**. El aviso **Geografía importada** confirma el cambio.
5. En **Distritos electorales**, compruebe las cabeceras y la cobertura de los distritos que cambió.

![Importar y exportar geografía ofrece Exportar CSV e Importar CSV. En Archivo de geografía se puede descargar la plantilla, seleccionar el CSV, revisar el archivo y aplicar la configuración.](./sirc-manual-ilustraciones/02-geografia-csv.svg)

**Revisar archivo** no guarda cambios. **Aplicar configuración** reemplaza la cobertura de los distritos incluidos en el CSV. Los demás distritos y el catálogo de municipios no cambian. Incluya todos los municipios de cada distrito que vaya a actualizar, aunque sólo cambie uno.

La revisión previa dura 15 minutos. Si vence, pulse **Revisar archivo** de nuevo. Si aparece **No se importó la geografía**, corrija el archivo, vuelva a seleccionarlo y revise el nuevo resultado antes de aplicar.

## 3. Sujetos de registro

Vincule primero a los partidos en **Sujetos de registro**. La lista de partidos del proceso se usa para integrar los convenios. Desde ese mismo menú se registran las candidaturas independientes.

### 3.1. Vincular partidos políticos

1. Abra **Sujetos de registro** y seleccione **Partidos políticos**.
2. En **Partidos del proceso**, busque cada partido por nombre o siglas y marque su casilla.
3. Revise la selección y pulse **Guardar cambios**. El aviso **Partidos políticos actualizados** confirma el guardado.
4. Compruebe el total en **Partidos vinculados** y verifique que quedaron marcados los partidos previstos.

![En Sujetos de registro, Partidos políticos abre Partidos del proceso, con el buscador de partidos y el botón Guardar cambios.](./sirc-manual-ilustraciones/03-vincular-partidos.svg)

Esta pantalla vincula partidos que ya existen en el catálogo. No crea cuentas de acceso al SIRC.

### 3.2. Registrar una coalición o candidatura común

1. Abra **Sujetos de registro** y seleccione **Coaliciones y candidaturas comunes**.
2. En **Convenios registrados**, pulse **Nueva coalición o candidatura**.
3. Capture el **Nombre oficial** y las **Siglas**, si las hay. En **Modalidad**, seleccione **Coalición total**, **Coalición parcial**, **Coalición flexible** o **Candidatura común**, según el convenio.
4. Capture el **Número de acuerdo**. El SII lo requiere para aprobar el convenio. Para una candidatura común, cargue la imagen oficial en **Emblema conjunto oficial**.
5. Pulse **Crear coalición o candidatura**. El convenio queda en **Borrador**.

![En Convenios registrados, Nueva coalición o candidatura abre Nueva coalición o candidatura común. El botón Crear coalición o candidatura guarda el alta.](./sirc-manual-ilustraciones/03-crear-convenio.svg)

### 3.3. Configurar la cobertura y el siglado

1. Abra el menú de tres puntos del convenio y seleccione **Integración y cobertura**.
2. En **Seleccionar los partidos integrantes**, marque los partidos que firmaron el convenio. En **Seleccionar las elecciones cubiertas**, marque las elecciones que abarca. Se requieren al menos dos partidos y una elección para pulsar **Continuar al siglado**.
3. En **Matriz de siglado**, seleccione la elección y pulse **Agregar cargo**. Para incorporar varios cargos, use **Generar por lote**. Seleccione las demarcaciones y los cargos que correspondan y pulse **Generar cargos**. Esta opción omite los cargos que ya están en la matriz.
4. Revise el **Cargo** y el territorio de cada fila. En diputaciones, **Distrito Electoral Local** muestra el número romano y la cabecera, por ejemplo, «I - Durango». En ayuntamientos, revise **Municipio** y, si se trata de una **Regiduría**, compruebe también su posición. En **Propietario** y **Suplente**, el emblema identifica a cada partido. Seleccione **Mismo partido** si el convenio asigna ambos caracteres al mismo partido.
5. Use el filtro **Por revisar** para localizar filas incompletas o duplicadas. Pulse **Guardar configuración** cuando la matriz coincida con el convenio. El aviso **Integración y siglado guardados** confirma el cambio.

![En Integración y cobertura, Continuar al siglado abre Matriz de siglado. La matriz permite agregar cargos uno a uno o por lote y guardar la configuración.](./sirc-manual-ilustraciones/03-integracion-y-siglado.svg)

Ejemplo: si el convenio asigna en el distrito 4 la candidatura propietaria al Partido A y la suplencia al Partido B, seleccione cada partido en su columna. El siglado identifica al partido que postula en cada carácter.

### 3.4. Aprobar o consultar un convenio

1. Antes de aprobar, confirme el número de acuerdo, los partidos integrantes y el siglado. Cada elección cubierta debe tener al menos un cargo siglado. Compare la matriz completa con el convenio.
2. Regrese a **Convenios registrados**. En el menú de tres puntos del convenio, seleccione **Aprobar convenio** y confirme con **Aprobar**.
3. Compruebe que el estado sea **Aprobado**. Para ver la configuración guardada, abra el mismo menú y elija **Consultar integración y siglado**. Esta opción está disponible para consulta aunque el registro esté abierto.

![El menú de tres puntos muestra Aprobar convenio en Borrador y Consultar integración y siglado en Aprobado.](./sirc-manual-ilustraciones/03-aprobar-y-consultar-convenio.svg)

### 3.5. Registrar una persona aspirante independiente

1. Abra **Sujetos de registro** y seleccione **Candidaturas independientes**.
2. En **Aspirantes registrados**, pulse **Nuevo aspirante**.
3. Capture **Nombre completo**, **Folio de solicitud** y **Correo para notificaciones**. En **Tipo de elección**, elija **Distrito local** o **Municipio** y seleccione la demarcación correspondiente. El expediente queda limitado a un solo distrito o municipio.
4. Pulse **Crear expediente**. Compruebe que la persona aparezca en la lista con estado **Aspirante**.
5. Cuando corresponda registrar la autorización, abra el menú de tres puntos y seleccione **Autorizar**. En **Autorizar aspirante**, pulse **Autorizar**. El estado cambia a **Autorizado**. Si la acción no se completa, verifique que el expediente tenga folio, correo y demarcación.

![Nuevo aspirante abre el formulario que se guarda con Crear expediente. El menú del expediente ofrece Autorizar y abre la confirmación Autorizar aspirante.](./sirc-manual-ilustraciones/03-expediente-independiente.svg)

La autorización del expediente y el acceso de una persona responsable al SIRC son pasos distintos. La cuenta se configura después en **Accesos de captura**.

### Revisar los sujetos antes de preparar los bloques

- Los distritos tienen cabecera y cobertura conforme a la configuración del proceso.
- Los partidos previstos están vinculados.
- Los convenios aprobados tienen el siglado revisado de cada elección cubierta.
- Los expedientes independientes indican el distrito o municipio que les corresponde.

Con la geografía y los partidos vinculados, continúe con **Bloques de competitividad**.

## 4. Bloques de competitividad

Seleccione el **Proceso electoral**. En la administración del SIRC, abra **Configuración** y seleccione **Bloques de competitividad**. Configure los bloques de **Diputaciones** y **Ayuntamientos** por separado. **Gubernatura** no requiere bloques.

Los cambios se guardan con el proceso en **Borrador** o **Configurado** y con el permiso correspondiente.

### 4.1. Elegir el origen de los datos

1. Abra **Origen de los datos** y localice la fila del partido y la elección.
2. En la columna **Origen**, seleccione **Histórico** para clasificar con resultados oficiales de una elección anterior. Seleccione **Predeterminado** para un partido sin resultados históricos, como uno de nuevo registro.
3. Compruebe que aparezca **Origen actualizado**. El cambio se guarda al seleccionar la opción.

![En Origen de los datos, cada fila tiene un selector Origen con las opciones Histórico y Predeterminado.](./sirc-manual-ilustraciones/04-origen-de-los-bloques.svg)

Con **Histórico**, el SIRC ordena los territorios del mayor al menor porcentaje oficial. Con **Predeterminado**, ordena los distritos por número ascendente y los municipios según su orden en el catálogo. En ambos casos distribuye los territorios en **Alta**, **Media** y **Baja**.

### 4.2. Descargar y llenar la plantilla CSV

1. Abra **Importación** y, en **Tipo de elección**, seleccione **Diputaciones** o **Ayuntamientos**.
2. Pulse **Descargar plantilla**. Use un archivo por elección. La plantilla incluye a los partidos de ambos orígenes y trae los datos de identificación del partido y del territorio.
3. Conserve los encabezados y los datos precargados. Complete las filas de acuerdo con su valor en `ORIGEN`:

   | Origen en el CSV | Qué se captura |
   | --- | --- |
   | `HISTORICO` | Capture los votos y el porcentaje oficial de cada territorio del partido. En `TOTAL_VOTOS`, use un entero sin separadores de miles, por ejemplo, `13423`. En `PORCENTAJE`, use un valor de 0 a 100, con punto decimal y sin el signo de porcentaje, por ejemplo, `26.21`. |
   | `PREDETERMINADO` | Conserve la fila y deje `TOTAL_VOTOS` y `PORCENTAJE` vacíos. No escriba ceros para llenar esas celdas. |

4. Guarde el archivo como CSV. Mantenga una sola fila por partido y territorio. Los partidos con origen `HISTORICO` deben incluir todos los territorios de la elección.

Encabezados de la plantilla de **Diputaciones**:

```csv
ID_PARTIDO_POLITICO,PARTIDO_POLITICO,DISTRITO,CABECERA,TOTAL_VOTOS,PORCENTAJE,ORIGEN
```

Encabezados de la plantilla de **Ayuntamientos**:

```csv
ID_PARTIDO_POLITICO,PARTIDO_POLITICO,ID_MUNICIPIO,MUNICIPIO,TOTAL_VOTOS,PORCENTAJE,ORIGEN
```

`ID_PARTIDO_POLITICO` es el identificador del partido y `PARTIDO_POLITICO` contiene sus siglas. El porcentaje se toma de los resultados oficiales; el SIRC lo usa para clasificar, sin calcularlo a partir de los votos. Para cambiar de origen, hágalo en **Origen de los datos** y descargue otra plantilla.

### 4.3. Importar el CSV

Importe el CSV si al menos un partido de la elección tiene origen **Histórico**. El SIRC toma sus resultados del archivo y genera el acomodo de los partidos con origen **Predeterminado**.

1. En **Importación**, compruebe el **Tipo de elección**.
2. En **Proceso de origen de los resultados**, elija el proceso anterior del que provienen los datos. Si no aparece, seleccione **Proceso no registrado** y escriba su código o referencia en **Referencia del proceso de origen**. No es necesario crear otro proceso en el SII.
3. En **Archivo de bloques**, pulse **Seleccionar archivo CSV** y elija el archivo preparado. Pulse **Validar archivo**.
4. Consulte **Resultado de la validación**. Si el estado es **Con errores**, pulse **Descargar errores** cuando el botón esté disponible. Consulte también los avisos de la pantalla. Corrija el CSV, seleccione el archivo corregido y vuelva a pulsar **Validar archivo**.
5. Cuando aparezca **Lista para confirmar**, revise la **Clasificación calculada** y siga los pasos para confirmar la versión.

![En Importación se elige el Tipo de elección y se descarga la plantilla. Para importar, se indica el Proceso de origen de los resultados, se selecciona el CSV y se pulsa Validar archivo.](./sirc-manual-ilustraciones/04-importar-bloques-csv.svg)

### 4.4. Preparar bloques sin importar un archivo

Esta opción está disponible para una elección en la que todos los partidos tienen origen **Predeterminado**.

1. En **Origen de los datos**, compruebe el origen de todos los partidos de esa elección.
2. Abra **Importación** y seleccione el **Tipo de elección**. La pantalla muestra **Acomodo predeterminado**.
3. Pulse **Preparar acomodo**. El aviso **Acomodo preparado** confirma que la propuesta está disponible para revisión. Este recorrido no requiere un CSV ni un proceso de origen.
4. Revise la **Clasificación calculada** por partido. Por ejemplo, con 15 distritos consecutivos del 1 al 15, **Alta** reúne del 1 al 5, **Media** del 6 al 10 y **Baja** del 11 al 15. Es una distribución por orden, sin votos ni porcentajes.

![En Importación, si todos los partidos de la elección tienen origen Predeterminado, aparece Acomodo predeterminado y el botón Preparar acomodo.](./sirc-manual-ilustraciones/04-acomodo-predeterminado.svg)

### 4.5. Confirmar y comprobar la versión

1. En **Resultado de la validación**, pulse **Confirmar versión**.
2. En **Confirmar nueva versión de bloques**, revise el aviso y pulse **Confirmar versión**. El SII sustituye los bloques vigentes de esa elección. Los de la otra elección se conservan.
3. Busque el aviso **Bloques confirmados**. En **Versión vigente**, compruebe que la clasificación guardada corresponda a la elección y a los partidos revisados.
4. Repita el recorrido para la otra elección, si aplica. Si **Requisito para abrir el registro** muestra **Pendiente**, consulte **Ámbitos sin bloques confirmados** para identificar qué partido y elección faltan.

![Desde Resultado de la validación, Confirmar versión abre Confirmar nueva versión de bloques. El segundo botón Confirmar versión guarda los bloques de la elección.](./sirc-manual-ilustraciones/04-confirmar-version-de-bloques.svg)

## 5. Medidas compensatorias

Seleccione el **Proceso electoral**. Abra **Configuración** y, dentro de **Proceso electoral**, entre en la pestaña **Medidas compensatorias**. Tenga a la mano los lineamientos del proceso para verificar qué medidas se habilitan, qué documentos las acreditan y qué mínimos corresponden.

Las medidas y los mínimos se pueden modificar en **Borrador** o **Configurado**, con permiso de administración.

### 5.1. Agregar o editar una medida

1. Pulse **Agregar medida** para abrir **Agregar medida compensatoria**. Para cambiar una medida existente, localícela en la tabla y pulse **Editar**. Se abre **Editar medida compensatoria**.
2. Al agregar una medida, use **Plantilla (opcional)** para copiar el **Nombre** y la lista de documentos. Seleccione **Sin plantilla** para capturarlos desde cero. La opción no aparece al editar una medida ya guardada.
3. Revise el **Nombre** y complete **Descripción** si hace falta precisar el alcance de la medida. En **Acreditación**, capture en **Fundamento** el documento y el artículo aplicables a ese proceso. La plantilla no llena ese campo.
4. Configure los **Documentos de acreditación** como se indica en el apartado siguiente. En **Comportamiento en la captura**, active **Solicitar detalle de género** sólo para las medidas que deban mostrar ese campo.
5. Revise **Habilitar medida para captura**. Mantenga la opción activa para que la medida se pueda seleccionar en una candidatura. Pulse **Agregar medida** o, si está editando, **Guardar cambios**.
6. Compruebe que la medida aparezca en la tabla. La columna **Disponibilidad** indica **Activa** o **Inactiva**. Una medida inactiva se conserva en el catálogo y no admite nuevas selecciones.

![En Medidas compensatorias, Agregar medida abre el formulario de alta con Plantilla (opcional) y el botón Agregar medida para guardar.](./sirc-manual-ilustraciones/05-agregar-medida.svg)

La medida para personas indígenas aparece con la etiqueta **Catálogo permanente**. Esta pantalla no permite editarla ni desactivarla.

### 5.2. Configurar los documentos de acreditación

En el formulario de la medida, busque el apartado **Acreditación**. Ahí se indica qué documentos se pedirán. Los archivos de cada persona se adjuntan después, durante la captura de la candidatura.

1. En **Documentos de acreditación**, revise los documentos que trajo la plantilla. Conserve los que correspondan a los lineamientos del proceso.
2. Para incluir otro, pulse **Agregar documento**. Capture el **Nombre del documento** y use **Indicaciones (opcional)** para aclarar qué debe contener o quién debe expedirlo. Si se admite uno de dos documentos, explique la alternativa en las indicaciones de un solo documento.
3. Pulse **Usar acta de nacimiento** si la medida se acredita con el acta que ya forma parte del expediente. El sistema reutiliza esa acta sin pedir otro archivo. El botón no aparece si el acta ya está en la lista.
4. Para retirar un documento de la lista, pulse la equis, identificada como **Quitar documento** seguido de su número. Revise la lista antes de guardar la medida.

![El apartado Acreditación contiene Fundamento y Documentos de acreditación, con los botones Agregar documento y Usar acta de nacimiento.](./sirc-manual-ilustraciones/05-documentos-de-acreditacion.svg)

La falta de un documento genera un aviso. La captura y la presentación pueden continuar. El personal revisor determina si la medida se acredita; adjuntar el archivo no basta. Las fórmulas pendientes o no acreditadas no cuentan para el mínimo.

### 5.3. Fijar un mínimo general por elección

1. En **Proceso electoral**, abra **Mínimos de postulación**.
2. En **Mínimos generales por elección**, ubique la fila de la medida activa.
3. Capture la cantidad de fórmulas en **Diputaciones** o **Ayuntamientos**, según corresponda. Escriba **0** en la columna donde no haya un mínimo general para esa medida.

![En Mínimos de postulación, Mínimos generales por elección muestra un campo por medida en las columnas Diputaciones y Ayuntamientos.](./sirc-manual-ilustraciones/05-minimos-por-eleccion.svg)

El mínimo general se compara por partido y por elección. En **Diputaciones**, reúne las fórmulas acreditadas sin distinguir el principio. Una regla de **Mayoría relativa** o **Representación proporcional** se configura por separado.

### 5.4. Fijar un mínimo de diputaciones por principio

1. En **Mínimos de diputaciones por principio**, localice **Mayoría relativa** para fórmulas distritales o **Representación proporcional** para fórmulas de la Lista A.
2. Capture el **Mínimo de fórmulas**. En **Medidas que cuentan**, marque las medidas que pueden cubrirlo. Un mínimo mayor que **0** requiere al menos una medida seleccionada.
3. En **Representación proporcional**, indique **Hasta la posición**. Por ejemplo, el valor **3** incluye las posiciones 1, 2 y 3. El mínimo no puede superar el número de posiciones consideradas.
4. Capture el **Fundamento** del mínimo. Use en ese campo la referencia que fija la cantidad de fórmulas y el alcance de la comparación.
5. Pulse **Guardar reglas** y compruebe que aparezca **Reglas guardadas**. Esta acción guarda los mínimos generales y los de cada principio.

![Los mínimos de diputaciones se configuran en Mayoría relativa y Representación proporcional. Hasta la posición aparece sólo en Representación proporcional. Guardar reglas guarda ambos mínimos.](./sirc-manual-ilustraciones/05-minimos-por-principio.svg)

Por ejemplo, en el proceso `PEL-2026-2027` el SII propone estos valores iniciales. Revise lo que está guardado en el proceso antes de modificarlo:

| Principio | Mínimo de fórmulas | Medidas que cuentan | Posiciones |
| --- | --- | --- | --- |
| **Mayoría relativa** | 1 | Persona joven | Fórmulas distritales |
| **Representación proporcional** | 1 | Discapacidad permanente, Diversidad sexual y personas no binarias, Persona adulta mayor o Persona migrante | De la 1 a la 3 de la Lista A |

Para cubrir un mínimo por principio, la persona propietaria y la suplente deben acreditar la misma medida de entre las seleccionadas. En el ejemplo de la Lista A basta una fórmula que acredite cualquiera de las cuatro medidas. Una fórmula cuenta una sola vez para ese mínimo.

La comparación muestra el avance y los faltantes sin bloquear la captura ni la presentación. La persona puede declarar una medida aunque no cuente para el mínimo de ese principio o posición.

## 6. Accesos de captura y equipos de revisión

Seleccione el **Proceso electoral**. En la administración del SIRC, abra **Organización** y seleccione **Accesos y equipos**. En **Accesos de captura** se autoriza a las personas que registran y, según su permiso, presentan candidaturas en el SIRC. En **Equipos de revisión** se asigna al personal del Instituto que revisa los expedientes en el SII.

### 6.1. Crear un acceso individual

1. En **Accesos de captura**, abra **Individuales** y pulse **Crear acceso**.
2. En **Nuevo acceso de captura**, llene **Nombre completo**, **Número telefónico** y **Dirección de correo electrónico**. La persona responsable usará ese correo para entrar al SIRC.
3. En **Sujeto de registro**, elija el partido político o la candidatura independiente que se le asignó. La lista muestra los partidos vinculados y las candidaturas independientes con estado **Autorizado** o **Registrado**.
4. Pulse **Crear acceso**. Compruebe que la cuenta aparezca con el **Sujeto de registro** correcto y el **Estado** en **Activo**.
5. En **Credenciales de acceso**, pulse **Copiar todo** antes de cerrar. La **Contraseña temporal** sólo se muestra una vez. Entregue los datos únicamente a la persona responsable por un medio seguro.

![En Accesos de captura, Individuales y Crear acceso abren Nuevo acceso de captura. Seleccione el Sujeto de registro y guarde con Crear acceso.](./sirc-manual-ilustraciones/06-acceso-individual.svg)

Para actualizar el contacto o emitir otra contraseña de un acceso individual, use **Editar datos** o **Generar contraseña** en el menú de tres puntos de la cuenta. Para retirar el acceso, elija **Revocar acceso** y confirme con el botón del mismo nombre. **Mostrar revocados** permite consultar las cuentas cuyo acceso se retiró.

### 6.2. Autorizar la captura y la presentación para todo un convenio

El convenio debe estar aprobado y tener espacios siglados. **Todo el convenio** permite a una cuenta capturar y presentar en esos espacios, incluidos los siglados a distintos partidos. La autorización no incluye candidaturas que los partidos postulen fuera del convenio.

1. En **Accesos de captura**, abra **Por convenio**. En **Accesos por convenio**, seleccione el **Convenio** y pulse **Asignar acceso**.
2. Para usar una cuenta de captura activa, elija **Cuenta existente** y seleccione a la **Persona responsable**. Para crearla, elija **Nueva cuenta** y llene **Nombre completo** y **Correo electrónico**. El campo **Teléfono (opcional)** puede quedar vacío. Si aún no hay cuentas disponibles, el formulario muestra directamente los datos de la nueva cuenta.
3. Compruebe que **Todo el convenio** esté activado. Pulse **Autorizar todo el convenio**.
4. Busque el aviso **Captura y presentación autorizadas para todo el convenio**. En la tabla queda una fila por cada partido con espacios siglados. Revise que para esa cuenta el **Estado** sea **Activo** y la **Presentación** figure como **Autorizada** en cada fila.
5. Si creó una cuenta, entregue los datos de **Credenciales de acceso** como se indica en el apartado anterior. Una cuenta existente conserva su contraseña.

![En Por convenio, seleccione el Convenio y pulse Asignar acceso. Active Todo el convenio y pulse Autorizar todo el convenio para permitir que una cuenta capture y presente todas las candidaturas sigladas.](./sirc-manual-ilustraciones/06-todo-el-convenio.svg)

Para ampliar una cuenta que ya tiene acceso a una parte del convenio, localice una de sus filas y, en el menú de tres puntos, elija **Ampliar acceso al convenio**. Confirme con **Autorizar todo el convenio**. No es necesario crear otra cuenta.

Para limitar una nueva asignación a un partido, desactive **Todo el convenio** y elija **Partido político**. **Autorizar presentación** concede el permiso de ese partido. La cuenta necesita autorización de presentación para todos los partidos con espacios siglados a fin de presentar la solicitud completa. En la tabla, **Revocar acceso** retira el permiso del partido de esa fila y conserva los demás accesos y las candidaturas ya capturadas.

### 6.3. Crear un equipo e incorporar a sus integrantes

1. En **Accesos y equipos**, abra **Equipos de revisión** y pulse **Crear equipo**.
2. En **Nuevo equipo de revisión**, llene **Código** y **Nombre**. Seleccione a la **Persona coordinadora** si corresponde. Deje **Capacidad máxima** en blanco si no debe haber un límite. En **Estado**, elija **Activo** para habilitar al equipo.
3. Pulse **Continuar con integrantes**. El SII guarda los datos del equipo y abre **Integrantes de** seguido de su código. Para volver a esa pantalla, use **Integrantes** en el menú de tres puntos del equipo.
4. En **Añadir integrante**, busque y seleccione a cada persona del Instituto. Revise el rol de cada integrante. La persona elegida como coordinadora aparece con **Coordinación**.
5. Pulse **Guardar integración**. El aviso **Integración guardada** confirma el cambio.

![Crear equipo abre Nuevo equipo de revisión. Después de pulsar Continuar con integrantes, use Añadir integrante y Guardar integración.](./sirc-manual-ilustraciones/06-crear-equipo-e-integrantes.svg)

### 6.4. Asignar los partidos de origen a los equipos

1. En **Equipos de revisión**, localice el equipo que atenderá al partido. En su menú de tres puntos, seleccione **Partidos políticos asignados**.
2. En **Partidos políticos de** seguido del código del equipo, marque los partidos que revisará. La leyenda **Actualmente en** indica que un partido ya pertenece a otro equipo. Si lo marca para el equipo nuevo, el SII muestra un aviso de traslado antes de guardar.
3. Revise la selección y pulse **Guardar partidos políticos**. El aviso **Carga del equipo actualizada** confirma el cambio. Cada partido queda asignado a un solo equipo en el proceso.
4. Compruebe que el equipo siga **Activo** y tenga integrantes. Revise el indicador **Actores sin equipo** para detectar partidos pendientes de asignar.

![En el menú de tres puntos del equipo, Partidos políticos asignados abre el formulario para seleccionar los partidos y pulsar Guardar partidos políticos.](./sirc-manual-ilustraciones/06-asignar-partidos-al-equipo.svg)

En una postulación directa, la revisión corresponde al equipo del partido postulante. En una coalición o candidatura común, cada candidatura se revisa en el equipo del partido al que se le sigló ese carácter. El convenio no tiene un equipo propio.

Por ejemplo, si en el distrito 4 el Partido A postula a la persona propietaria y el Partido B a la suplente, cada candidatura corresponde al equipo de su partido. La distribución se conserva aunque una sola cuenta con **Todo el convenio** haya capturado y presentado ambas.

![Ejemplo de siglado: el equipo EQ-REV-01 revisa la candidatura propietaria del Partido A y el equipo EQ-REV-02 revisa la suplencia del Partido B.](./sirc-manual-ilustraciones/06-revision-por-partido-de-origen.svg)

Si el expediente muestra **El partido de origen no tiene un equipo de revisión asignado**, confirme primero el partido postulante o el que figura en el siglado de la candidatura. Después, compruebe que ese partido esté en **Partidos políticos asignados** de un equipo **Activo**.

## 7. Verificar la configuración y abrir el registro

Seleccione el **Proceso electoral**. Abra **Configuración**, seleccione **Proceso electoral** y entre en **General**. Revise el código y las fechas de **Apertura del registro** y **Cierre del registro** en la ficha.

### 7.1. Revisar y resolver los pendientes

En **Preparación del registro**, el SII muestra los requisitos que faltan. En **Borrador** aparecen los pendientes de configuración y de apertura. En **Configurado** quedan sólo los de apertura. Si aparece **No se pudieron verificar los requisitos de apertura**, pulse **Reintentar**. Una consulta fallida no confirma que los requisitos estén completos.

![En General, Preparación del registro muestra los pendientes y sus accesos. El ejemplo muestra Ir a bloques de competitividad junto al aviso de bloques sin confirmar.](./sirc-manual-ilustraciones/07-consultar-pendientes.svg)

| Aviso en el SII | Cómo resolverlo |
| --- | --- |
| **Falta habilitar al menos una elección.** | Pulse **Ir a elecciones**. En **Habilitar elecciones**, marque las que correspondan y pulse **Guardar elecciones**. |
| **La elección de Diputaciones requiere la geografía distrital del proceso.** | Pulse **Ir a geografía electoral**. Registre los distritos con sus cabeceras y su cobertura municipal, o importe la geografía con **Importar CSV** y **Aplicar configuración**. |
| **Los distritos de la elección de Diputaciones deben estar activos y tener cabecera y cobertura municipal válidas.** | Pulse **Ir a geografía electoral**. Revise los distritos que aparecen en el aviso. Compruebe que su **Estado** sea **Activo** y que la cabecera forme parte de la lista de municipios. Use **Guardar cambios** para los datos del distrito y **Guardar cobertura** para su cobertura municipal. |
| **La medida para personas indígenas no está disponible en el catálogo.** | Pulse **Ver medidas compensatorias**. Compruebe que **Persona indígena** aparezca como **Activa**. Si falta o está inactiva, informe al soporte del SII e indique el código del proceso. Es una medida de **Catálogo permanente** sin edición en esta pantalla. La declaración sigue siendo voluntaria. |
| **Falta vincular al menos un partido político.** | Pulse **Ir a partidos políticos**. En **Partidos del proceso**, marque los partidos que correspondan y pulse **Guardar cambios**. Vuelva a consultar los pendientes: la comprobación de bloques se realiza después de vincular al menos un partido. |
| **Faltan bloques de competitividad por confirmar.** | Pulse **Ir a bloques de competitividad**. Revise qué partidos y elecciones indica el aviso. Importe el CSV o use **Preparar acomodo** si todos los partidos de esa elección tienen origen **Predeterminado**. Revise la clasificación y pulse **Confirmar versión**. Validar el archivo o preparar el acomodo no deja una versión vigente. |

Después de cada corrección, vuelva a **General** y compruebe que el aviso desaparezca de **Preparación del registro**. Si la cuenta no tiene acceso a la sección indicada, solicite la corrección a una persona con el permiso correspondiente.

### 7.2. Marcar el proceso como configurado

1. Antes de cambiar el estado, compruebe también los accesos individuales y por convenio. Revise que los partidos de origen estén asignados a equipos activos. Estas comprobaciones de operación se hacen en **Accesos y equipos**; la lista de **Preparación del registro** no las sustituye.
2. En **Preparación del registro**, compruebe que aparezca **Requisitos completos. Falta marcar el proceso como configurado.** El botón puede habilitarse aunque todavía haya pendientes de apertura. Complete esos pendientes antes de continuar.
3. Pulse **Marcar como configurado**. Revise el aviso y pulse **Marcar como configurado** en la ventana de confirmación. El campo **Motivo (opcional)** permite registrar una nota en el historial.
4. Verifique el estado **Configurado** y el aviso **Requisitos de apertura completos.** Marcar el proceso como configurado deja las fechas, las elecciones y la geografía en consulta.

![En Preparación del registro, Marcar como configurado abre la confirmación. El motivo es opcional. Pulse Marcar como configurado para aplicar el cambio.](./sirc-manual-ilustraciones/07-marcar-como-configurado.svg)

Antes del cierre, use **Volver a borrador** si necesita corregir esos datos y el proceso sigue **Configurado**. Escriba el **Motivo** y confirme con **Volver a borrador**. Si el proceso ya está en **Registro abierto**, la acción se llama **Pausar registro y volver a borrador** y detiene la recepción de todas las elecciones. Conserva los borradores y las solicitudes presentadas. Después de corregir los datos, revise los requisitos y marque nuevamente el proceso como configurado.

### 7.3. Comprobar o realizar la apertura

1. Consulte la fecha y hora en **Apertura del registro**. Antes de esa hora, **Abrir registro** está deshabilitado y aparece el aviso **Apertura disponible a partir del** seguido de la fecha y hora. Ante **Calendario pendiente de verificar.**, actualice la página y compruebe las fechas de la ficha. Si aparece **El periodo de registro ya concluyó.**, la apertura manual ya no está disponible.
2. A la hora prevista, actualice la página y revise el estado. El SIRC puede abrir de forma programada un proceso **Configurado** con los requisitos completos. Si ya aparece **Registro abierto**, no hace falta repetir la acción.
3. Si el proceso sigue **Configurado**, aún está dentro del periodo y se muestra **Requisitos de apertura completos.**, pulse **Abrir registro**. En la ventana de confirmación, puede anotar un **Motivo (opcional)**. Pulse **Abrir registro** para confirmar.
4. Compruebe que el estado sea **Registro abierto** y que en **Operación del registro** aparezca **La recepción de solicitudes está habilitada.**

![Con los requisitos completos y dentro del periodo previsto, pulse Abrir registro y confirme con el botón del mismo nombre. El estado cambia a Registro abierto.](./sirc-manual-ilustraciones/07-abrir-registro.svg)

En **Historial**, busque el cambio a **Registro abierto**. Ahí aparecen la fecha, la hora y el tipo de cambio: **Cambio programado** o **Cambio manual**. Si la apertura no se realiza y los requisitos aparecen completos, comunique al soporte el código del proceso y el aviso que muestra el SII.

## 8. Concentrado de registros

En la administración del SIRC, abra **Concentrado de registros** y compruebe el **Proceso electoral** seleccionado. En **Candidaturas presentadas** hay una fila por persona, incluida la suplencia. La tabla muestra las candidaturas recibidas en línea y las capturas físicas; los borradores aún no aparecen.

### 8.1. Buscar una candidatura

1. En **Buscar por nombre o apellido…**, escriba el nombre, uno de los apellidos o ambos. No necesita escribir el nombre completo.
2. Espere a que se actualicen los resultados o presione **Enter**. Si hay personas con el mismo nombre, distinga la fila por el partido, el distrito o municipio y el carácter de la candidatura.
3. Para borrar el texto, pulse la equis del buscador, identificada como **Borrar búsqueda**. Los filtros activos se conservan.

El buscador no consulta por folio. Para comprobar el folio, abra los datos de la candidatura una vez que la encuentre.

### 8.2. Filtrar los resultados

1. Pulse **Filtros** para abrir **Filtros del concentrado**. Cada selección actualiza la tabla sin un botón adicional de confirmación.
2. Para buscar por territorio, seleccione primero **Tipo de elección**. Luego elija **Distrito o municipio**. Puede combinarlo con **Cargo**, **Carácter**, **Partido político** o **Coalición o candidatura común**.
3. Use **Fecha de presentación** para indicar **Desde** y **Hasta**. Para consultar un solo día, elija la misma fecha en ambos campos.
4. En **Origen**, seleccione **Partido político** para las candidaturas recibidas en línea o **Revisor** para las capturas físicas. También puede acotar la lista por **Registrador** o **Medida compensatoria**.

El número junto a **Filtros** indica cuántos criterios están activos. Elija **Todos** para quitar un filtro en particular o pulse **Limpiar** para retirar todos los filtros sin borrar el texto de búsqueda. Ante **Sin candidaturas para mostrar**, revise el proceso, el texto y los filtros antes de concluir que la solicitud no se presentó.

### 8.3. Consultar los datos o el expediente

1. Abra el menú de tres puntos de la fila y seleccione **Ver datos de la candidatura**.
2. En **Datos presentados**, confirme el folio y la identidad de la persona en **Información general**. En **Candidatura**, compruebe el cargo, el principio electoral, el carácter y el territorio que correspondan. La consulta puede ocultar datos personales según el permiso de la cuenta.
3. Pulse **Ver expediente completo** para consultar los documentos de una candidatura en línea. **Volver al concentrado** conserva la búsqueda, los filtros y la página de la tabla.

En una captura física se pueden consultar los datos. El aviso indica que sus documentos no están disponibles en línea y el botón **Ver expediente completo** no aparece.

### 8.4. Consultar y copiar observaciones

La opción **Ver observaciones** está disponible para las cuentas administradoras en las candidaturas presentadas en línea. Se abre desde la fila, por separado de **Ver datos de la candidatura**.

1. En el menú de tres puntos de la candidatura, pulse **Ver observaciones**.
2. Compruebe el nombre y el folio. Las observaciones se agrupan por documento y versión. Si el personal revisor anotó un número de página, aparece junto al texto.
3. Pulse **Copiar observaciones** para copiar el folio, el nombre de la candidatura y las notas agrupadas por documento. Si el navegador no permite la copia directa, seleccione y copie el contenido de **Texto para copia manual**.
4. Pulse **Cerrar** para volver a la tabla.

El mensaje **No hay observaciones en los documentos de esta candidatura.** informa sobre las notas por documento. El estado de la revisión se consulta por separado.

## 9. Captura física

Use la captura física para incorporar al SIRC las candidaturas que se presentaron en papel y cuyo expediente ya se resolvió. El equipo registra los datos y el resultado de cada candidatura, sin presentar una solicitud en línea, cargar documentos ni iniciar otra revisión.

### 9.1. Habilitar un espacio por carácter

1. Abra **Registro de Candidaturas**, seleccione **Administración del SIRC** y compruebe el **Proceso electoral**. En **Configuración**, abra **Captura física**.
2. Seleccione el **Sujeto de registro** y la **Elección**. Si la candidatura corresponde a una coalición o candidatura común, elija la opción que empieza con **Convenio:** y verifique a qué partido se asignó cada carácter en el siglado.
3. En diputaciones, si aparece **Principio**, seleccione **Mayoría relativa** para localizar el distrito o **Representación proporcional (Lista A)** para localizar la posición. En ayuntamientos, seleccione el **Cargo** y, si eligió **Regiduría**, indique la **Posición de la regiduría**. Luego localice el municipio.
4. Active el interruptor de la fila **Propietaria** o **Suplente**. En la Lista A, esta última fila se llama **Suplencia**. El cambio se guarda al activar el interruptor. Compruebe que la fila indique **Habilitado para captura física**. Para cerrar de nuevo un espacio que sigue libre, desactive el mismo interruptor.

Cada carácter empieza bloqueado y se habilita por separado. Si un partido ya presentó en línea a la persona propietaria del distrito 2, esa fila permanece bloqueada. Puede habilitar la suplencia si sigue libre y le corresponde al partido. Un carácter ya capturado en un expediente físico queda bloqueado, independientemente del resultado.

### 9.2. Guardar un expediente físico

1. En **Registro de Candidaturas**, abra **Panel de revisores**, seleccione el proceso y pulse **Capturar expediente físico**.
2. Elija el **Sujeto de registro**. Indique la **Fecha de recepción**, la **Fecha de resolución** y, si existe, el **Folio de recepción** del expediente en papel.
3. En **Espacio de captura**, elija el carácter habilitado. Capture los datos de la persona y seleccione **Aprobada** o **No aprobada** en **Resultado en papel**, según lo resuelto. Pulse **Agregar al expediente**. Para incorporar a otra persona del mismo expediente, use **Agregar candidatura**.
4. Pulse **Guardar expediente**. Anote el **Folio interno** que muestra el SII; le servirá para encontrar las candidaturas del expediente.

### 9.3. Consultar las candidaturas capturadas

1. En **Panel de revisores**, abra **Capturas físicas**. Cada equipo consulta las candidaturas de los partidos que tiene asignados, según el partido de origen, incluso cuando hay un convenio.
2. En **Buscar por nombre o folio**, escriba el nombre de la persona o el folio del expediente. La tabla muestra una candidatura por fila y su **RESULTADO**. Si pulsa un folio en **SOLICITUD**, la tabla muestra sólo las candidaturas de ese expediente. Para volver al listado, use **Quitar filtro de solicitud**.
3. En el menú de tres puntos de la fila, seleccione **Ver datos de la candidatura**. En **Datos capturados** puede consultar la información de esa persona. Los documentos del expediente en papel no están disponibles en línea.

Desde la administración también puede consultar estas candidaturas en **Concentrado de registros**. Abra **Filtros** y elija **Revisor** en **Origen**. El concentrado incluye tanto las aprobadas como las no aprobadas; la base oficial incluye sólo las aprobadas.

## 10. Listas y bases oficiales

La base oficial reúne las candidaturas aprobadas de una sola elección, tanto las presentadas en línea como las capturadas desde expedientes físicos. Si se aprueban más candidaturas después de generar la base, genere una nueva para incluirlas.

### 10.1. Generar la base

1. En **Administración del SIRC**, compruebe el **Proceso electoral**. Debe estar **Cerrado** o **Archivado** para generar la base.
2. En **Resultados oficiales**, abra **Listas y bases oficiales** y pulse **Generar base**.
3. Escriba el **Nombre de la lista**, por ejemplo, «Lista oficial de diputaciones». Seleccione la **Elección**. En **Partido político**, deje **Todos los partidos** para la base general o elija el partido que desea consultar.
4. Pulse **Generar base**. El SII confirma la operación con **Base generada.** En **Bases generadas**, use el botón con el icono de ojo, **Ver base** seguido del nombre, para abrirla. La pestaña **Candidaturas** muestra las personas incluidas.

### 10.2. Elegir las columnas

1. En la base, pulse **Exportar CSV**. En **Configurar CSV**, elija la **Organización de filas**: **Una candidatura por fila** separa a cada persona e incluye el **Carácter (incluido)**. **Una fórmula por fila** coloca los datos de la propietaria y de la suplente en columnas de la misma fila.
2. Marque las casillas de las columnas que necesita. En **Nombre**, puede elegir **Nombre completo** en una sola columna o seleccionar **Primer apellido**, **Segundo apellido** y **Nombre(s)** por separado. En **Postulación** puede incluir, por ejemplo, **Partido**, **Distrito**, **Fecha de registro** y **Usuario revisor**.
3. Pulse **Solicitar CSV**. El SII abre la pestaña **Archivos** con la solicitud de descarga.

Las columnas protegidas, como **CURP** y **Clave de elector**, sólo pueden seleccionarse con el permiso de exportación de datos protegidos. Si aparece **Confirmar identidad**, ingrese la **Contraseña** y, si se muestra el campo, el **Código de autenticación** antes de solicitar el archivo.

Si el SII muestra **La selección de columnas requiere una base nueva.**, vuelva a **Generar base** para habilitar esa opción.

### 10.3. Descargar la base y abrirla en Excel

1. En **Archivos**, espere a que el estado cambie de **Preparando** a **Disponible**.
2. En la columna **Descarga**, pulse el botón con la flecha hacia abajo, identificado como **Descargar** seguido del nombre del archivo.
3. Abra el archivo `.csv` en Excel. Si necesita un libro de Excel, guarde una copia como `.xlsx` desde ese programa.

**Exportar a Excel** en [Concentrado de registros](#8-concentrado-de-registros) descarga un `.xlsx` directamente. Ese archivo corresponde a la consulta del concentrado y puede incluir candidaturas que aún no se han aprobado.

## Lista de verificación

Marque sólo los puntos que correspondan a la elección y al trabajo de su área.

### Antes de abrir el registro

- [ ] El código del proceso, la jornada electoral y las fechas y horas de apertura y cierre coinciden con el calendario autorizado.
- [ ] Las elecciones están habilitadas. Para **Diputaciones**, los distritos previstos están activos, tienen cabecera y cuentan con cobertura municipal revisada.
- [ ] Los partidos están vinculados. Los convenios registrados tienen acuerdo, cobertura y siglado revisados por carácter. Las candidaturas independientes autorizadas tienen la demarcación correcta.
- [ ] Hay una versión vigente de los **Bloques de competitividad** para cada elección y partido que los requiere.
- [ ] Las **Medidas compensatorias**, los documentos de acreditación y los **Mínimos de postulación** corresponden a los lineamientos del proceso.
- [ ] Los **Accesos de captura** tienen el alcance y el permiso de presentación previstos. Cada partido de origen tiene un equipo activo con integrantes.
- [ ] El proceso está **Configurado** y **Preparación del registro** muestra **Requisitos de apertura completos.**

### Durante la recepción y la consulta de expedientes

- [ ] A partir de la hora prevista, el proceso muestra **Registro abierto**. El cambio se puede consultar en **Historial**.
- [ ] Las candidaturas recibidas aparecen en **Concentrado de registros**. Se pueden consultar por nombre, territorio y carácter, junto con sus observaciones cuando las haya.
- [ ] Para la **Captura física**, sólo se habilitaron los caracteres que correspondían y seguían libres. Los expedientes ya resueltos se pueden consultar por folio en **Capturas físicas**, con un resultado por persona.

### Al preparar la base oficial

- [ ] El proceso está **Cerrado** o **Archivado** y la base se generó para la elección y, de corresponder, el partido correctos.
- [ ] La base incluye candidaturas aprobadas de la elección seleccionada, también las capturadas en papel, cuando las haya.
- [ ] El archivo está **Disponible** en **Archivos**. Al abrirlo en Excel, aparecen las columnas elegidas y se conserva la organización por candidatura o por fórmula.
