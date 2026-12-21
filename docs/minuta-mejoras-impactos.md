# Minuta de trabajo: mejoras de Impactos Espectaculares

Este documento concentra los acuerdos de la minuta y las precisiones técnicas
identificadas al revisar el proyecto. Las casillas se irán marcando conforme se
complete y valide cada punto.

## 1. Catálogo de zonas geográficas

> Decisión confirmada: el campo actual “Zona” se renombrará a
> “Ciudad/Municipio”, conservará el campo técnico `spaces.title` y seguirá
> capturándose manualmente. La nueva “Zona” será un dato opcional proveniente
> de un catálogo administrable global.

- [x] Definir el uso futuro de `title`: conservarlo como ciudad/municipio de captura manual y cambiar únicamente su etiqueta visible.
- [x] Definir que no se creará ni modificará un catálogo de ciudades/municipios.
- [x] Renombrar la etiqueta “Zona” a “Ciudad/Municipio” en el formulario de espacios.
- [x] Crear un catálogo administrable global de zonas.
- [x] Agregar `zone_id` opcional a los espacios mediante una migración reversible.
- [x] Mantener compatibles los espacios existentes, que conservarán su ciudad/municipio actual y no tendrán zona asignada.
- [x] Incorporar el selector de nueva zona en el formulario de alta y edición de espacios.
- [x] Mostrar las zonas activas del catálogo en el selector de espacios, sin depender de la Ciudad/Municipio manual.
- [x] Permitir guardar un espacio sin zona.
- [x] Retirar la lista fija `SPACE_ZONE_OPTIONS` del nuevo campo Zona.
- [x] Cambiar el filtro actual de “Zona”, que consulta `spaces.title`, para que consulte la nueva relación de zona.
- [x] Actualizar búsqueda, API, mapeadores, tipos y validaciones de frontend y backend.
- [x] Mostrar ciudad y zona en las vistas, exportaciones y catálogos donde corresponda.

## 2. Exportación de Excel de espacios

> Estado actual: los anchos se calculan automáticamente y se exporta la URL de
> Google Maps como texto; no se generan hipervínculos XLSX reales ni estilos de
> encabezado.

- [x] Mejorar el exportador común de Excel con encabezados visuales, negritas, autofiltro y encabezado congelado.
- [x] Mantener el cálculo de anchos de columnas, con límites que eviten columnas excesivas.
- [x] Generar hipervínculos XLSX reales para las columnas de ubicación de Google Maps.
- [x] Conservar la URL de ubicación en la exportación.
- [x] Mantener latitud y longitud como columnas independientes en la exportación general.
- [x] Confirmar con el cliente si la lista de precios también debe incluir latitud y longitud.
- [x] Mantener todos los campos existentes de los formatos “Lista de precios” y “General”.
- [x] Verificar el archivo generado en Microsoft Excel y Google Sheets.

## 3. Rediseño de fichas del catálogo de espectaculares

> Decisión confirmada: el rediseño aplica al PDF descargable y al catálogo
> público compartible por enlace. Los textos “DISPONIBILIDAD INMEDIATA” y “Disponible para
> cotizar”, así como el ID sobre la foto, existen en el PDF comercial.

- [x] Confirmar que el rediseño aplica al PDF descargable y al catálogo público compartible por enlace.
- [x] Retirar “DISPONIBILIDAD INMEDIATA” del bloque superior de la fotografía.
- [x] Reubicar el ID asignado dentro de la ficha técnica.
- [x] Eliminar el texto “Disponible para cotizar”.
- [x] Conservar la disponibilidad real del espacio y su fecha estimada cuando aplique.
- [x] Mejorar la jerarquía y el tamaño de la tipografía de disponibilidad en su ubicación definitiva.
- [x] Aprovechar el espacio liberado para mejorar título, datos técnicos y distribución de la ficha.
- [x] Mantener una presentación limpia y consistente entre todas las fichas.
- [x] Revisar el catálogo en presentación de lista, si este alcance incluye el catálogo público.
- [ ] Definir la fuente, unidad y periodicidad del dato de afluencia.
- [ ] Integrar la fuente existente de afluencia, si la hay.
- [ ] Si no existe una fuente, crear un dato opcional de afluencia con unidad explícita; por ejemplo, “12,000 personas/día”.
- [ ] Mostrar la afluencia únicamente cuando exista un valor válido.

## 4. Correo institucional en el catálogo

> Estado actual: el pie del PDF comercial contiene
> `gguendulainf@hotmail.com`; el catálogo público no muestra datos de correo.

- [x] Conservar el correo existente: `gguendulainf@hotmail.com`.
- [x] Agregar `gguendulainf@impactosespectaculares.com.mx` con enlace `mailto:`.
- [x] Ajustar el pie del PDF para que ambos correos convivan sin desbordamientos ni pérdida de legibilidad.
- [x] Confirmar que el correo institucional también debe mostrarse en el catálogo público por enlace.
- [x] Agregar el bloque de contacto al catálogo público.

## 5. Validación y entrega

- [x] Crear migraciones reversibles y seguras para los datos existentes.
- [x] Validar en frontend y backend la relación correcta entre ciudad y zona.
- [x] Probar creación y edición de espacios sin ciudad ni zona.
- [x] Probar filtrado por ciudad y por zona.
- [x] Probar exportaciones de Excel con enlaces de ubicación.
- [x] Revisar visualmente el PDF generado.
- [x] Revisar el catálogo público en escritorio y móvil, si resulta afectado.
- [x] Ejecutar compilación del frontend y las pruebas de backend afectadas.
- [x] Documentar migraciones, archivos modificados y pruebas realizadas al cierre.

## Decisiones pendientes del cliente

- [ ] Confirmar la fuente y unidad del dato de afluencia.
- [ ] Confirmar si la lista de precios requiere mostrar coordenadas además del enlace de Google Maps.
