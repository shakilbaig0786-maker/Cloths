const CACHE = "mirza-cloths-v11";
const CORE = [
  "./", "./index.html", "./shop.html", "./dresses.html", "./collections.html",
  "./lookbook.html", "./customize.html", "./about.html", "./contact.html",
  "./privacy.html", "./admin.html", "./product.html", "./page.html",
  "./style.css", "./pages.css", "./admin.css", "./store.js", "./pages.js",
  "./admin.js", "./product-wheel.js", "./product-detail.js", "./product-detail.css",
  "./customize.js", "./customize.css", "./site-content.js", "./supabase-config.js",
  "./pwa.js", "./visiting-card.js", "./visiting-card.css",
  "./assets/mirza-visiting-card-contact.png", "./assets/mirza-visiting-card-logo.png",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("mirza-cloths-") && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(hit => hit || caches.match("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(hit => {
    const fresh = fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    });
    return hit || fresh;
  }).catch(() => hit));
});
