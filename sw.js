// Versi web tetap bisa dibuka tanpa internet setelah pertama kali dimuat
const NAME = 'myra-bbf56cea';
const FILES = ["./","assets/raw-a68b1e0b.bin","assets/matte-1b12003b.bin","assets/ai-bbf6b179.bin","assets/aiGpu-f13fc7b3.bin","assets/ort-2e0732a6.bin","assets/model-4f85a495.bin"];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then((cache) => cache.addAll(FILES)));
});
self.addEventListener('activate', (e) => {
  const old = (names) => names.filter((n) => n.startsWith('myra-') && n !== NAME);
  e.waitUntil(caches.keys().then((names) => Promise.all(old(names).map((n) => caches.delete(n)))));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // file besar bernama unik, jadi aman dari cache. Halamannya selalu dicoba dari internet dulu.
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const fetchAndKeep = async () => {
    const res = await fetch(e.request);
    if (res.ok) (await caches.open(NAME)).put(e.request, res.clone());
    return res;
  };
  if (e.request.url.includes('/assets/')) e.respondWith(saved().then((hit) => hit || fetchAndKeep()));
  else e.respondWith(fetch(e.request).catch(saved));
});
