import { stat, readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const projectRoot = new URL("../", import.meta.url);
const publicRoot = new URL("public/", projectRoot);
const manifest = JSON.parse(
  await readFile(new URL("audio/tts/manifest.json", publicRoot), "utf8")
);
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
const { getItemImageSrc } = await vite.ssrLoadModule("/src/lib/item-assets.ts");
const problems = [];
const expectedAudio = new Set();

try {
  if (scenes.length !== 10) problems.push(`Expected 10 scenes, found ${scenes.length}.`);

  for (const scene of scenes) {
    const itemIds = scene.items.map((item) => item.id);
    if (scene.items.length !== 12) {
      problems.push(`${scene.id}: expected 12 items, found ${scene.items.length}.`);
    }
    if (new Set(itemIds).size !== itemIds.length) {
      problems.push(`${scene.id}: item IDs are not unique.`);
    }

    const backgroundPath =
      scene.id === "snack-time" || scene.id === "toy-room"
        ? `/scenes/${scene.id}/background.jpg`
        : `/scenes/${scene.id}/background-v2.webp`;
    await checkPublicFile(backgroundPath, `${scene.id}: background`);

    for (const item of scene.items) {
      await checkPublicFile(
        getItemImageSrc(scene.id, item.id),
        `${scene.id}:${item.id} image`
      );

      const word = getItemWord(scene.id, item);
      const lower = word.en.toLowerCase();
      collectAudio("en-US", [
        word.en,
        `Find the ${lower}.`,
        `Which one is the ${lower}?`,
        `You found it! ${word.en}!`
      ]);
      collectAudio("zh-CN", [
        word.zh,
        `找到${word.zh}。`,
        `哪一个是${word.zh}？`,
        `找到了！${word.zh}！`
      ]);

      for (const complexity of ["simple", "complex"]) {
        const expressionCount = getItemExpressionCount(
          scene.id,
          item.id,
          complexity
        );
        const minimum = complexity === "simple" ? 4 : 6;
        if (expressionCount < minimum) {
          problems.push(
            `${scene.id}:${item.id} has only ${expressionCount} ${complexity} expressions.`
          );
        }
        for (let index = 0; index < expressionCount; index += 1) {
          const expression = getRandomItemExpression(
            scene.id,
            item,
            () => (index + 0.25) / expressionCount,
            complexity
          );
          collectAudio("en-US", [expression.en]);
          collectAudio("zh-CN", [expression.zh]);
        }
      }
    }

    for (const prompt of scene.prompts) {
      if (!itemIds.includes(prompt.targetItemId)) {
        problems.push(
          `${scene.id}:${prompt.id} targets missing item ${prompt.targetItemId}.`
        );
      }
    }
  }

  collectAudio("en-US", [
    "Let's look again.",
    "Let's touch it together.",
    "More, please."
  ]);
  collectAudio("zh-CN", ["我们再找找看。", "我们一起点一点。"]);

  for (const book of pictureBooks) {
    await checkPublicFile(book.cover, `${book.id}: cover`);
    for (const page of book.pages) {
      await checkPublicFile(page.image, `${book.id}:${page.id} illustration`);
      for (const character of page.layeredScene?.characters ?? []) {
        await checkPublicFile(
          character.sprite,
          `${book.id}:${page.id}:${character.id} character sprite`
        );
      }
      for (const prop of page.layeredScene?.props ?? []) {
        await checkPublicFile(
          prop.source,
          `${book.id}:${page.id}:${prop.id} interactive prop`
        );
        if (prop.speech) {
          collectAudio("en-US", [prop.speech.en]);
          collectAudio("zh-CN", [prop.speech.zh]);
        }
      }
      for (const dialogue of page.dialogue) {
        collectAudio("en-US", [dialogue.textEn], dialogue.speaker);
        collectAudio("zh-CN", [dialogue.textZh], dialogue.speaker);
      }
    }
  }

  for (const key of expectedAudio) {
    const audioPath = manifest[key];
    if (!audioPath) {
      problems.push(`Missing TTS manifest entry: ${key}`);
      continue;
    }
    await checkPublicFile(audioPath, `TTS ${key}`);
  }

  for (const [key, audioPath] of Object.entries(manifest)) {
    if (!expectedAudio.has(key)) {
      problems.push(`Unexpected TTS manifest entry: ${key}`);
    }
    await checkPublicFile(audioPath, `Manifest file ${key}`);
  }

  const manifestPaths = new Set(Object.values(manifest));
  for (const locale of ["en", "zh"]) {
    const files = await readdir(new URL(`audio/tts/${locale}/`, publicRoot));
    for (const file of files) {
      if (!file.endsWith(".mp3")) continue;
      const audioPath = `/audio/tts/${locale}/${file}`;
      if (!manifestPaths.has(audioPath)) {
        problems.push(`Unreferenced runtime TTS file: ${audioPath}`);
      }
    }
  }
} finally {
  await vite.close();
}

if (problems.length > 0) {
  console.error(`Content audit failed with ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log(
  `Content audit passed: ${scenes.length} scenes, ` +
    `${scenes.reduce((total, scene) => total + scene.items.length, 0)} items, ` +
    `${pictureBooks.length} picture book, ` +
    `${expectedAudio.size} required TTS entries, ${Object.keys(manifest).length} manifest files.`
);

function collectAudio(locale, texts, variant) {
  for (const text of texts) {
    expectedAudio.add(
      `${locale}|${normalizeText(text)}${variant ? `|${variant}` : ""}`
    );
  }
}

function normalizeText(text) {
  return text.replace(/[!]+/g, ".").replace(/\s+/g, " ").trim();
}

async function checkPublicFile(relativePath, label) {
  try {
    const file = await stat(new URL(relativePath.replace(/^\//, ""), publicRoot));
    if (!file.isFile() || file.size === 0) problems.push(`${label} is empty.`);
  } catch {
    problems.push(`${label} is missing at ${relativePath}.`);
  }
}
