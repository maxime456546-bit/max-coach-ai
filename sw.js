// ==========================================
// MAX COACH AI V5.8
// SERVICE WORKER - OFFLINE APP
// ==========================================

const CACHE_NAME = "max-coach-ai-v58-1";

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
    url.pathname.startsWith(
      new URL(self.registration.scope).pathname
    )
  ) {

    event.respondWith((async () => {

      const cache = await caches.open(CACHE_NAME);

      try {

        const response = await fetch(request);

        if (response.ok) {

          await cache.put(
            APP_URL,
            response.clone()
          );

        }

        return response;

      } catch {

        const cached = await cache.match(APP_URL);

        return cached || new Response(
          "Application indisponible hors connexion.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          }
        );

      }

    })());

    return;

  }

  // BIBLIOTHEQUE SUPABASE

  if (request.url === SUPABASE_LIBRARY) {

    event.respondWith((async () => {

      const cache = await caches.open(CACHE_NAME);

      const cached = await cache.match(
        SUPABASE_LIBRARY
      );

      if (cached) return cached;

      const response = await fetch(request);

      if (response.ok) {

        await cache.put(
          SUPABASE_LIBRARY,
          response.clone()
        );

      }

      return response;

    })());

  }

});

// FIN SERVICE WORKER V5.8

// V5.25 · Une seule notification, sans données de séance.
self.addEventListener("push",event=>{
  let msg;
  try{msg=event.data?.json();}catch{return;}
  if(msg?.type!=="rest525")return;
  event.waitUntil(self.registration.showNotification("Repos terminé",{
    body:"Tu peux reprendre ta séance.",tag:"rest525",data:{type:"rest525"}
  }));
});
self.addEventListener("notificationclick",event=>{
  if(event.notification.data?.type!=="rest525")return;
  event.notification.close();
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const tab=tabs.find(t=>t.url.startsWith(self.registration.scope));
    if(tab)return tab.focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
