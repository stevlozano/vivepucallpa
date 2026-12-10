// Service worker de Vive Pucallpa (sitio y panel).
// Páginas: primero la red; sin conexión, la última copia guardada o la página «sin conexión».
// Fotos, fuentes y archivos de /_next/static: de la caché, y se actualizan por detrás.
// Nunca guarda el panel, la API, las cuentas ni nada que no sea GET.
const V = "vp-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll([OFFLINE, "/icons/vive-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const privatePath = (p) => p.startsWith("/devpucallpa") || p.startsWith("/api") || p.startsWith("/cuenta");

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || privatePath(url.pathname)) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(V).then((c) => c.put(req, res.clone()));
          return res;
        })
        .catch(async () => (await caches.match(req)) || caches.match(OFFLINE))
    );
    return;
  }

  if (/^\/(_next\/static|fotos|icons)\//.test(url.pathname) || /\.(woff2?|png|webp|jpg|svg)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res.ok) caches.open(V).then((c) => c.put(req, res.clone()));
          return res;
        });
        return hit || net;
      })
    );
  }
});
