import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { scenes } from "../../src/content/scenes";
import { pictureBooks } from "../../src/content/picture-books";
import { getItemExpressionCount, getRandomItemExpression } from "../../src/content/item-speech";
import { getItemImageSrc } from "../../src/lib/item-assets";

describe("scene content", () => {
  it("provides three complete picture books with local artwork", () => {
    expect(pictureBooks).toHaveLength(3);
    expect(new Set(pictureBooks.map((book) => book.id)).size).toBe(3);

    for (const book of pictureBooks) {
      expect(book.pages).toHaveLength(8);
      expect(existsSync(resolve("public", book.cover.slice(1))), `${book.id} cover`).toBe(true);
      for (const page of book.pages) {
        expect(
          existsSync(resolve("public", page.image.slice(1))),
          `${book.id}:${page.id} artwork`
        ).toBe(true);
        expect(page.textEn).not.toHaveLength(0);
        expect(page.textZh).not.toHaveLength(0);
        expect(page.dialogue.length).toBeGreaterThan(0);
      }
    }
  });

  it("provides ten distinct word-book topics", () => {
    expect(scenes).toHaveLength(10);
    expect(new Set(scenes.map((scene) => scene.id)).size).toBe(10);
    for (const scene of scenes) {
      expect(scene.subtitleZh, `${scene.id} Chinese subtitle`).not.toHaveLength(0);
    }
  });

  it("has a loadable generated image for every interactive item", () => {
    for (const scene of scenes) {
      for (const item of scene.items) {
        const source = getItemImageSrc(scene.id, item.id);
        expect(
          existsSync(resolve("public", source.slice(1))),
          `${scene.id}:${item.id} image at ${source}`
        ).toBe(true);
      }
    }
  });

  it("gives every interactive item a rich expression set", () => {
    for (const scene of scenes) {
      for (const item of scene.items) {
        expect(item.fallbackText.phrases?.length, `${scene.id}:${item.id} phrases`).toBeGreaterThanOrEqual(6);
        expect(item.fallbackText.sentences?.length, `${scene.id}:${item.id} sentences`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it("gives every topic twelve uniquely identified items and bilingual expressions", () => {
    for (const scene of scenes) {
      expect(scene.items, `${scene.id} items`).toHaveLength(12);
      expect(new Set(scene.items.map((item) => item.id)).size, `${scene.id} unique item IDs`)
        .toBe(12);
      for (const item of scene.items) {
        expect(getItemExpressionCount(scene.id, item.id), `${scene.id}:${item.id} bilingual expressions`)
          .toBeGreaterThanOrEqual(6);
        const expression = getRandomItemExpression(scene.id, item, () => 0);
        expect(expression.en).not.toHaveLength(0);
        expect(expression.zh).not.toHaveLength(0);
      }
    }
  });

  it("gives every item four short, repeatable double-tap phrases", () => {
    for (const scene of scenes) {
      for (const item of scene.items) {
        const count = getItemExpressionCount(scene.id, item.id, "simple");
        expect(count, `${scene.id}:${item.id} simple expressions`).toBe(4);
        const expressions = Array.from({ length: count }, (_, index) =>
          getRandomItemExpression(
            scene.id,
            item,
            () => (index + 0.01) / count,
            "simple"
          ).en
        );
        expect(new Set(expressions).size, `${scene.id}:${item.id} unique simple expressions`).toBe(
          count
        );
        for (const expression of expressions) {
          const wordCount = expression.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
          expect(
            expression,
            `${scene.id}:${item.id} starts with a capital letter`
          ).toMatch(/^[A-Z]/);
          expect(wordCount, `${scene.id}:${item.id} concise phrase: ${expression}`).toBeGreaterThan(1);
          expect(wordCount, `${scene.id}:${item.id} concise phrase: ${expression}`).toBeLessThanOrEqual(5);
          expect(
            expression,
            `${scene.id}:${item.id} noun phrase only: ${expression}`
          ).not.toMatch(/^(I see|Find|Look at|Touch|Point to|Say|Watch|Can|Which)\b/i);
        }
      }
    }
  });

  it("uses simple adjective-and-noun combinations for apple", () => {
    const scene = scenes.find((candidate) => candidate.id === "snack-time");
    expect(scene).toBeDefined();
    const item = scene!.items.find((candidate) => candidate.id === "apple");
    expect(item).toBeDefined();
    const count = getItemExpressionCount(scene!.id, item!.id, "simple");
    const expressions = Array.from({ length: count }, (_, index) =>
      getRandomItemExpression(
        scene!.id,
        item!,
        () => (index + 0.01) / count,
        "simple"
      ).en
    );

    expect(expressions).toEqual([
      "Red apple.",
      "Round apple.",
      "Juicy apple.",
      "Sweet apple."
    ]);
  });

  it("keeps simple phrases and full sentences meaningfully distinct", () => {
    const completeSentenceStart =
      /^(I|We|You|He|She|It|This|That|The|Can|Could|Would|Let's|Where|What|How|Why)\b/i;

    for (const scene of scenes) {
      for (const item of scene.items) {
        const simpleCount = getItemExpressionCount(scene.id, item.id, "simple");
        const complexCount = getItemExpressionCount(scene.id, item.id, "complex");
        const simple = Array.from({ length: simpleCount }, (_, index) =>
          getRandomItemExpression(
            scene.id,
            item,
            () => (index + 0.01) / simpleCount,
            "simple"
          ).en
        );
        const complex = Array.from({ length: complexCount }, (_, index) =>
          getRandomItemExpression(
            scene.id,
            item,
            () => (index + 0.01) / complexCount,
            "complex"
          ).en
        );

        expect(complexCount, `${scene.id}:${item.id} full sentences`).toBeGreaterThanOrEqual(6);
        expect(
          complex.filter((expression) => simple.includes(expression)),
          `${scene.id}:${item.id} overlapping levels`
        ).toEqual([]);
        for (const expression of complex) {
          const wordCount = expression.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
          expect(
            wordCount,
            `${scene.id}:${item.id} clearly longer full sentence: ${expression}`
          ).toBeGreaterThanOrEqual(4);
          expect(
            expression.includes("?") || completeSentenceStart.test(expression),
            `${scene.id}:${item.id} complete sentence: ${expression}`
          ).toBe(true);
        }
      }
    }
  });

  it("selects double-tap expressions from the full random pool", () => {
    const scene = scenes[0];
    const item = scene.items[0];
    const first = getRandomItemExpression(scene.id, item, () => 0);
    const last = getRandomItemExpression(scene.id, item, () => 0.999);
    expect(first).not.toEqual(last);
  });

  it("gives every generated word its own varied full-sentence pool", () => {
    for (const scene of scenes.slice(2)) {
      for (const item of scene.items) {
        const count = getItemExpressionCount(scene.id, item.id, "complex");
        const expressions = Array.from({ length: count }, (_, index) =>
          getRandomItemExpression(
            scene.id,
            item,
            () => (index + 0.01) / count,
            "complex"
          ).en
        );
        expect(count, `${scene.id}:${item.id} expression count`).toBeGreaterThanOrEqual(6);
        expect(new Set(expressions).size, `${scene.id}:${item.id} unique expressions`).toBe(count);
      }
    }
  });

  it("uses articles and plural agreement in generated full sentences", () => {
    const clothes = scenes.find((scene) => scene.id === "getting-dressed");
    const shirt = clothes?.items.find((item) => item.id === "shirt");
    const pants = clothes?.items.find((item) => item.id === "pants");
    expect(clothes).toBeDefined();
    expect(shirt).toBeDefined();
    expect(pants).toBeDefined();

    const allExpressions = (item: NonNullable<typeof shirt>) => {
      const count = getItemExpressionCount("getting-dressed", item.id, "complex");
      return Array.from({ length: count }, (_, index) =>
        getRandomItemExpression(
          "getting-dressed",
          item,
          () => (index + 0.01) / count,
          "complex"
        ).en
      );
    };

    expect(allExpressions(shirt!)).toContain("Can you find the shirt?");
    expect(allExpressions(shirt!)).toContain("What color is the shirt?");
    expect(allExpressions(pants!)).toContain("Can you find the pants?");
    expect(allExpressions(pants!)).toContain("What color are the pants?");
  });

  it("keeps picture-book dialogue short and repetitive for young children", () => {
    for (const book of pictureBooks) {
      for (const page of book.pages) {
        expect(page.refrain, `${book.id}:${page.id} repeating refrain`).toBeTruthy();
        const refrainWordCount =
          page.refrain?.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
        expect(
          refrainWordCount,
          `${book.id}:${page.id} short refrain: ${page.refrain}`
        ).toBeLessThanOrEqual(4);

        for (const dialogue of page.dialogue) {
          const wordCount =
            dialogue.textEn.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
          expect(
            wordCount,
            `${book.id}:${dialogue.id} short dialogue: ${dialogue.textEn}`
          ).toBeLessThanOrEqual(8);
        }
      }
    }
  });

  it("uses a repeating food frame without mechanical duplicate endings", () => {
    const mealBook = pictureBooks.find((book) => book.id === "mimi-good-meal");
    expect(mealBook?.pages.map((page) => page.dialogue[0]?.textEn)).toEqual([
      "Time to eat.",
      "Look! Rice, carrot, broccoli.",
      "I can try rice.",
      "I can try carrot.",
      "I can try broccoli.",
      "Yum, yum!",
      "My tummy is full.",
      "Let's clean up."
    ]);
    expect(mealBook?.pages[1]?.dialogue[0]?.speaker).toBe("dundun");
    expect(mealBook?.pages.at(-1)?.dialogue[0]?.speaker).toBe("tiaotiao");
  });

  it("builds the school-morning story around one greeting frame", () => {
    const morningBook = pictureBooks.find(
      (book) => book.id === "bengbeng-says-good-morning"
    );

    expect(morningBook?.pages.map((page) => page.dialogue[0]?.textEn)).toEqual([
      "Good morning, Bengbeng.",
      "Good morning, Mommy.",
      "Good morning, Daddy.",
      "Good morning, little tree.",
      "Good morning, little flower.",
      "Good morning, little bird.",
      "Good morning, Teacher.",
      "Good morning, friends."
    ]);
    expect(morningBook?.pages[0]?.dialogue[0]?.speaker).toBe("tiaotiao");
    expect(
      morningBook?.pages.slice(1).every((page) =>
        page.dialogue.every((dialogue) => dialogue.speaker === "bengbeng")
      )
    ).toBe(true);
    expect(
      morningBook?.pages
        .slice(3, 6)
        .flatMap((page) => page.layeredScene?.props ?? [])
        .map((prop) => prop.label)
    ).toEqual(["tree", "flower", "bird"]);
  });
});
