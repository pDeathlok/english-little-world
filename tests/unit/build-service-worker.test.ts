import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// The production helper is plain ESM so Node can run it without a build step.
// @ts-expect-error The local .mjs module intentionally has no declaration file.
import { generateServiceWorker as generateServiceWorkerUntyped } from "../../scripts/build-service-worker.mjs";

interface BuildResult {
  buildVersion: string;
  manifest: Array<{ url: string; revision: string }>;
}

const generateServiceWorker = generateServiceWorkerUntyped as (paths: {
  outDir: string;
  sourcePath: string;
}) => Promise<BuildResult>;

const temporaryDirectories: string[] = [];
const template = `const BUILD_VERSION = "source";
const PRECACHE_ASSETS = [{ url: "/", revision: "source" }];
`;

async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), "elw-sw-test-"));
  temporaryDirectories.push(root);
  const outDir = path.join(root, "dist");
  const sourcePath = path.join(root, "sw.js");
  const files: Record<string, string> = {
    "index.html": "<main>app</main>",
    "manifest.webmanifest": "{}",
    "assets/index-12345678.js": "console.log('app')",
    "assets/voice-12345678.mp3": "must not precache",
    "items/generated/toy/ball.webp": "generated item",
    "scenes/toy/background.jpg": "scene",
    "audio/tts/manifest.json": "{}",
    "audio/tts/en/voice.mp3": "must not precache",
    "items/legacy.png": "must not precache"
  };
  for (const [file, contents] of Object.entries(files)) {
    const destination = path.join(outDir, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, contents);
  }
  await writeFile(sourcePath, template);
  return { outDir, sourcePath };
}

afterEach(async () => {
  const { rm } = await import("node:fs/promises");
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true })
    )
  );
});

describe("service-worker build", () => {
  it("precaches only the app shell and leaves media for on-demand caching", async () => {
    const paths = await fixture();

    const result = await generateServiceWorker(paths);
    const urls = result.manifest.map(({ url }) => url);

    expect(urls).toContain("/audio/tts/manifest.json");
    expect(urls).not.toContain("/items/generated/toy/ball.webp");
    expect(urls).not.toContain("/scenes/toy/background.jpg");
    expect(urls).not.toContain("/audio/tts/en/voice.mp3");
    expect(urls).not.toContain("/assets/voice-12345678.mp3");
    expect(urls).not.toContain("/items/legacy.png");
  });

  it("changes BUILD_VERSION when only the worker policy changes", async () => {
    const paths = await fixture();
    const first = await generateServiceWorker(paths);

    await writeFile(paths.sourcePath, `${template}// changed caching policy\n`);
    const second = await generateServiceWorker(paths);
    const generated = await readFile(path.join(paths.outDir, "sw.js"), "utf8");

    expect(second.buildVersion).not.toBe(first.buildVersion);
    expect(generated).toContain(`const BUILD_VERSION = "${second.buildVersion}"`);
  });
});
