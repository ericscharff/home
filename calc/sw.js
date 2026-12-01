const CACHE_PREFIX = "calc-";
const CACHE_NAME = `${CACHE_PREFIX}v22`;
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/hexagon-192.png",
  "./icons/hexagon-384.png",
  "./icons/hexagon-512.png",
  "./icons/hexagon-maskable-512.png",
];

async function cacheAsset(cache, url) {
  const response = await fetch(new Request(url, { cache: "reload" }));
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  const cleanResponse = response.redirected
    ? new Response(await response.arrayBuffer(), {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers(response.headers),
      })
    : response;
  return cache.put(url, cleanResponse);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(ASSETS_TO_CACHE.map((url) => cacheAsset(cache, url))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (cache) => cache.startsWith(CACHE_PREFIX) && cache !== CACHE_NAME,
            )
            .map((cache) => {
              console.log("Deleting old cache:", cache);
              return caches.delete(cache);
            }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }
  if (new URL(event.request.url).origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache
        .match(event.request, { ignoreSearch: true })
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(event.request).catch(() => {
            if (event.request.mode === "navigate") {
              return cache
                .match("./index.html")
                .then((fallback) => fallback || Response.error());
            }
            return Response.error();
          });
        }),
    ),
  );
});
