/* ===================================
   RASOI BHANDAR - SERVICE WORKER
   PWA Offline Functionality
   =================================== */

const CACHE_VERSION = 'rasoi-bhandar-v2.0.0'; // Bumped from v1.0.0
const CACHE_NAME = `${CACHE_VERSION}-static`;

// Files to cache for offline use
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/storage.js',
    '/pdf-generator.js',
    '/manifest.json'
];

/* ===================================
   INSTALL EVENT
   Cache static assets
   =================================== */

self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...', CACHE_VERSION);
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('[Service Worker] Installation complete');
                // Force activation immediately
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[Service Worker] Installation failed:', error);
            })
    );
});

/* ===================================
   ACTIVATE EVENT
   Clean up old caches
   =================================== */

self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...', CACHE_VERSION);
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        // Delete old caches
                        if (cacheName !== CACHE_NAME) {
                            console.log('[Service Worker] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activation complete');
                // Take control of all pages immediately
                return self.clients.claim();
            })
    );
});

/* ===================================
   FETCH EVENT
   Network-first with cache fallback
   =================================== */

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Strategy: Network-first for HTML, Cache-first for assets
    if (request.headers.get('accept').includes('text/html')) {
        // Network-first for HTML (ensures fresh content)
        event.respondWith(networkFirstStrategy(request));
    } else {
        // Cache-first for CSS, JS, images (performance)
        event.respondWith(cacheFirstStrategy(request));
    }
});

/* ===================================
   CACHING STRATEGIES
   =================================== */

// Network-first strategy (for HTML)
async function networkFirstStrategy(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);
        
        // Cache the response if successful
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Network failed, try cache
        console.log('[Service Worker] Network failed, trying cache:', request.url);
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // No cache available, return offline page or error
        return new Response('Offline - Please check your connection', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

// Cache-first strategy (for assets)
async function cacheFirstStrategy(request) {
    // Try cache first
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        return cachedResponse;
    }
    
    // Cache miss, fetch from network
    try {
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('[Service Worker] Fetch failed:', error);
        
        // Return a fallback response for assets
        return new Response('Asset unavailable offline', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

/* ===================================
   MESSAGE EVENT
   Handle messages from app
   =================================== */

self.addEventListener('message', (event) => {
    console.log('[Service Worker] Message received:', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        // Force update when requested
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_URLS') {
        // Cache additional URLs if requested
        event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => {
                return cache.addAll(event.data.urls);
            })
        );
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        // Clear all caches
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        return caches.delete(cacheName);
                    })
                );
            })
        );
    }
});

/* ===================================
   SYNC EVENT (Background Sync)
   For future features
   =================================== */

self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync:', event.tag);
    
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    // Placeholder for future background sync features
    // Could be used to sync data with cloud storage
    console.log('[Service Worker] Syncing data...');
}

/* ===================================
   PUSH EVENT (Push Notifications)
   For future features
   =================================== */

self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push notification received');
    
    const options = {
        body: event.data ? event.data.text() : 'New notification from Rasoi Bhandar',
        icon: '/icon-192.png',
        badge: '/icon-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        }
    };
    
    event.waitUntil(
        self.registration.showNotification('Rasoi Bhandar', options)
    );
});

self.addEventListener('notificationclick', (event) => {
    console.log('[Service Worker] Notification clicked');
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow('/')
    );
});

/* ===================================
   CACHE SIZE MANAGEMENT
   Prevent unlimited cache growth
   =================================== */

async function limitCacheSize(cacheName, maxItems) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    
    if (keys.length > maxItems) {
        // Remove oldest items
        const itemsToDelete = keys.length - maxItems;
        for (let i = 0; i < itemsToDelete; i++) {
            await cache.delete(keys[i]);
        }
        console.log(`[Service Worker] Trimmed cache to ${maxItems} items`);
    }
}

// Periodically clean cache
setInterval(() => {
    limitCacheSize(CACHE_NAME, 50);
}, 1000 * 60 * 60); // Every hour

/* ===================================
   UPDATE CHECK
   Inform user when new version available
   =================================== */

self.addEventListener('controllerchange', () => {
    console.log('[Service Worker] Controller changed - new version active');
});

/* ===================================
   ERROR HANDLING
   =================================== */

self.addEventListener('error', (error) => {
    console.error('[Service Worker] Error:', error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('[Service Worker] Unhandled rejection:', event.reason);
});

console.log('[Service Worker] Loaded successfully:', CACHE_VERSION);