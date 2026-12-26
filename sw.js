/**
 * Inventario KModa — que la app abra sin señal.
 *
 * El catálogo ya vivía en el celular, pero la página misma se bajaba de GitHub
 * cada vez: en una bodega sin señal, cerrar la pestaña dejaba a la muchacha sin
 * app. Esto guarda la página y el lector de códigos en el celular.
 *
 * Con señal se trae siempre lo último (así los cambios llegan solos).
 * Sin señal, sirve lo guardado.
 *
 * Las llamadas a la API de Apps Script NO pasan por aquí: son POST y tienen que
 * fallar limpio cuando no hay señal, para que la cola de escaneos haga su trabajo.
 */

var CACHE = 'inventario-kmoda-v2';
var ESENCIALES = ['./', './index.html', './manifest.json',
                  './icono-192.png', './icono-512.png',
                  './icono-maskable-512.png', './apple-touch-icon.png'];
var ESPERA = 4000;   // sin respuesta en 4 s, se usa lo guardado

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ESENCIALES); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function deLaRed(req, ms) {
  return new Promise(function (listo, falla) {
    var cortado = false;
    var reloj = setTimeout(function () { cortado = true; falla(new Error('tardó')); }, ms);
    fetch(req).then(function (r) {
      clearTimeout(reloj);
      if (!cortado) listo(r);
    }).catch(function (err) {
      clearTimeout(reloj);
      if (!cortado) falla(err);
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                 // la API va por POST: no se toca

  var url = new URL(req.url);
  var propio = (url.origin === self.location.origin);
  var lector = (url.hostname === 'cdn.jsdelivr.net');
  if (!propio && !lector) return;                   // nada más se cachea lo nuestro

  // El lector de códigos no cambia nunca: se sirve de lo guardado y listo.
  if (lector) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) {
          if (r && r.ok) {
            var copia = r.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copia); });
          }
          return r;
        });
      })
    );
    return;
  }

  // La app: con señal lo último, sin señal lo guardado.
  e.respondWith(
    deLaRed(req, ESPERA).then(function (r) {
      if (r && r.ok) {
        var copia = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copia); });
      }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        // Al abrir el acceso directo sin señal, sirve la página guardada
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('Sin conexión', { status: 503, statusText: 'Sin conexión' });
      });
    })
  );
});
