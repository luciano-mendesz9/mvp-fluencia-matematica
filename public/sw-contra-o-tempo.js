const CACHE = "ct-shell-v1";
self.addEventListener("message", event => {
  if (event.data?.type !== "CACHE_GAME" || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of event.data.urls) {
      if (typeof path !== "string" || !(path.startsWith("/_next/static/") || path.startsWith("/games/contra-o-tempo/") || path.startsWith("/aluno/jogos/contra-o-tempo/"))) continue;
      try {
        const response = await fetch(path, { credentials: "same-origin" });
        if (response.ok && (path.startsWith("/aluno/jogos/") ? response.headers.get("content-type")?.includes("text/html") : true)) await cache.put(path, response);
      } catch { /* O jogo segue funcionando na aba atual. */ }
    }
  })());
});
self.addEventListener("fetch", event => {
  const path = new URL(event.request.url).pathname;
  if (!path.startsWith("/aluno/jogos/contra-o-tempo/") && !path.startsWith("/games/contra-o-tempo/") && !path.startsWith("/_next/static/")) return;
  if (event.request.method !== "GET") return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === "navigate") {
      try { const response = await fetch(event.request); if (response.ok && response.headers.get("content-type")?.includes("text/html")) await cache.put(path, response.clone()); return response; }
      catch { return await cache.match(path) ?? Response.error(); }
    }
    return await cache.match(event.request) ?? fetch(event.request);
  })());
});
