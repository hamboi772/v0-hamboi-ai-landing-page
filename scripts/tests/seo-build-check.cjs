// Run after a production Next.js build: node scripts/tests/seo-build-check.cjs
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const base = "https://www.hamboimindcare.com"
const output = path.join(process.cwd(), ".next", "server", "app")
const read = (file) => fs.readFileSync(path.join(output, file), "utf8")
// The generated metadata and anchors use quoted attributes.
const attr = (tag, key) => tag.match(new RegExp('(?:^|\\s)' + key + '="([^"]*)"'))?.[1] ?? ""
const normalize = (url) => new URL(url).href
const urls = [...read("sitemap.xml.body").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
assert(urls.length > 0, "Sitemap contains indexable URLs")
assert.equal(new Set(urls).size, urls.length, "Sitemap URLs are unique")

function inspect(route) {
  const html = read(route === "/" ? "index.html" : route.slice(1) + ".html")
  const tags = [...html.matchAll(/<(?:link|meta|a)\b[^>]*>/g)].map((m) => m[0])
  const desc = tags.find((tag) => attr(tag, "name") === "description")
  const robots = tags.find((tag) => attr(tag, "name") === "robots")
  return {
    canonicals: tags.filter((tag) => attr(tag, "rel") === "canonical").map((tag) => attr(tag, "href")),
    title: html.match(/<title>([^<]+)<\/title>/)?.[1],
    description: desc && attr(desc, "content"),
    robots: robots ? attr(robots, "content") : "",
    links: tags.filter((tag) => tag.startsWith("<a ")).map((tag) => attr(tag, "href")),
  }
}

const titles = new Set(), descriptions = new Set(), graph = new Map()
for (const url of urls) {
  const parsed = new URL(url)
  assert.equal(parsed.origin, base)
  const route = parsed.pathname
  const page = inspect(route)
  assert.equal(page.canonicals.length, 1, route)
  assert.equal(normalize(page.canonicals[0]), normalize(url), `Canonical: ${route}`)
  assert(page.title && !titles.has(page.title), `Unique title: ${route}`)
  assert(page.description && !descriptions.has(page.description), `Unique description: ${route}`)
  assert(!page.robots.includes("noindex"), `Public page is indexable: ${route}`)
  titles.add(page.title)
  descriptions.add(page.description)
  const links = page.links.flatMap((href) => {
    try {
      const resolved = new URL(href, url)
      return resolved.origin === base ? [resolved.pathname] : []
    } catch { return [] }
  })
  graph.set(route, links)
}
const reached = new Set(["/"]), queue = ["/"]
while (queue.length) {
  const next = queue.shift()
  for (const link of graph.get(next) ?? []) {
    if (graph.has(link) && !reached.has(link)) {
      reached.add(link)
      queue.push(link)
    }
  }
}
assert.deepEqual([...graph.keys()].filter((route) => !reached.has(route)), [], "All sitemap pages are reachable through server-rendered links")
for (const route of ["/auth/forgot-password", "/auth/reset-password"]) {
  assert(inspect(route).robots.includes("noindex"), `Account recovery stays out of Search: ${route}`)
  assert(!urls.includes(base + route), `Account recovery omitted from sitemap: ${route}`)
}
assert.equal(normalize(inspect("/volunteer").canonicals[0]), base + "/careers")
console.log(`PASS: ${urls.length} public sitemap pages are uniquely titled, described, canonical and linked from home; auth noindex and volunteer canonical preserved.`)
