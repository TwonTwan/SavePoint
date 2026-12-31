/* Keeps a copy of the app on the phone, so it opens without internet. Only the app's own files are kept here, never entries. */
const CACHE = "save-point-1062f91f12f4", CORE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"], ENGINE = ["engine.js", "engine.bin"];
const fresh = l => l.map(u => new Request(u, { cache: "reload" }));
addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(fresh(CORE))).then(() => skipWaiting())); });
addEventListener("activate", e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("save-point-") && k !== CACHE) await caches.delete(k); await clients.claim(); })()); });
/* The 3D engine is large, so the page asks for it after it has opened. */
addEventListener("message", e => { if (e.data === "engine") e.waitUntil(caches.open(CACHE).then(async c => { for (const u of ENGINE) if (!await c.match(u)) await c.addAll(fresh([u])); }).catch(() => {})); });
addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  const page = e.request.mode === "navigate";
  e.respondWith(caches.open(CACHE).then(async c => await c.match(page ? "./" : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
