import { readdir, stat } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";

const distRoot = resolve("dist");
const files = await listFiles(distRoot);
const measurements = await Promise.all(
  files.map(async (file) => ({
    file,
    relativePath: relative(distRoot, file),
    size: (await stat(file)).size
  }))
);

const totalBytes = measurements.reduce((total, entry) => total + entry.size, 0);
const javascriptBytes = sumByExtension(".js");
const cssBytes = sumByExtension(".css");
const nonAudio = measurements.filter((entry) => extname(entry.file) !== ".mp3");
const largestNonAudio = nonAudio.sort((left, right) => right.size - left.size)[0];

// The content library is loaded on demand, so its total size and individual
// media sizes are informational. Only startup code has a hard budget.
const limits = {
  javascriptBytes: 400 * 1024,
  cssBytes: 80 * 1024
};
const failures = [];

checkLimit("JavaScript", javascriptBytes, limits.javascriptBytes);
checkLimit("CSS", cssBytes, limits.cssBytes);

if (failures.length > 0) {
  console.error("Bundle budget failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  [
    `Startup code budget passed: ${formatBytes(javascriptBytes)} JavaScript`,
    `${formatBytes(cssBytes)} CSS`,
    `${formatBytes(totalBytes)} on-demand content library`,
    largestNonAudio
      ? `${formatBytes(largestNonAudio.size)} largest media file (${largestNonAudio.relativePath})`
      : "no non-audio assets"
  ].join(", ")
);

function sumByExtension(extension) {
  return measurements
    .filter((entry) => extname(entry.file) === extension)
    .reduce((total, entry) => total + entry.size, 0);
}

function checkLimit(label, actual, limit) {
  if (actual > limit) {
    failures.push(`${label} is ${formatBytes(actual)}; limit is ${formatBytes(limit)}.`);
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory() ? listFiles(path) : [path];
    })
  );
  return nested.flat();
}
