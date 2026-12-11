/* Offline support: saves the app, every card and the CDN libraries on the device,
   so the installed app opens without internet.
   build.mjs fills in the version and the two file lists below, then writes dist/sw.js.
   A new deploy changes the version, so the browser installs this worker again and drops the old copy. */
"use strict";
const CACHE = "prep-__SW_VERSION__";
const LOCAL = __SW_LOCAL__;   // same-origin files: page, JS, CSS, cards, images
const REMOTE = __SW_REMOTE__; // CDN scripts and styles (marked, highlight.js, Mermaid, Google Fonts)
const SHELL = new URL("./", self.location).href;
const DATA = new URL("content/data.json", self.location).href;
const WAIT_MS = 4000; // on a very slow network, use the saved copy instead of waiting forever

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The app's own files must all be saved, or the install fails and the old version stays.
    await cache.addAll(LOCAL.map((u) => new Request(u, { cache: "reload" })));
    // CDN files: best effort. If one fails now, it is saved the next time the page loads it.
    await Promise.allSettled(REMOTE.map(async (url) => {
      const res = await fetch(url, { mode: "cors" });
      if (!res.ok) return;
      await cache.put(url, res.clone());
      if (url.startsWith("https://fonts.googleapis.com/")) await saveFonts(cache, await res.text());
    }));
    await self.skipWaiting();
  })());
});

// The Google Fonts CSS points at font files. Save the Latin ones so text looks the same offline.
async function saveFonts(cache, css) {
  const urls = [...css.matchAll(/\/\*\s*latin(?:-ext)?\s*\*\/[^}]*?url\((https:[^)]+)\)/g)].map((m) => m[1]);
  await Promise.allSettled(urls.map(async (u) => {
    const res = await fetch(u, { mode: "cors" });
    if (res.ok) await cache.put(u, res);
  }));
}

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("prep-") && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith("http")) return;
  if (req.mode === "navigate") return e.respondWith(networkFirst(e, req.url, true));
  if (req.url.split("?")[0] === DATA) return e.respondWith(networkFirst(e, DATA, false));
  e.respondWith(cacheFirst(req));
});

// Page and cards: try the network first so a new deploy shows up at once.
// Offline (or no answer within WAIT_MS), use the saved copy. A question page (/q/…) is saved once it is
// visited; one that was never opened sends the reader to the app instead, which has every card offline.
function networkFirst(e, key, isPage) {
  let saving = Promise.resolve();
  const net = fetch(e.request).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      saving = caches.open(CACHE).then((c) => c.put(key, copy));
    }
    return res;
  });
  e.waitUntil(net.then(() => saving).catch(() => {}));
  return caches.open(CACHE).then(async (c) => {
    const saved = await c.match(key, { ignoreSearch: true });
    if (!saved) {
      return net.catch(async () => {
        if (isPage && key !== SHELL && (await c.match(SHELL))) return Response.redirect(SHELL, 302);
        return Response.error();
      });
    }
    // A server error (502, 404 from a proxy) also falls back to the saved copy.
    return Promise.race([net.then((res) => (res.ok ? res : saved), () => saved), new Promise((r) => setTimeout(() => r(saved), WAIT_MS))]);
  });
}

// Versioned files (app.js?v=…, CDN libraries with a version in the URL, fonts, images): saved copy first.
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") cache.put(req, res.clone());
  return res;
}
