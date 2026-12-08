/* Service Worker — 離線快取
 * 更新網站內容時，請把 VERSION 加 1，使用者下次開啟就會取得新版本。
 */
const VERSION = 'v1';
const CACHE_PREFIX = 'mouse-3d-lab';
const SHELL_CACHE = `${CACHE_PREFIX}-shell-${VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-${VERSION}`;

// 網站本身的檔案：安裝時全部預先快取
const SHELL_FILES = [
    "./",
    "index.html",
    "css/style.css",
    "js/app.js",
    "js/pwa.js",
    "icons/favicon.svg",
    "icons/icon-192.png",
    "icons/icon-512.png",
    "icons/icon-maskable-512.png",
    "icons/apple-touch-icon.png",
    "manifest.webmanifest"
  ];

// 外部 CDN 函式庫：安裝時嘗試預先快取（失敗不影響安裝），之後走快取優先
const CDN_FILES = [
    "https://cdn.tailwindcss.com",
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",
    "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js"
  ];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await shell.addAll(SHELL_FILES);
    const runtime = await caches.open(RUNTIME_CACHE);
    await Promise.all(CDN_FILES.map(url =>
      fetch(url, { mode: 'no-cors' })
        .then(res => runtime.put(url, res))
        .catch(() => { /* 離線安裝時略過，首次使用時再快取 */ })
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(k => k.startsWith(CACHE_PREFIX + '-') && k !== SHELL_CACHE && k !== RUNTIME_CACHE)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  // 1) 頁面導覽：網路優先（拿到最新版），離線時改用快取
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(SHELL_CACHE);
        cache.put('index.html', fresh.clone());
        return fresh;
      } catch (e) {
        return (await caches.match(req, { ignoreSearch: true }))
          || (await caches.match('index.html'))
          || new Response('<h1>目前離線</h1><p>請連上網路後再試一次。</p>',
               { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  // 2) 同網域靜態檔：先回快取，同時在背景更新（stale-while-revalidate）
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      const network = fetch(req).then(res => {
        if (res && res.ok) caches.open(SHELL_CACHE).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => cached);
      return cached || network;
    })());
    return;
  }

  // 3) CDN／字型等外部資源：快取優先，沒有才連網並存入快取
  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(req, res.clone());
      }
      return res;
    } catch (e) {
      return cached || Response.error();
    }
  })());
});
