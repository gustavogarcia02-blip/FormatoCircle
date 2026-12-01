const CACHE = 'formatocircle-v2.1';
const CORE = [
  './',
  './index.html',
  './css/styles.css',
  './js/data.js',
  './js/ui.js',
  './js/palette.js',
  './js/main.js',
  './js/universal.js',
  './converters/utils.js',
  './converters/zip.js',
  './converters/pdf.js',
  './converters/imagenes.js',
  './converters/documents.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // 1. Interceptar archivos compartidos desde el menú "Compartir" del celular (share_target POST)
  if (e.request.method === 'POST' && url.origin === location.origin) {
    e.respondWith((async () => {
      try {
        const formData = await e.request.formData();
        const sharedFile = formData.get('file');
        if (sharedFile && sharedFile instanceof File) {
          const tempCache = await caches.open('fc-shared-temp');
          const headers = new Headers({
            'Content-Type': sharedFile.type || 'application/octet-stream',
            'X-File-Name': encodeURIComponent(sharedFile.name || 'archivo_compartido')
          });
          await tempCache.put('/__shared_file__', new Response(sharedFile, { headers }));
        }
      } catch (err) {
        console.warn('Error procesando archivo compartido en SW:', err);
      }
      return Response.redirect('./index.html?shared=1', 303);
    })());
    return;
  }

  // 2. Solo cachear peticiones GET del mismo origen
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // 3. Estrategia Network-First con respaldo en caché (siempre trae cambios de Vercel, funciona offline)
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || caches.match('./index.html'))
      )
  );
});
