import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  choosePictureBookSfxVariant,
  getPictureBookSfxAssetPaths,
  pictureBookSfxLibrary
} from "../../src/content/picture-book-sfx";

describe("picture-book sound effects", () => {
  it("provides at least three non-empty variants for every cue", () => {
    for (const [cue, definition] of Object.entries(pictureBookSfxLibrary)) {
      expect(definition.variants.length, `${cue} variants`).toBeGreaterThanOrEqual(3);
      for (const variant of definition.variants) {
        expect(variant.durationSeconds, `${cue} duration`).toBeGreaterThan(0);
        expect(variant.volume, `${cue} volume`).toBeGreaterThan(0);
        expect(variant.volume, `${cue} child-safe volume`).toBeLessThanOrEqual(0.4);
      }
    }
  });

  it("references audio files that are bundled with the app", () => {
    for (const path of getPictureBookSfxAssetPaths()) {
      expect(existsSync(resolve("public", path.slice(1))), path).toBe(true);
    }
  });

  it("avoids selecting the same variant twice in succession", () => {
    expect(choosePictureBookSfxVariant("rice", 0, () => 0)).toBe(1);
    expect(choosePictureBookSfxVariant("rice", 1, () => 0.5)).toBe(2);
    expect(choosePictureBookSfxVariant("rice", 2, () => 0.99)).toBe(0);
  });
});
