const CACHE_PREFIX = "calc";
const CACHE_NAME = `${CACHE_PREFIX}-v20`;
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/hexagon-192.png",
  "./icons/hexagon-384.png",
  "./icons/hexagon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(
            (cache) => cache.startsWith(CACHE_PREFIX) && cache !== CACHE_NAME,
          )
          .map((cache) => {
            console.log("Deleting old cache:", cache);
            return caches.delete(cache);
          }),
      );
    }),
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    }),
  );
});
