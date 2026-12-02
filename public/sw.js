// Bump the cache name whenever caching rules change so old caches are purged.
const CACHE = "ethiohub-v3";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(["/manifest.json"]))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Requests that must always hit the network. Caching any of these leaves the
// client with payloads that no longer match the deployed chunks, which surfaces
// as errors like "chunk.reason.enqueueModel is not a function".
function isNetworkOnly(req, url) {
  if (url.pathname.startsWith("/_next/")) return true; // build artifacts
  if (req.mode === "navigate") return true; // page navigations
  if (url.searchParams.has("_rsc")) return true; // RSC navigations
  if (req.headers.get("RSC") === "1") return true; // flight requests
  if (req.headers.get("Next-Router-Prefetch") === "1") return true;
  if (req.headers.get("Next-Router-State-Tree")) return true;
  return false;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isNetworkOnly(req, url)) {
    event.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
    return;
  }

  // Cache-first for plain static assets (images, fonts, manifest, etc.).
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          const type = res.headers.get("content-type") || "";
          // Only store successful, non-HTML responses; HTML embeds RSC state.
          if (res && res.status === 200 && !type.includes("text/html")) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => cached || Response.error());
      return cached || network;
    })
  );
});
