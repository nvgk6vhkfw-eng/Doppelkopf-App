const CACHE_NAME = 'doppelkopf-club-v5-6';
const APP_SHELL = ['./','./index.html','./app.css?v=5.6','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL).then(() => fetch(SUPABASE_CDN, {mode: 'cors'}).then(r => { if (r.ok) return cache.put(SUPABASE_CDN, r); }).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('doppelkopf-club-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.href === SUPABASE_CDN || url.href.startsWith(SUPABASE_CDN + '/')) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try { const response = await fetch(request); if (response && response.ok) await cache.put(request, response.clone()); return response; }
      catch (error) { return new Response('Supabase-Bibliothek offline nicht im Cache vorhanden.', {status: 503, statusText: 'Offline'}); }
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => { const copy=response.clone(); caches.open(CACHE_NAME).then(cache=>cache.put('./index.html',copy)); return response; }).catch(()=>caches.match('./index.html').then(cached=>cached||caches.match('./'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));} return response; })));
});
