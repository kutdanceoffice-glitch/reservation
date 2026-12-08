// 立ち位置ページ：電波が弱くても開けるように、ページと読み込む部品を端末に残す
const NAME = "formation-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const mine = u => (u.origin === self.location.origin && u.pathname.startsWith(new URL("./", self.location).pathname)) || (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (!mine(u)) return;
  const key = u.origin === self.location.origin ? u.origin + u.pathname : r.url;   // ?w=… などは同じページとして残す
  e.respondWith((async () => {
    const c = await caches.open(NAME);
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === "opaque")) c.put(key, res.clone()); return res; });
    const old = await c.match(key);
    if (!old) return net;
    // 4秒待ってもつながらなければ、残してあるものを出す
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 4000))]);
  })());
});
