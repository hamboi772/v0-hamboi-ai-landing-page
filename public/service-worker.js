const CACHE_NAME = "hamboi-mindcare-v2"

// A previously installed worker on the old domain may still serve cached HTML.
const oldDomain = ["www.hamboimindcare.site", "hamboimindcare.site"].includes(self.location.hostname)

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    if (oldDomain) return self.skipWaiting()
    // A missing icon or disabled storage must not keep the old worker active.
    try {
      const cache = await caches.open(CACHE_NAME)
      await Promise.allSettled(["/", "/manifest.json", "/icon-192.jpg", "/icon-512.jpg"].map(
        (url) => cache.add(new Request(url, { cache: "reload" }))
      ))
    } catch {}
    await self.skipWaiting()
  })())
})

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      await caches.delete("hamboi-mindcare-v1")
    } catch {}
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
  if (request.method !== "GET" || url.origin !== self.location.origin) return
  if (request.headers.has("RSC") || request.headers.has("Next-Router-Prefetch")) return

  const home = request.mode === "navigate" && url.pathname === "/" && !url.search
  const asset = url.pathname.startsWith("/_next/static/") ||
    ["/manifest.json", "/icon-192.jpg", "/icon-512.jpg"].includes(url.pathname)
  // Leave API calls, personalized pages, and referral URLs to the network.
  if (!home && !asset) return

  const result = (async () => {
    let cache
    try {
      cache = await caches.open(CACHE_NAME)
    } catch {
      return { response: await fetch(request) }
    }
    if (asset && cache) {
      const hit = await cache.match(request).catch(() => null)
      if (hit) return { response: hit }
    }
    try {
      const fresh = await fetch(request)
      if (cache && fresh.status === 200 && !fresh.redirected &&
          (!home || fresh.headers.get("content-type")?.includes("text/html")) &&
          !/private|no-store/i.test(fresh.headers.get("cache-control") || "")) {
        const write = cache.put(request, fresh.clone()).catch(() => {})
        return { response: fresh, write }
      }
      return { response: fresh }
    } catch (error) {
      const fallback = cache && await cache.match(request)
      if (fallback) return { response: fallback }
      throw error
    }
  })()
  event.respondWith(result.then(({ response }) => response))
  event.waitUntil(result.then(({ write }) => write).catch(() => {}))
})
