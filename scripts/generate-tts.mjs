import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createServer } from "vite";
import { inspectMp3 } from "./audit-audio-files.mjs";

const execFileAsync = promisify(execFile);
const projectRoot = new URL("../", import.meta.url);
const outputRoot = new URL("public/audio/tts/", projectRoot);
const edgeTtsBin = process.env.EDGE_TTS_BIN ?? "edge-tts";
const pictureBookFilter = process.argv
  .find((argument) => argument.startsWith("--picture-book="))
  ?.slice("--picture-book=".length);

const vite = await createServer({
  root: fileURLToPath(projectRoot),
  appType: "custom",
  logLevel: "silent",
  server: { middlewareMode: true }
});
const { scenes } = await vite.ssrLoadModule("/src/content/scenes.ts");
const { pictureBooks } = await vite.ssrLoadModule("/src/content/picture-books.ts");
const {
  getItemExpressionCount,
  getItemWord,
  getRandomItemExpression
} = await vite.ssrLoadModule("/src/content/item-speech.ts");
const englishTexts = [];
const chineseTexts = [];
const pictureBookJobs = [];

for (const scene of scenes) {
  for (const item of scene.items) {
    const word = getItemWord(scene.id, item);
    const lower = word.en.toLowerCase();
    englishTexts.push(
      word.en,
      `Find the ${lower}.`,
      `Which one is the ${lower}?`,
      `You found it! ${word.en}!`
    );
    chineseTexts.push(
      word.zh,
      `找到${word.zh}。`,
      `哪一个是${word.zh}？`,
      `找到了！${word.zh}！`
    );

    for (const complexity of ["simple", "complex"]) {
      const expressionCount = getItemExpressionCount(scene.id, item.id, complexity);
      for (let index = 0; index < expressionCount; index += 1) {
        const expression = getRandomItemExpression(
          scene.id,
          item,
          () => (index + 0.25) / expressionCount,
          complexity
        );
        englishTexts.push(expression.en);
        chineseTexts.push(expression.zh);
      }
    }
  }
}

const pictureBookVoiceProfiles = {
  bengbeng: {
    "en-US": { voice: "en-US-AnaNeural", rate: "-8%", pitch: "+8Hz" },
    "zh-CN": { voice: "zh-CN-XiaoxiaoNeural", rate: "-2%", pitch: "+6Hz" }
  },
  tiaotiao: {
    "en-US": { voice: "en-US-JennyNeural", rate: "-8%", pitch: "+0Hz" },
    "zh-CN": { voice: "zh-CN-XiaoxiaoNeural", rate: "-4%", pitch: "+0Hz" }
  },
  dundun: {
    "en-US": { voice: "en-US-GuyNeural", rate: "-10%", pitch: "-2Hz" },
    "zh-CN": { voice: "zh-CN-YunyangNeural", rate: "-4%", pitch: "-2Hz" }
  }
};

for (const book of pictureBooks) {
  for (const page of book.pages) {
    for (const dialogue of page.dialogue) {
      for (const [locale, text] of [
        ["en-US", dialogue.textEn],
        ["zh-CN", dialogue.textZh]
      ]) {
        pictureBookJobs.push({
          bookId: book.id,
          text,
          locale,
          manifestVariant: dialogue.speaker,
          ...pictureBookVoiceProfiles[dialogue.speaker][locale]
        });
      }
    }
    for (const prop of page.layeredScene?.props ?? []) {
      if (!prop.speech) continue;
      pictureBookJobs.push(
        {
          bookId: book.id,
          text: prop.speech.en,
          locale: "en-US"
        },
        {
          bookId: book.id,
          text: prop.speech.zh,
          locale: "zh-CN"
        }
      );
    }
  }
}
await vite.close();

englishTexts.push("Let's look again.", "Let's touch it together.", "More, please.");
chineseTexts.push("我们再找找看。", "我们一起点一点。");

const jobsByKey = new Map();
for (const job of [
  ...unique(englishTexts).map((text) => ({ text, locale: "en-US" })),
  ...unique(chineseTexts).map((text) => ({ text, locale: "zh-CN" })),
  ...pictureBookJobs
]) {
  jobsByKey.set(
    `${job.locale}|${normalizeText(job.text)}${
      job.manifestVariant ? `|${job.manifestVariant}` : ""
    }`,
    job
  );
}
if (
  pictureBookFilter &&
  !pictureBooks.some((book) => book.id === pictureBookFilter)
) {
  throw new Error(`Unknown picture book filter: ${pictureBookFilter}`);
}
const jobs = pictureBookFilter
  ? [...jobsByKey.values()].filter((job) => job.bookId === pictureBookFilter)
  : [...jobsByKey.values()];
const previousManifest = await readPreviousManifest();
const manifest = pictureBookFilter
  ? Object.fromEntries(
      Object.entries(previousManifest).filter(([key]) => jobsByKey.has(key))
    )
  : {};

await mkdir(new URL("en/", outputRoot), { recursive: true });
await mkdir(new URL("zh/", outputRoot), { recursive: true });

