import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const serviceWorkerSource = readFileSync(
  new URL("../../public/sw.js", import.meta.url),
  "utf8"
);

interface Harness {
  dispatch(request: Request): Promise<Response>;
  dispatchRange(range: string): Promise<Response>;
  fetchMock: ReturnType<typeof vi.fn>;
  openMock: ReturnType<typeof vi.fn>;
  putMock: ReturnType<typeof vi.fn>;
  storedResponse: () => Response | undefined;
}

function createHarness(
  initialResponse: Response | undefined,
  fetchImplementation: (request: Request) => Promise<Response>,
  additionalPrecacheUrls: string[] = []
): Harness {
  let stored = initialResponse;
  const listeners = new Map<string, (event: unknown) => void>();
  const waitUntilPromises: Promise<unknown>[] = [];
  const fetchMock = vi.fn(fetchImplementation);
  const putMock = vi.fn(async (_request: Request, response: Response) => {
    stored = response.clone();
  });
  const cache = {
    match: vi.fn(async () => stored?.clone()),
    put: putMock,
    keys: vi.fn(async () => []),
    delete: vi.fn(async () => {
      stored = undefined;
      return true;
    })
  };
  const openMock = vi.fn(async () => cache);
  const cachesMock = {
    open: openMock,
    keys: vi.fn(async () => []),
    delete: vi.fn(async () => true)
  };

  const evaluatedSource =
    additionalPrecacheUrls.length === 0
      ? serviceWorkerSource
      : serviceWorkerSource.replace(
          /const PRECACHE_ASSETS = \[[\s\S]*?\];/,
          `const PRECACHE_ASSETS = ${JSON.stringify(
            [
              { url: "/", revision: "test" },
              ...additionalPrecacheUrls.map((url) => ({ url, revision: "test" }))
            ],
            null,
            2
          )};`
        );

  runInNewContext(evaluatedSource, {
    self: {
      location: { origin: "https://example.test" },
      addEventListener(type: string, listener: (event: unknown) => void) {
        listeners.set(type, listener);
      },
      skipWaiting: vi.fn(async () => undefined),
      clients: { claim: vi.fn(async () => undefined) }
    },
    caches: cachesMock,
    fetch: fetchMock,
    Request,
    Response,
    Headers,
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    Promise,
    Set,
    Error,
    Number,
    Math
  });

  const dispatch = async (request: Request) => {
    let responsePromise: Promise<Response> | undefined;
    listeners.get("fetch")?.({
      request,
      respondWith(value: Promise<Response> | Response) {
        responsePromise = Promise.resolve(value);
      },
      waitUntil(value: Promise<unknown>) {
        waitUntilPromises.push(Promise.resolve(value));
      }
    });
    if (!responsePromise) throw new Error("Fetch event was not handled");
    const response = await responsePromise;
    await Promise.all(waitUntilPromises);
    return response;
  };

  return {
    dispatch,
    async dispatchRange(range) {
      return dispatch(
        new Request("https://example.test/audio/tts/en/example.mp3", {
          headers: { Range: range }
        })
      );
    },
    fetchMock,
    openMock,
    putMock,
    storedResponse: () => stored
  };
}

