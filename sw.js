const CACHE_NAME = 'somobay-somiti-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// ১. ইনস্টল ইভেন্ট: প্রয়োজনীয় ফাইলগুলো অফলাইনের জন্য ক্যাশ (Cache) করবে
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// ২. অ্যাক্টিভেট ইভেন্ট: পুরনো ক্যাশ মুছে নতুন ভার্সন সক্রিয় করবে
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ৩. ফেচ ইভেন্ট: অনলাইনে থাকলে আপডেট নেবে, অফলাইনে থাকলে ক্যাশ থেকে অ্যাপ চালাবে
self.addEventListener('fetch', (event) => {
  // শুধুমাত্র GET রিকোয়েস্ট হ্যান্ডেল করবে
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // অনলাইন থেকে নতুন রেসপন্স পেলে ক্যাশ আপডেট করে রাখবে
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      })
      .catch(() => {
        // ইন্টারনেট না থাকলে (অফলাইনে) ক্যাশ থেকে ফাইল দেখাবে
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || caches.match('./index.html');
        });
      })
  );
});
