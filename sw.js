/* Auto-generated Service Worker (Phase 194 / rpg-web) */
const CACHE_PREFIX = "sl-rpg-v194-";
const CACHE_NAME = "sl-rpg-v194-b3afbee38a02";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./web_bundles/rpg_core.bundle.js?v=29718bc55b",
  "./web_bundles/rpg_lazy_quiz_mp.bundle.js?v=f55cade074",
  "./v11_packs/v14_park_core.js?v=21bfa082e1",
  "./web_bundles/rpg_lazy_park_island_3d.bundle.js?v=014ad31ce8",
  "./web_bundles/rpg_lazy_study_pdf.bundle.js?v=0f8808c372",
  "./v11_packs/v24_security_defense_in_depth.js?v=221ceedf78",
  "./web_bundles/rpg_lazy_retro_srs.bundle.js?v=e6023237c2"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(PRECACHE_URLS.map(function (u) {
        return cache.add(new Request(u, { cache: "reload" })).catch(function (err) { void err; });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME) {
          return caches.delete(k);
        }
        return Promise.resolve(false);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function isCacheableAsset(pathname) {
  return /\/(?:web_bundles|v11_packs|v10_packs)\/[^/]+\.js$/i.test(pathname) ||
    /\/manifest\.webmanifest$/i.test(pathname);
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (!req || req.method !== "GET") return;
  var url;
  try {
    url = new URL(req.url);
  } catch (err) {
    void err;
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (/__e2e|__p1[0-9]{2}_e2e|sw\.js$/i.test(url.pathname)) return;

  if (req.mode === "navigate" || /\/(?:index\.html)?$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(req, { ignoreSearch: true }).then(function (cached) {
          var navCtrl = typeof AbortController === "function" ? new AbortController() : null;
          var navTm = navCtrl ? setTimeout(function () { navCtrl.abort(); }, 10000) : null;
          var netPromise = fetch(req.url, { credentials: "same-origin", cache: "no-cache", signal: navCtrl ? navCtrl.signal : undefined }).then(function (resp) {
            if (navTm) clearTimeout(navTm);
            if (resp && resp.status === 200 && resp.type === "basic") {
              cache.put(req, resp.clone()).catch(function (err) { void err; });
            }
            return resp;
          }).catch(function (err) {
            if (navTm) clearTimeout(navTm);
            void err;
            return cached || Response.error();
          });
          if (cached) {
            event.waitUntil(netPromise);
            return cached;
          }
          return netPromise;
        });
      })
    );
    return;
  }

  if (isCacheableAsset(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(req).then(function (cached) {
          if (cached) return cached;
          var aCtrl = typeof AbortController === "function" ? new AbortController() : null;
          var aTm = aCtrl ? setTimeout(function () { aCtrl.abort(); }, 15000) : null;
          return fetch(req.url, { credentials: "same-origin", signal: aCtrl ? aCtrl.signal : undefined }).then(function (resp) {
            if (aTm) clearTimeout(aTm);
            if (resp && resp.status === 200 && resp.type === "basic") {
              cache.put(req, resp.clone()).catch(function (err) { void err; });
            }
            return resp;
          }).catch(function (err) {
            if (aTm) clearTimeout(aTm);
            throw err;
          });
        });
      })
    );
  }
});
