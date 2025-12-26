// Service Worker for Training App
const CACHE_VERSION = 'v2'; // バージョンアップしてキャッシュを無効化
const CACHE_NAME = `training-app-${CACHE_VERSION}`;

// キャッシュするリソース
const STATIC_RESOURCES = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// インストール時: 静的リソースをキャッシュ
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching static resources');
                return cache.addAll(STATIC_RESOURCES);
            })
            .then(() => {
                console.log('[Service Worker] Installed successfully');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[Service Worker] Installation failed:', error);
            })
    );
});

// アクティベート時: 古いキャッシュを削除
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('[Service Worker] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activated successfully');
                return self.clients.claim();
            })
    );
});

// フェッチ時: Network First戦略（常に最新を取得）
self.addEventListener('fetch', (event) => {
    // POST, PUT, DELETEなどのリクエストはキャッシュしない
    if (event.request.method !== 'GET') {
        return;
    }

    // app.js, index.html, styles.css は常に最新を取得
    const alwaysFresh = ['app.js', 'index.html', 'styles.css'].some(file => 
        event.request.url.includes(file)
    );

    if (alwaysFresh) {
        // 常にネットワークから取得（Network First）
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    console.log('[Service Worker] Fresh from network:', event.request.url);
                    // 成功したレスポンスをキャッシュに保存
                    if (networkResponse && networkResponse.status === 200) {
                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, responseToCache);
                        });
                    }
                    return networkResponse;
                })
                .catch((error) => {
                    console.error('[Service Worker] Network failed, falling back to cache:', error);
                    // ネットワークが失敗した場合のみキャッシュから返す
                    return caches.match(event.request);
                })
        );
    } else {
        // その他のリソース（画像など）はCache First
        event.respondWith(
            caches.match(event.request)
                .then((cachedResponse) => {
                    if (cachedResponse) {
                        console.log('[Service Worker] Serving from cache:', event.request.url);
                        return cachedResponse;
                    }

                    console.log('[Service Worker] Fetching from network:', event.request.url);
                    return fetch(event.request)
                        .then((networkResponse) => {
                            if (networkResponse && networkResponse.status === 200) {
                                const responseToCache = networkResponse.clone();
                                caches.open(CACHE_NAME).then((cache) => {
                                    cache.put(event.request, responseToCache);
                                });
                            }
                            return networkResponse;
                        })
                        .catch((error) => {
                            console.error('[Service Worker] Fetch failed:', error);
                            
                            if (event.request.destination === 'document') {
                                return caches.match('/index.html');
                            }
                            
                            return new Response('オフラインです。インターネット接続を確認してください。', {
                                status: 503,
                                statusText: 'Service Unavailable',
                                headers: new Headers({
                                    'Content-Type': 'text/plain; charset=utf-8'
                                })
                            });
                        });
                })
        );
    }
});

// メッセージイベント: キャッシュの強制更新など
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        return caches.delete(cacheName);
                    })
                );
            }).then(() => {
                console.log('[Service Worker] All caches cleared');
            })
        );
    }
});

// バックグラウンド同期(将来の拡張用)
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync:', event.tag);
    
    if (event.tag === 'sync-training-data') {
        event.waitUntil(
            // ここで同期処理を実装できます
            Promise.resolve()
        );
    }
});

// プッシュ通知(将来の拡張用)
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push received:', event);
    
    const options = {
        body: event.data ? event.data.text() : 'トレーニングの時間です!',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        vibrate: [200, 100, 200],
        tag: 'training-reminder'
    };

    event.waitUntil(
        self.registration.showNotification('筋トレログ', options)
    );
});

// 通知クリック時の処理(将来の拡張用)
self.addEventListener('notificationclick', (event) => {
    console.log('[Service Worker] Notification clicked:', event);
    
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow('/')
    );
});
