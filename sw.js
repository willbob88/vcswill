/* ==========================================================================
   VCS OFFLINE / SPOTTY WI-FI SERVICE WORKER (sw.js — v3 Cache-Busting Fix)
   - Uses NETWORK-FIRST for HTML pages & navigation requests so returning
     browsers NEVER get stuck on cached legacy V1 pages after a deploy!
   - Uses Stale-While-Revalidate for JS/CSS/JSON static assets.
   - Bumps CACHE_NAME to "vcswill-creature-v3" to purge all old V1/V2 caches.
   ========================================================================== */
const CACHE_NAME = "vcswill-social-studies-v25";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/classroom.html",
  "/css/social-studies-edition.css",
  "/css/v2/accessibility.css",
  "/geo-zone.css",
  "/public/data/manifest.json",
  "/public/data/standards/standards-registry.json",
  "/public/data/skills/project-zero.json",
  "/public/data/legacyIdMap.json",
  "/public/data/quizzes/manifest.json",
  "/public/data/frameworks.json",
  "/public/data/geo/manifest.json",
  "/js/graphics/vcsCreatureEngine.js",
  "/js/creature-renderer.js",
  "/js/graphics/shaders.js",
  "/js/graphics/qualityGovernor.js",
  "/js/graphics/textureWorker.js",
  "/js/graphics/globalFXStage.js",
  "/js/graphics/pointerFX.js",
  "/js/audio/synthEngine.js",
  "/js/loading-overlay.js",
  "/js/geo/geoLoader.js",
  "/js/geo/geoMath.js",
  "/js/geo/geoFsrs.js",
  "/js/geo/geoVectorAtlas.js",
  "/js/vcs-firebase.js",
  "/js/ss-curriculum.js",
  "/js/ss-content-engine.js",
  "/js/ss-creatures.js",
  "/js/ss-rewards.js",
  "/js/ss-geo-arena.js",
  "/js/ss-boss-arena.js",
  "/js/ss-ap-arena.js",
  "/js/ss-skills-hub.js",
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

  const isHtmlNav = req.mode === "navigate" || url.pathname === "/" || url.pathname.endsWith(".html");

  /* NETWORK-FIRST for HTML pages so live deploys always beat stale caches */
  if (isHtmlNav) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            return res;
          }
          return caches.match(req, { ignoreSearch: true }).then((c) => c || res);
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  /* Stale-While-Revalidate for static JS/CSS/JSON data with ignoreSearch & non-OK cache fallback */
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((cached) => {
        const fetched = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              cache.put(req, res.clone());
              return res;
            }
            return cached || res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    )
  );
});
