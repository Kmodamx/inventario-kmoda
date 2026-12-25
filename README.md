# Inventario KModa

Conteo de inventario físico para Caucel y Fco Montejo.

`index.html` es la app que abren los celulares. Se publica con GitHub Pages.

El backend no vive aquí: está en el proyecto Apps Script **inv dash**, del Sheet
*inventario dash* (cuenta factura@kmoda.mx). Se queda fuera del repo a propósito,
porque trae IDs de hojas y la forma completa de la API.

## Cómo funciona

El frontend es estático y habla con Apps Script por `fetch` contra la URL del
`/exec`. El backend lee el Sheet de stock que refresca Dash, guarda los conteos y
consulta la API de Dash para verificar existencias en vivo al revisar diferencias.

El ingreso es por PIN de 6 dígitos: identifica a la persona y su sucursal. Antes
de un PIN válido no se devuelve nada, ni la lista de usuarios. Las credenciales de
Dash viven en Propiedades del script, nunca aquí.

El catálogo se guarda en el celular (IndexedDB) y los escaneos pendientes en
localStorage, así que la app sigue contando sin señal y sube cuando vuelve.

## Al cambiar el backend

Pegar el archivo en el editor de Apps Script y volver a implementar:
Implementar → Administrar implementaciones → lápiz → Versión: Nueva.
Así la URL del `/exec` no cambia y no hay que tocar este repo.

## Al cambiar el frontend

Subir el `index.html` nuevo. GitHub Pages lo republica solo en un par de minutos.
La constante `API` arriba del `<script>` es la única línea que depende del backend.
