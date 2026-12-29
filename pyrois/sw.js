/**
 * Pyrois Offline Service Worker
 * Enables 100% free, zero-server offline training and NCLC assessment.
 */

const CACHE_NAME = 'pyrois-nclc-v4';
const ASSETS = [
    './',
    './index.html',
    './assessment.html',
    './manifest.webmanifest',
    './css/styles.css?v=4',
    './css/components.css?v=4',
    './css/assessment.css?v=4',
    './js/i18n.js?v=4',
    './js/utils.js',
    './js/storage.js',
    './js/progress.js?v=4',
    './js/navigation.js?v=4',
    './js/speaking.js',
    './js/writing.js?v=4',
    './js/reading.js',
    './js/listening.js?v=4',
    './js/achievements.js?v=4',
    './js/app.js?v=4',
    './js/assessment-data.js?v=4',
    './js/assessment.js?v=4'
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
