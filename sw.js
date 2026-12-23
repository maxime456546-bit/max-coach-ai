// ==========================================
// MAX COACH AI V5.8
// SERVICE WORKER - OFFLINE APP
// ==========================================

const CACHE_NAME = "max-coach-ai-v71-1";

const APP_URL = new URL(
  "./index.html",
  self.location.href
).href;

const SUPABASE_LIBRARY =
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

// INSTALLATION

self.addEventListener("install", event => {

  event.waitUntil((async () => {

    const cache = await caches.open(CACHE_NAME);

    await cache.addAll([
      APP_URL,
      SUPABASE_LIBRARY
    ]);

    await self.skipWaiting();

  })());

});

// ACTIVATION

self.addEventListener("activate", event => {

  event.waitUntil((async () => {

    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith("max-coach-ai-") &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();

  })());

});

// GESTION DES REQUETES

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // NE PAS INTERCEPTER LES API SUPABASE

  if (
    url.hostname.endsWith(".supabase.co")
  ) return;

  // APPLICATION : INTERNET PRIORITAIRE

  if (
    request.mode === "navigate" &&
    url.origin === self.location.origin &&
    [new URL(self.registration.scope).pathname,new URL(APP_URL).pathname].includes(url.pathname)
  ) {

    event.respondWith((async () => {

      const cache = await caches.open(CACHE_NAME).catch(()=>null);
      const response = await fetch(request).catch(()=>null);
      if (response?.ok) {
        if (cache && !response.redirected && response.headers.get("content-type")?.includes("text/html")) {
          try { await cache.put(APP_URL,response.clone()); } catch {}
        }
        return response;
      }
      if(response && response.status<500)return response;
      const cached = await cache?.match(APP_URL).catch(()=>null);
      return cached || response || new Response("Application indisponible hors connexion.",{
        status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}
      });
    })());

    return;

  }

  // BIBLIOTHEQUE SUPABASE

  if (request.url === SUPABASE_LIBRARY) {

    event.respondWith((async () => {

      const cache = await caches.open(CACHE_NAME).catch(()=>null);
      const cached = await cache?.match(SUPABASE_LIBRARY).catch(()=>null);
      if (cached) return cached;
      const response = await fetch(request);
      if (cache && response.ok) {
        try { await cache.put(SUPABASE_LIBRARY, response.clone()); } catch {}
      }
      return response;

    })());

  }

});

// FIN SERVICE WORKER V5.8

// This registration only used push for the retired rest timer.
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    try {
      const sub=await self.registration.pushManager?.getSubscription();
      if(sub)await sub.unsubscribe();
    } catch {}
    try {
      const shown=await self.registration.getNotifications({tag:"rest525"});
      for(const notification of shown)notification.close();
    } catch {}
  })());
});
