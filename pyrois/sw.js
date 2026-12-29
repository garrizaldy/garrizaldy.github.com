/**
 * Pyrois Offline Service Worker
 * Enables 100% free, zero-server offline training and NCLC assessment.
 */

const CACHE_NAME = 'pyrois-nclc-v3';
const ASSETS = [
    './',
    './index.html',
    './assessment.html',
    './manifest.webmanifest',
    './css/styles.css?v=3',
    './css/components.css?v=3',
    './css/assessment.css?v=3',
    './js/utils.js',
    './js/storage.js',
    './js/progress.js',
    './js/navigation.js?v=2',
    './js/speaking.js',
    './js/writing.js',
    './js/reading.js',
    './js/listening.js',
    './js/achievements.js',
    './js/app.js?v=2',
    './js/assessment-data.js',
    './js/assessment.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    // Network-first for HTML/CSS/JS so updates arrive immediately when online, with full offline fallback
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