let completed = 0;
let generated = 0;
let reused = 0;
let skipped = 0;
const createdThisRun = new Set();
const queue = [...jobs];
const workers = Array.from({ length: 10 }, async () => {
  while (queue.length > 0) {
    const job = queue.shift();
    if (!job) return;
    const normalized = normalizeText(job.text);
    const digest = createHash("sha1")
      .update(
        `${job.locale}|${normalized}${
          job.manifestVariant ? `|${job.manifestVariant}` : ""
        }`
      )
      .digest("hex");
    const languageDirectory = job.locale === "zh-CN" ? "zh" : "en";
    const fileName = `${digest.slice(0, 16)}.mp3`;
    const relativePath = `/audio/tts/${languageDirectory}/${fileName}`;
    const outputPath = new URL(`${languageDirectory}/${fileName}`, outputRoot);
    const voice =
      job.voice ??
      (job.locale === "zh-CN"
        ? "zh-CN-YunxiaNeural"
        : Number.parseInt(digest.slice(0, 2), 16) % 2 === 0
          ? "en-US-AvaMultilingualNeural"
          : "en-US-EmmaMultilingualNeural");
    const rate = job.rate ?? (job.locale === "zh-CN" ? "+2%" : "-10%");
    const pitch = job.pitch ?? (job.locale === "zh-CN" ? "+5Hz" : "+0Hz");

    let existingStatus = await inspectExistingAudio(outputPath);
    if (existingStatus === "invalid") {
      await removeFile(outputPath);
      console.warn(`Removed invalid existing audio: ${relativePath}`);
      existingStatus = "missing";
    }
    let reusedCaseOnly = false;
    if (
      existingStatus === "missing" &&
      (await reuseFirstLetterCapitalization({
        locale: job.locale,
        normalized,
        outputPath,
        previousManifest
      }))
    ) {
      reused += 1;
      reusedCaseOnly = true;
      existingStatus = "valid";
      createdThisRun.add(outputPath.pathname);
    }
    if (existingStatus === "valid") {
      if (!reusedCaseOnly) skipped += 1;
    } else {
      await generateWithRetry({
        voice,
        rate,
        pitch,
        text: normalized,
        outputPath: outputPath.pathname
      });
      generated += 1;
      createdThisRun.add(outputPath.pathname);
    }
    manifest[
      `${job.locale}|${normalized}${
        job.manifestVariant ? `|${job.manifestVariant}` : ""
      }`
    ] = relativePath;
    completed += 1;
    if (completed % 25 === 0 || completed === jobs.length) {
      console.log(
        `${pictureBookFilter ? `Picture book ${pictureBookFilter}: ` : ""}` +
          `processed ${completed}/${jobs.length} ` +
          `(${generated} generated, ${reused} case-only reused, ${skipped} existing)`
      );
    }
  }
});

const workerResults = await Promise.allSettled(workers);
const failedWorker = workerResults.find((result) => result.status === "rejected");
if (failedWorker) {
  await Promise.all([...createdThisRun].map((createdPath) => removeFile(createdPath)));
  throw failedWorker.reason;
}
await writeFile(
  new URL("manifest.json", outputRoot),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf8"
);
const referencedAudio = new Set(Object.values(manifest));
let pruned = 0;
for (const languageDirectory of ["en", "zh"]) {
  const directoryUrl = new URL(`${languageDirectory}/`, outputRoot);
  for (const fileName of await readdir(directoryUrl)) {
    if (!fileName.endsWith(".mp3")) continue;
    const relativePath = `/audio/tts/${languageDirectory}/${fileName}`;
    if (referencedAudio.has(relativePath)) continue;
    await unlink(new URL(fileName, directoryUrl));
    pruned += 1;
  }
}
if (pruned > 0) console.log(`Pruned ${pruned} unreferenced audio files.`);

async function generateWithRetry({ voice, rate, pitch, text, outputPath }) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await removeFile(outputPath);
      await execFileAsync(edgeTtsBin, [
        "--voice",
        voice,
        `--rate=${rate}`,
        `--pitch=${pitch}`,
        "--text",
        text,
        "--write-media",
        outputPath
      ]);
      const inspection = inspectMp3(await readFile(outputPath));
      if (!hasRequiredTtsProfile(inspection)) {
        throw new Error("generated audio does not match the required TTS profile");
      }
      return;
    } catch (error) {
      lastError = error;
      await removeFile(outputPath);
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 750));
    }
  }
  throw lastError;
}

async function inspectExistingAudio(path) {
  try {
    const inspection = inspectMp3(await readFile(path));
    return hasRequiredTtsProfile(inspection) ? "valid" : "invalid";
  } catch (error) {
    return error?.code === "ENOENT" ? "missing" : "invalid";
  }
}

function hasRequiredTtsProfile(inspection) {
  return (
    inspection.version === 2 &&
    inspection.layer === 3 &&
    inspection.sampleRate === 24_000 &&
    inspection.channels === 1 &&
    inspection.bitRates.length === 1 &&
    inspection.bitRates[0] === 48_000 &&
    inspection.durationSeconds >= 0.5 &&
    inspection.durationSeconds <= 8
  );
}

async function reuseFirstLetterCapitalization({
  locale,
  normalized,
  outputPath,
  previousManifest
}) {
  if (!/^[A-Z]/.test(normalized)) return false;
  const oldText = `${normalized.charAt(0).toLowerCase()}${normalized.slice(1)}`;
  const oldPath = previousManifest[`${locale}|${oldText}`];
  if (
    typeof oldPath !== "string" ||
    !/^\/audio\/tts\/(en|zh)\/[a-f0-9]{16}\.mp3$/.test(oldPath)
  ) {
    return false;
  }

  const sourcePath = new URL(oldPath.replace(/^\/audio\/tts\//, ""), outputRoot);
  if ((await inspectExistingAudio(sourcePath)) !== "valid") return false;
  await copyFile(sourcePath, outputPath);
  return (await inspectExistingAudio(outputPath)) === "valid";
}

async function readPreviousManifest() {
  try {
    return JSON.parse(await readFile(new URL("manifest.json", outputRoot), "utf8"));
  } catch {
    return {};
  }
}

async function removeFile(path) {
  try {
    await unlink(path);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

function unique(values) {
  return [...new Set(values.map(normalizeText).filter(Boolean))];
}

function normalizeText(text) {
  return text.replace(/[!]+/g, ".").replace(/\s+/g, " ").trim();
}
