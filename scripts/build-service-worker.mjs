import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP_SHELL_FILES = new Set([
  "index.html",
  "manifest.webmanifest",
  "audio/tts/manifest.json",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg"
]);
const BUILD_ASSET_PATTERN =
  /\.(?:avif|css|gif|jpe?g|js|json|mjs|png|svg|webp|woff2?)$/i;

export async function generateServiceWorker({
  outDir,
  sourcePath
}) {
  const files = await listFiles(outDir);
  const selectedFiles = files
    .filter(
      (file) =>
        APP_SHELL_FILES.has(file) ||
        (file.startsWith("assets/") && BUILD_ASSET_PATTERN.test(file))
    )
    .sort();

  if (!selectedFiles.includes("index.html")) {
    throw new Error(`Cannot generate service worker: ${outDir}/index.html is missing`);
  }

  const entries = await Promise.all(
    selectedFiles.map(async (file) => {
      const contents = await readFile(path.join(outDir, file));
      return {
        url: `/${file}`,
        revision: digest(contents)
      };
    })
  );
  const indexEntry = entries.find(({ url }) => url === "/index.html");
  const manifest = [
    { url: "/", revision: indexEntry.revision },
    ...entries
  ];
  const source = await readFile(sourcePath, "utf8");
  // Cache strategy changes are release changes even when application assets
  // are byte-identical. Include the source policy in the deterministic version.
  const buildVersion = digest(
    Buffer.from(
      JSON.stringify({
        manifest,
        serviceWorkerPolicyRevision: digest(Buffer.from(source))
      })
    )
  );
  const generated = source
    .replace(
      /const BUILD_VERSION = "[^"]*";/,
      `const BUILD_VERSION = "${buildVersion}";`
    )
    .replace(
      /const PRECACHE_ASSETS = \[[\s\S]*?\];/,
      `const PRECACHE_ASSETS = ${JSON.stringify(manifest, null, 2)};`
    );

  if (generated === source) {
    throw new Error("Cannot generate service worker: build markers were not found");
  }

  await writeFile(path.join(outDir, "sw.js"), generated);
  return { buildVersion, manifest };
}

async function listFiles(directory, relativeDirectory = "") {
  const entries = await readdir(path.join(directory, relativeDirectory), {
    withFileTypes: true
  });
  const results = [];
  for (const entry of entries) {
    const relativePath = path.posix.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFiles(directory, relativePath)));
    } else if (entry.isFile()) {
      results.push(relativePath);
    }
  }
  return results;
}

function digest(contents) {
  return createHash("sha256").update(contents).digest("hex").slice(0, 16);
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (import.meta.url === invokedPath) {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const result = await generateServiceWorker({
    outDir: path.join(projectRoot, "dist"),
    sourcePath: path.join(projectRoot, "public", "sw.js")
  });
  process.stdout.write(
    `Generated service worker ${result.buildVersion} with ${result.manifest.length} assets.\n`
  );
}
