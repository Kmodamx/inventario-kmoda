# Inventario KModa

Conteo de inventario físico para Caucel y Fco Montejo.

- `index.html` — la app que abren los celulares. Se publica con GitHub Pages.
- `apps-script/` — el backend, que vive en el proyecto Apps Script "inv dash"
  del Sheet *inventario dash* (cuenta factura@kmoda.mx).

## Cómo funciona

El frontend es estático y habla con Apps Script por `fetch`. El backend lee el
Sheet de stock que refresca Dash, guarda los conteos y consulta la API de Dash
para verificar existencias en vivo al revisar las diferencias.

El ingreso es por PIN: identifica a la persona y su sucursal. Las credenciales
de Dash viven en Propiedades del script, nunca aquí.

## Al cambiar el backend

Pegar el archivo en el editor de Apps Script y volver a implementar:
Implementar → Administrar implementaciones → lápiz → Versión: Nueva.
Así la URL del /exec no cambia.
