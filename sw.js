const CACHE = "hamawari-v3";
const FILES = ["./", "./index.html", "./manifest.json"];
// 新しい版を確実に取る：ブラウザに残った古いファイルを使わず、毎回サーバーに確かめる
function fresh(req) {
  return req.mode === 'navigate'
    ? fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
    : fetch(req, { cache: 'no-cache' });
}
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// 自分のページだけキャッシュ（同期の通信には触らない）。ネット優先、つながらないときはキャッシュ
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fresh(e.request).then(r => {
    const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
