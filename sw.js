/* Service worker del panel: deja abrir la app aunque no haya internet.
   Solo toca los archivos del panel; la tienda pública no se ve afectada. */
const VERSION = "panel-v3";
const ARCHIVOS = [
  "admin.html", "css/admin.css", "js/admin.js", "js/config.js", "js/productos.js", "js/nube-config.js",
  "fonts/archivo.woff2", "img/icono.svg", "img/panel-192.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const ruta = url.pathname.replace(/^.*\//, "");
  const propio = ["admin.html", "admin.css", "admin.js", "config.js", "productos.js", "nube-config.js", "archivo.woff2", "icono.svg", "panel-192.png"];
  if (!propio.includes(ruta)) return;
  // Primero internet (para ver siempre lo último), y si falla, lo guardado
  e.respondWith(
    fetch(e.request).then((r) => {
      const copia = r.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
