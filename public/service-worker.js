const CACHE_NAME = "hamboi-mindcare-v3"

// The worker caches only known public static assets, never HTML, API responses,
// or private account data. Older versions cached the public homepage.
const oldDomain = ["www.hamboimindcare.site", "hamboimindcare.site"].includes(self.location.hostname)
const previousCaches = ["hamboi-mindcare-v1", "hamboi-mindcare-v2"]
const publicAssets = ["/manifest.json", "/icon-192.jpg", "/icon-512.jpg"]

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    if (!oldDomain) {
      try {
        const cache = await caches.open(CACHE_NAME)
        await Promise.allSettled(publicAssets.map(url => cache.add(new Request(url, { cache: "reload", credentials: "omit" }))))
      } catch {}
    }
    await self.skipWaiting()
  })())
})

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await Promise.allSettled(previousCaches.map(name => caches.delete(name)))
    if (oldDomain) {
      await caches.delete(CACHE_NAME).catch(() => {})
      await self.registration.unregister()
      return
    }
    await self.clients.claim()
  })())
})

self.addEventListener("fetch", (event) => {
  if (oldDomain) return
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search) return
  if (request.mode === "navigate" || request.headers.has("RSC") || request.headers.has("Next-Router-Prefetch")) return
  const asset = url.pathname.startsWith("/_next/static/") || publicAssets.includes(url.pathname)
  if (!asset) return
  const result = (async () => {
    try {
      const cache = await caches.open(CACHE_NAME)
      const hit = await cache.match(request).catch(() => null)
      if (hit) return { response: hit }
      const fresh = await fetch(request)
      if (fresh.status === 200 && !fresh.redirected && !/private|no-store/i.test(fresh.headers.get("cache-control") || "")) {
        const write = cache.put(request, fresh.clone()).catch(() => {})
        return { response: fresh, write }
      }
      return { response: fresh }
    } catch {
      return { response: await fetch(request) }
    }
  })()
  event.respondWith(result.then(({ response }) => response))
  event.waitUntil(result.then(({ write }) => write).catch(() => {}))
})
