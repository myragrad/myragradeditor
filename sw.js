// Versi web tetap bisa dibuka tanpa internet setelah pertama kali dimuat
const NAME = 'myra-b512d36a';
const FILES = ["./","assets/raw-e2e42f85.bin","assets/matte-1b12003b.bin","assets/ai-6994a1b0.bin","assets/aiGpu-f6d67ab3.bin","assets/ort-2e0732a6.bin","assets/model-4f85a495.bin"];
// file besar (model AI, PhotoCraft) disimpan terpisah, jadi versi baru hanya mengambil yang memang berubah
const BIG = 'myra-aset';
const ALL = ["assets/raw-e2e42f85.bin","assets/matte-1b12003b.bin","assets/ai-6994a1b0.bin","assets/aiGpu-f6d67ab3.bin","assets/ort-2e0732a6.bin","assets/model-4f85a495.bin","assets/ortGpu-1-0cf5f306.bin","assets/lama-1-18134f8d.bin","assets/lama-2-55fb0284.bin","assets/lama-3-adf48c5f.bin","assets/lama-4-a78f7a11.bin","assets/lama-5-5ff22db8.bin","assets/lama-6-569d5c1d.bin","assets/lama-7-00dfbb22.bin","assets/samEncoder-1-7e83b357.bin","assets/samDecoder-1-851ee858.bin","assets/shape-1-d8857995.bin","assets/shape-2-b12b0ea7.bin","assets/shape-3-bbbb7255.bin","assets/shape-4-2f8f1e98.bin","assets/shape-5-ae52cec5.bin","assets/shape-6-63e46e8b.bin","assets/shape-7-a86b58e1.bin","assets/shape-8-70c269bc.bin","assets/people-1-6e28b678.bin","assets/people-2-fd17aaaa.bin","assets/face-1-888ea71f.bin","assets/photocraft-1-db0aee70.bin","assets/photocraft-2-e1c778fa.bin","assets/photocraft-3-2abd446c.bin","assets/photocraft-4-55ed80b8.bin","assets/photocraftJs-1-e35e5881.bin"];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    (async () => {
      const big = await caches.open(BIG);
      for (const url of FILES.filter((f) => f.startsWith('assets/')))
        if (!(await caches.match(url))) await big.add(url);
      await (await caches.open(NAME)).addAll(FILES.filter((f) => !f.startsWith('assets/')));
    })(),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      await self.clients.claim();
      const big = await caches.open(BIG);
      const now = new Set(ALL.map((f) => new URL(f, self.registration.scope).href));
      for (const name of await caches.keys()) {
        if (!name.startsWith('myra-') || name === NAME || name === BIG) continue;
        // model dari versi lama yang masih sama dipindah, tidak diunduh lagi
        const old = await caches.open(name);
        for (const req of await old.keys()) if (now.has(req.url)) await big.put(req, await old.match(req));
        await caches.delete(name);
      }
      for (const req of await big.keys()) if (!now.has(req.url)) await big.delete(req);
    })(),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // file besar bernama unik, jadi aman dari cache. Halamannya selalu dicoba dari internet dulu.
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const fetchAndKeep = async () => {
    const res = await fetch(e.request);
    const copy = res.ok && res.clone();
    if (copy)
      e.waitUntil(caches.open(e.request.url.includes('/assets/') ? BIG : NAME).then((c) => c.put(e.request, copy)));
    return res;
  };
  if (e.request.url.includes('/assets/')) e.respondWith(saved().then((hit) => hit || fetchAndKeep()));
  else e.respondWith(fetch(e.request).catch(saved));
});
