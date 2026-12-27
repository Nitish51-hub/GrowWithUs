const CACHE = "gwu-shell-v5";
const FILES = [
 "./","./index.html","./products.html","./product.html","./cart.html",
 "./checkout.html","./login.html","./register.html","./dashboard.html",
 "./orders.html","./profile.html","./admin.html","./js/db.js","./js/auth.js",
 "./js/cart-store.js","./js/products.js","./js/product.js","./js/cart.js",
 "./js/checkout.js","./js/dashboard.js","./js/admin.js","./css/theme.css",
 "./css/style.css","./css/auth.css","./css/cart.css","./css/checkout.css",
 "./css/dashboard.css","./css/product.css","./data/products.js"
];
self.addEventListener("install", event => {
 event.waitUntil(
  caches.open(CACHE)
   .then(cache => cache.addAll(FILES))
   .then(() => self.skipWaiting())
 );
});
self.addEventListener("activate", event => {
 event.waitUntil(
  caches.keys()
   .then(keys => Promise.all(keys.filter(key => key.startsWith("gwu-shell-") && key !== CACHE).map(key => caches.delete(key))))
   .then(() => self.clients.claim())
 );
});
self.addEventListener("fetch", event => {
 if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
 event.respondWith(
  caches.match(event.request).then(cached => {
   if (cached) return cached;
   return fetch(event.request).then(response => {
    if (response.ok) {
     const copy = response.clone();
     caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
   }).catch(() => caches.match("./index.html"));
  })
 );
});
