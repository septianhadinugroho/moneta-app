// Moneta Service Worker: Static Asset Caching + Real Web Push Notifications

const CACHE_NAME = 'moneta-static-v3';
const PRECACHE_URLS = ['/icon-192x192.png', '/icon-512x512.png', '/moneta-nobg.png', '/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('moneta-static-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  const isLocalDev = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  return (
    (!isLocalDev && url.pathname.startsWith('/_next/static/')) ||
    url.pathname.startsWith('/icon-') ||
    url.pathname === '/moneta-nobg.png' ||
    url.pathname === '/favicon.ico' ||
    url.pathname === '/manifest.json'
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Jangan pernah cache endpoint API keuangan atau service worker itu sendiri
  if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return;

  // Cache-first untuk aset statis ber-hash / ikon PWA
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // Untuk navigasi halaman, utamakan jaringan dengan fallback halaman offline sederhana
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moneta Offline</title><style>body{font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}button{margin-top:16px;padding:10px 18px;border:0;border-radius:12px;background:#059669;color:#fff;font-weight:700;cursor:pointer}</style></head><body><div><h2>Kamu sedang offline</h2><p>Periksa koneksi internetmu untuk memuat data terbaru Moneta.</p><button onclick="location.reload()">Coba Lagi</button></div></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          )
      )
    );
  }
});

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload = {
    title: 'Moneta',
    body: 'Ada pembaruan keuangan terbaru.',
    url: '/dashboard',
    tag: 'moneta-notif',
  };

  try {
    const parsed = event.data.json();
    payload = { ...payload, ...parsed };
  } catch {
    payload.body = event.data.text() || payload.body;
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon-192x192.png',
      badge: '/moneta-nobg.png',
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url || '/dashboard' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/dashboard';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
