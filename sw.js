/* ==========================================================================
   VCS OFFLINE / SPOTTY WI-FI SERVICE WORKER (sw.js — Phase 4 PWA)
   Stale-While-Revalidate cache for core pages, Study Decks, Skills, & Map
   so students can keep studying seamlessly even when school Wi-Fi drops.
   ========================================================================== */
const CACHE_NAME = "vcswill-creature-v2";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/classroom.html",
  "/site-schedule.json",
  "/data/curriculum-taxonomy.json",
  "/data/v2-curriculum-bank.json",
  "/data/oer-primary-sources.json",
  "/css/creature-school.css",
  "/css/v2/v2-core.css",
  "/css/v2/accessibility.css",
  "/geo-zone.css",
  "/js/curriculum-registry.js",
  "/js/creature-renderer.js",
  "/js/vcs-firebase.js",
  "/js/creature-combat.js",
  "/js/creature-sanctuary.js",
  "/js/v2-teacher-admin.js",
  "/data-geo.js",
  "/geo-zone.js",
  "/data-bosses.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        const fetched = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    )
  );
});
