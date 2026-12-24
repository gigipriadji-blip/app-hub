const CACHE_NAME = 'app-hub-pwa-v5';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Network-First untuk apps-config.js agar update daftar app di GitHub langsung terbaca
  if (url.pathname.endsWith('apps-config.js')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Stale-While-Revalidate untuk aset halaman utama
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
```[cite: 10]

### Kompatibilitas Data (`apps-config.js`)
Data lama Anda yang hanya punya `url` tetap aman dan otomatis dinormalisasi saat dimuat ke array `endpoints`:
* `label` (keterangan halaman, mis. `Admin`, `Frontend User`, `TV View`)
* `url`
* `username` (opsional)
* `password` (opsional, tampil *hidden* di Modal Info App)
* `shortcut` (`true` untuk URL yang tampil di tombol depan kartu)[cite: 8]

Balas **"lanjut index"** kalau sudah siap untuk *full code* `index.html`.
