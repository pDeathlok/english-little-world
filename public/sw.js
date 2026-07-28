/* The build replaces these two declarations with a content-derived version and
   a revisioned app-shell manifest. Keep the source defaults valid for local use. */
const BUILD_VERSION = "source";
const PRECACHE_ASSETS = [
  { url: "/", revision: "source" },
  { url: "/index.html", revision: "source" },
  { url: "/manifest.webmanifest", revision: "source" }
];

const CACHE_PREFIX = "english-little-world";
const PRECACHE_NAME = `${CACHE_PREFIX}-precache-${BUILD_VERSION}`;
const STATIC_CACHE_NAME = `${CACHE_PREFIX}-static-${BUILD_VERSION}`;
// TTS filenames are content-addressed, so this bounded cache can safely survive
// app-shell releases and preserve useful offline audio.
const AUDIO_CACHE_NAME = `${CACHE_PREFIX}-audio-v2`;
const CURRENT_CACHES = new Set([PRECACHE_NAME, STATIC_CACHE_NAME, AUDIO_CACHE_NAME]);
const PRECACHE_URLS = new Set(
  PRECACHE_ASSETS.map(({ url }) => new URL(url, self.location.origin).pathname)
);
const STATIC_CACHE_LIMIT = 180;
const AUDIO_CACHE_LIMIT = 160;
const NETWORK_TIMEOUT_MS = 4_000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE_NAME);
      // Avoid opening 100+ image requests at once on memory-constrained iPads.
      for (let index = 0; index < PRECACHE_ASSETS.length; index += 12) {
        const batch = PRECACHE_ASSETS.slice(index, index + 12);
        await Promise.all(
          batch.map(async ({ url }) => {
            const request = new Request(url, {
              cache: "reload",
              credentials: "same-origin"
            });
            const response = await fetch(request);
            if (!isSafeToCache(request, response)) {
              throw new Error(`Unable to precache ${url}: ${response.status}`);
            }
            await cache.put(request, response.clone());
          })
        );
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(`${CACHE_PREFIX}-`) && !CURRENT_CACHES.has(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.headers.has("range")) {
    event.respondWith(
      isTtsAudio(url.pathname) ? handleTtsRangeRequest(event) : fetchOrError(request)
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(event, PRECACHE_NAME, "/index.html"));
    return;
  }

  if (url.pathname === "/audio/tts/manifest.json") {
    event.respondWith(networkFirst(event, PRECACHE_NAME));
    return;
  }

  if (
    PRECACHE_URLS.has(url.pathname) &&
    (isRevisionedBuildAsset(url.pathname) || isStaticMedia(url.pathname))
  ) {
    event.respondWith(cacheFirst(event, PRECACHE_NAME, undefined, true));
    return;
  }

  // A revisioned chunk should normally be in PRECACHE_URLS. Keep this branch
  // for a just-deployed HTML response that references a newer chunk while the
  // previous worker still controls the page.
  if (isRevisionedBuildAsset(url.pathname)) {
    event.respondWith(cacheFirst(event, PRECACHE_NAME));
    return;
  }

  if (isTtsAudio(url.pathname)) {
    event.respondWith(cacheFirst(event, AUDIO_CACHE_NAME, AUDIO_CACHE_LIMIT));
    return;
  }

  if (isStaticMedia(url.pathname)) {
    event.respondWith(cacheFirst(event, STATIC_CACHE_NAME, STATIC_CACHE_LIMIT));
    return;
  }

  // API calls and unknown GET requests remain network-only. This prevents
  // personalized or transient responses from being cached accidentally.
});

async function handleTtsRangeRequest(event) {
  const requestedRange = parseSingleRange(event.request.headers.get("range"));
  // Multipart and malformed ranges are left to the origin. Their response is
  // never placed in Cache Storage.
  if (!requestedRange) return fetchOrError(event.request);

  let cache;
  try {
    cache = await caches.open(AUDIO_CACHE_NAME);
  } catch {
    return fetchOrError(event.request);
  }

  const fullRequest = withoutRangeHeader(event.request);
  let fullResponse;
  try {
    fullResponse = await cache.match(fullRequest);
  } catch {
    // Cache Storage is an optimization; a broken cache must not block audio.
  }

  if (!fullResponse || fullResponse.status !== 200) {
    try {
      const networkResponse = await fetch(fullRequest);
      // Some origins return 206 even without a Range header. Ask the origin to
      // satisfy the original request and never cache that partial response.
      if (networkResponse.status === 206) return fetchOrError(event.request);
      if (networkResponse.status !== 200) return networkResponse;
      if (!isSafeToCache(fullRequest, networkResponse)) {
        return fetchOrError(event.request);
      }
      fullResponse = networkResponse;
      scheduleCachePut(event, cache, fullRequest, fullResponse, AUDIO_CACHE_LIMIT);
    } catch {
      return Response.error();
    }
  }

  try {
    return await createPartialResponse(fullResponse, requestedRange);
  } catch {
    // A corrupt/unreadable cached body should be evicted, then the browser gets
    // one normal Range attempt instead of an unhandled body-stream rejection.
    event.waitUntil(cache.delete(fullRequest).catch(() => false));
    return fetchOrError(event.request);
  }
}

