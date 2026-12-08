const CACHE = "vida-shell-v3";
const GAME = "/aluno/jogos/vida-matematica";
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  await Promise.all([caches.delete("vida-shell-v1"), caches.delete("vida-shell-v2")]);
  await self.clients.claim();
})()));
self.addEventListener("message", event => {
  if (event.data?.type !== "CACHE_VIDA" || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of event.data.urls) {
      if (typeof path !== "string" || !(path === GAME || path.startsWith("/games/vida-matematica/") || path.startsWith("/_next/static/"))) continue;
      try {
        const response = await fetch(path, { credentials: "same-origin" });
        const gameHtml = path !== GAME || (new URL(response.url).pathname === GAME && response.headers.get("content-type")?.includes("text/html"));
        if (response.ok && gameHtml) await cache.put(path, response);
      } catch { /* Cache parcial será completado quando houver conexão. */ }
    }
  })());
});
self.addEventListener("fetch", event => {
  const path = new URL(event.request.url).pathname;
  if (event.request.method !== "GET" || !(path === GAME || path.startsWith("/games/vida-matematica/") || path.startsWith("/_next/static/"))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === "navigate" && path === GAME) {
      try { const response = await fetch(event.request); if (response.ok && new URL(response.url).pathname === GAME && response.headers.get("content-type")?.includes("text/html")) await cache.put(GAME, response.clone()); return response; }
      catch { return await cache.match(GAME) ?? Response.error(); }
    }
    if (path.startsWith("/_next/static/")) {
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch { return await cache.match(event.request) ?? Response.error(); }
    }
    const cached = await cache.match(event.request);
    if (cached && path.endsWith(".mp3") && event.request.headers.has("range")) {
      const bytes = await cached.arrayBuffer();
      const range = /^bytes=(\d+)-(\d*)$/.exec(event.request.headers.get("range") || "");
      if (range) {
        const start = Number(range[1]);
        const end = range[2] ? Math.min(Number(range[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
        if (start <= end && start < bytes.byteLength) return new Response(bytes.slice(start, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${bytes.byteLength}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
      }
    }
    return cached ?? fetch(event.request);
  })());
});
