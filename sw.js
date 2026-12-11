// Basecamp service worker.
//
// One rule decides everything here: the network wins for pages, scripts,
// styles and JSON, so a new deploy is what the next load shows. The cache is
// only a fallback for when the network is gone. Images and audio are the
// exception: they are served from the cache first and refreshed in the
// background, because they never change once published and they are the heavy
// part of the app.
//
// Bump VERSION when the strategy itself changes, not for content changes.
const VERSION = 'basecamp-v1';
const CACHE = VERSION;
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

const OFFLINE_HTML = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Basecamp is offline</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;' +
  'font:16px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;background:#f7f5f2;color:#1d1b19">' +
  '<div style="text-align:center;padding:24px"><h1 style="font-size:20px;margin:0 0 8px">Basecamp is offline</h1>' +
  '<p style="margin:0 0 16px;color:#6b6660">This page has not been opened on this device yet.</p>' +
  '<button onclick="location.reload()" style="font:inherit;padding:12px 16px;border-radius:12px;border:0;' +
  'background:#2f6f5e;color:#fff;font-weight:600">Try again</button></div></body>';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Each shell file on its own, so one missing file cannot fail the install.
    await Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith('basecamp-') && name !== CACHE).map((name) => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

const cacheable = (response) => response && response.ok && response.type === 'basic';

// Pages: always from the network, never from the HTTP cache, so the browser
// shows the deploy that is live right now. The cached copy is only used when
// the network fails.
async function networkFirst(request, { noStore }) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, noStore ? { cache: 'no-store' } : { cache: 'no-cache' });
    if (cacheable(response)) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = (await cache.match(request, { ignoreSearch: true })) ||
      (await cache.match(new URL('./index.html', self.location).href, { ignoreSearch: true }));
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  const fresh = fetch(request).then((response) => {
    if (cacheable(response)) cache.put(request, response.clone());
    return response;
  }).catch(() => null);
  if (cached) {
    void fresh;
    return cached;
  }
  const response = await fresh;
  if (response) return response;
  throw new Error('offline');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  // Range requests (audio and video seeking) go straight to the network.
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, { noStore: true }).catch(() => new Response(OFFLINE_HTML, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    })));
    return;
  }

  const destination = request.destination;
  if (destination === 'image' || destination === 'audio' || destination === 'video' || destination === 'font') {
    event.respondWith(cacheFirst(request).catch(() => new Response('', { status: 504 })));
    return;
  }

  if (destination === 'script' || destination === 'style' || url.pathname.endsWith('.json')) {
    event.respondWith(networkFirst(request, { noStore: false }).catch(() => new Response('', { status: 504 })));
  }
});
