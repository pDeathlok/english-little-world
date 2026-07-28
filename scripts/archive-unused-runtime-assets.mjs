import { mkdir, readFile, readdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ttsRoot = path.join(projectRoot, "public", "audio", "tts");
const archiveRoot = path.join(projectRoot, "assets", "runtime-source", "tts-orphans");
const apply = process.argv.includes("--apply");
const manifest = JSON.parse(
  await readFile(path.join(ttsRoot, "manifest.json"), "utf8")
);
const referenced = new Set(
  Object.values(manifest).map((value) => String(value).replace(/^\/audio\/tts\//, ""))
);
const unused = [];

for (const locale of ["en", "zh"]) {
  const names = await readdir(path.join(ttsRoot, locale));
  for (const name of names) {
    if (!name.endsWith(".mp3")) continue;
    const relativePath = path.posix.join(locale, name);
    if (referenced.has(relativePath)) continue;
    const source = path.join(ttsRoot, relativePath);
    unused.push({
      relativePath,
      source,
      bytes: (await stat(source)).size
    });
  }
}

if (apply) {
  for (const entry of unused) {
    const destination = path.join(archiveRoot, entry.relativePath);
    await mkdir(path.dirname(destination), { recursive: true });
    await rename(entry.source, destination);
  }
}

const totalBytes = unused.reduce((total, entry) => total + entry.bytes, 0);
const action = apply ? "Archived" : "Would archive";
console.log(
  `${action} ${unused.length} unused TTS files (${formatBytes(totalBytes)})` +
    (apply ? ` to ${path.relative(projectRoot, archiveRoot)}.` : ". Run with --apply to move them.")
);

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
}