describe("service worker audio Range handling", () => {
  it("slices a cached full response into a standards-compliant 206", async () => {
    const fullBody = Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]);
    const harness = createHarness(
      new Response(fullBody, {
        status: 200,
        headers: { "Content-Type": "audio/mpeg" }
      }),
      async () => {
        throw new Error("network should not be used");
      }
    );

    const response = await harness.dispatchRange("bytes=2-5");

    expect(response.status).toBe(206);
    expect(response.headers.get("Content-Range")).toBe("bytes 2-5/8");
    expect(response.headers.get("Content-Length")).toBe("4");
    expect(response.headers.get("Accept-Ranges")).toBe("bytes");
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual([
      2, 3, 4, 5
    ]);
    expect(harness.fetchMock).not.toHaveBeenCalled();
  });

  it("fetches and caches a complete body on a Range cache miss", async () => {
    const fullBody = Uint8Array.from([10, 11, 12, 13, 14, 15]);
    const harness = createHarness(
      undefined,
      async () =>
        new Response(fullBody, {
          status: 200,
          headers: { "Content-Type": "audio/mpeg" }
        })
    );

    const response = await harness.dispatchRange("bytes=3-");
    const fetchedRequest = harness.fetchMock.mock.calls[0][0] as Request;

    expect(fetchedRequest.headers.has("range")).toBe(false);
    expect(response.status).toBe(206);
    expect(response.headers.get("Content-Range")).toBe("bytes 3-5/6");
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual([
      13, 14, 15
    ]);
    expect(harness.putMock).toHaveBeenCalledTimes(1);
    expect(harness.storedResponse()?.status).toBe(200);
  });

  it("never caches an upstream 206 and delegates the original Range", async () => {
    const harness = createHarness(undefined, async (request) => {
      if (!request.headers.has("range")) {
        return new Response(Uint8Array.from([1, 2]), {
          status: 206,
          headers: { "Content-Range": "bytes 0-1/8" }
        });
      }
      return new Response(Uint8Array.from([4, 5]), {
        status: 206,
        headers: { "Content-Range": "bytes 4-5/8" }
      });
    });

    const response = await harness.dispatchRange("bytes=4-5");

    expect(response.status).toBe(206);
    expect(response.headers.get("Content-Range")).toBe("bytes 4-5/8");
    expect(harness.fetchMock).toHaveBeenCalledTimes(2);
    expect(harness.putMock).not.toHaveBeenCalled();
  });

  it("uses a cached manifest for 5xx responses but preserves 5xx without a cache", async () => {
    const cachedHarness = createHarness(
      new Response('{"cached":true}', { status: 200 }),
      async () => new Response("temporarily unavailable", { status: 503 })
    );
    const request = () =>
      new Request("https://example.test/audio/tts/manifest.json");

    const cachedResponse = await cachedHarness.dispatch(request());
    const uncachedHarness = createHarness(
      undefined,
      async () => new Response("temporarily unavailable", { status: 503 })
    );
    const uncachedResponse = await uncachedHarness.dispatch(request());

    expect(cachedResponse.status).toBe(200);
    expect(await cachedResponse.text()).toBe('{"cached":true}');
    expect(uncachedResponse.status).toBe(503);
    expect(cachedHarness.openMock).toHaveBeenCalledWith(
      "english-little-world-precache-source"
    );
    expect(cachedHarness.putMock).not.toHaveBeenCalled();
    expect(uncachedHarness.putMock).not.toHaveBeenCalled();
  });

  it("serves explicitly precached shell media without duplicate runtime writes", async () => {
    const iconUrl = "/icons/icon-192.png";
    const harness = createHarness(
      new Response("cached icon", {
        status: 200,
        headers: { "Content-Type": "image/png" }
      }),
      async () => {
        throw new Error("precache should satisfy this request");
      },
      [iconUrl]
    );

    const response = await harness.dispatch(
      new Request(`https://example.test${iconUrl}`)
    );

    expect(await response.text()).toBe("cached icon");
    expect(harness.openMock).toHaveBeenCalledWith(
      "english-little-world-precache-source"
    );
    expect(harness.fetchMock).not.toHaveBeenCalled();
    expect(harness.putMock).not.toHaveBeenCalled();
  });

  it.each([
    ["/picture-books/example/page-01.webp", "image/webp"],
    ["/audio/sfx/sources/tap.mp3", "audio/mpeg"]
  ])("caches %s only after it is requested", async (runtimeUrl, contentType) => {
    const harness = createHarness(
      undefined,
      async () =>
        new Response("runtime media", {
          status: 200,
          headers: { "Content-Type": contentType }
        })
    );

    const response = await harness.dispatch(
      new Request(`https://example.test${runtimeUrl}`)
    );

    expect(await response.text()).toBe("runtime media");
    expect(harness.openMock).toHaveBeenCalledWith(
      "english-little-world-static-source"
    );
    expect(harness.fetchMock).toHaveBeenCalledTimes(1);
    expect(harness.putMock).toHaveBeenCalledTimes(1);
  });
});