function parseSingleRange(value) {
  if (!value || value.includes(",")) return undefined;
  const match = /^bytes=(\d+)-(\d*)$/i.exec(value.trim());
  if (!match) return undefined;

  const start = Number(match[1]);
  const end = match[2] === "" ? undefined : Number(match[2]);
  if (
    !Number.isSafeInteger(start) ||
    start < 0 ||
    (end !== undefined &&
      (!Number.isSafeInteger(end) || end < start))
  ) {
    return undefined;
  }
  return { start, end };
}

function withoutRangeHeader(request) {
  const headers = new Headers(request.headers);
  headers.delete("range");
  return new Request(request, { headers });
}

async function createPartialResponse(fullResponse, requestedRange) {
  const body = await fullResponse.arrayBuffer();
  const totalSize = body.byteLength;
  if (!Number.isSafeInteger(totalSize) || totalSize <= 0) {
    throw new Error("Full audio response has no valid size");
  }

  if (requestedRange.start >= totalSize) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Range": `bytes */${totalSize}`,
        "Content-Length": "0"
      }
    });
  }

  const end = Math.min(requestedRange.end ?? totalSize - 1, totalSize - 1);
  const partialBody = body.slice(requestedRange.start, end + 1);
  const headers = new Headers(fullResponse.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set(
    "Content-Range",
    `bytes ${requestedRange.start}-${end}/${totalSize}`
  );
  headers.set("Content-Length", String(partialBody.byteLength));
  // Fetch exposes a decoded body. Retaining encoding/transfer headers would
  // describe different bytes and can make Safari reject the partial response.
  headers.delete("Content-Encoding");
  headers.delete("Transfer-Encoding");

  return new Response(partialBody, {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

async function fetchOrError(request) {
  try {
    return await fetch(request);
  } catch {
    return Response.error();
  }
}

async function networkFirst(event, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);

  try {
    const response = await fetch(event.request, { signal: controller.signal });
    if (response.status >= 500) {
      const cached = await matchNetworkFallback(cache, event.request, fallbackUrl);
      return cached ?? response;
    }
    if (isSafeToCache(event.request, response)) {
      const cacheKey = fallbackUrl ? new Request(fallbackUrl) : event.request;
      scheduleCachePut(event, cache, cacheKey, response);
    }
    return response;
  } catch {
    const cached = await matchNetworkFallback(cache, event.request, fallbackUrl);
    return cached ?? Response.error();
  } finally {
    clearTimeout(timeoutId);
  }
}

async function matchNetworkFallback(cache, request, fallbackUrl) {
  try {
    return (
      (await cache.match(request, { ignoreSearch: true })) ??
      (fallbackUrl ? await cache.match(fallbackUrl) : undefined)
    );
  } catch {
    return undefined;
  }
}

async function cacheFirst(event, cacheName, maxEntries, ignoreSearch = false) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(event.request, { ignoreSearch });
  if (cached) return cached;

  const response = await fetch(event.request);
  if (isSafeToCache(event.request, response)) {
    scheduleCachePut(event, cache, event.request, response, maxEntries);
  }
  return response;
}

function scheduleCachePut(event, cache, request, response, maxEntries) {
  const update = (async () => {
    await cache.put(request, response.clone());
    if (maxEntries) await trimCache(cache, maxEntries);
  })().catch(() => {
    // Quota pressure or a Vary header can reject cache.put. The network
    // response remains usable, so caching failure is intentionally non-fatal.
  });
  event.waitUntil(update);
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  const overflow = keys.length - maxEntries;
  if (overflow <= 0) return;
  await Promise.all(keys.slice(0, overflow).map((request) => cache.delete(request)));
}

function isSafeToCache(request, response) {
  return (
    request.method === "GET" &&
    new URL(request.url, self.location.origin).origin === self.location.origin &&
    response.status === 200 &&
    (response.type === "basic" || response.type === "default")
  );
}

function isRevisionedBuildAsset(pathname) {
  return pathname.startsWith("/assets/") && /[-.][a-zA-Z0-9_-]{8,}\./.test(pathname);
}

function isTtsAudio(pathname) {
  return pathname.startsWith("/audio/tts/") && /\.(?:mp3|m4a|ogg|wav)$/i.test(pathname);
}

function isStaticMedia(pathname) {
  return (
    (/^\/(?:scenes|items|icons|picture-books)\//.test(pathname) &&
      /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(pathname)) ||
    (/^\/audio\/sfx\//.test(pathname) &&
      /\.(?:aac|m4a|mp3|ogg|wav)$/i.test(pathname))
  );
}
