import { describe, expect, it } from "vitest";
import {
  choosePrompt,
  createFindPrompt,
  createFindRetryFeedback,
  shouldLowerDifficulty,
  shouldShowHint
} from "../../src/lib/prompt-engine";

const prompts = [
  { id: "find-apple", targetItemId: "apple", fallbackText: "Find the apple.", difficulty: 1 as const },
  { id: "find-milk", targetItemId: "milk", fallbackText: "Find the milk.", difficulty: 2 as const }
];

describe("prompt engine", () => {
  it("prefers items touched in this session", () => {
    expect(choosePrompt(prompts, ["milk"], undefined, () => 0)?.id).toBe("find-milk");
  });

  it("avoids the last prompt when possible", () => {
    expect(choosePrompt(prompts, [], "find-apple", () => 0)?.id).toBe("find-milk");
  });

  it("shows hints gently and lowers difficulty after repeated trouble", () => {
    expect(shouldShowHint(1)).toBe(false);
    expect(shouldShowHint(2)).toBe(true);
    expect(shouldLowerDifficulty(1)).toBe(false);
    expect(shouldLowerDifficulty(2)).toBe(true);
  });

  it("varies Find It instructions while keeping both languages aligned", () => {
    expect(createFindPrompt("Apple", "苹果", () => 0)).toEqual({
      en: "Find the apple.",
      zh: "找到苹果。"
    });
    expect(createFindPrompt("Apple", "苹果", () => 0.9)).toEqual({
      en: "Which one is the apple?",
      zh: "哪一个是苹果？"
    });
  });

  it("names a wrong item, keeps the bridge, then repeats the question after two misses", () => {
    const question = { en: "Find the water.", zh: "找到水。" };
    expect(createFindRetryFeedback("Apple", question, 1, false)).toEqual({
      display: { en: "Let's look again.", zh: "我们再找找看。" },
      segments: [
        { text: "Apple", language: "en" },
        { text: "Let's look again.", language: "en" }
      ]
    });
    expect(createFindRetryFeedback("Banana", question, 2, true)).toEqual({
      display: question,
      segments: [
        { text: "Banana", language: "en" },
        { text: "Let's touch it together.", language: "en" },
        { text: "Find the water.", language: "en" },
        { text: "我们一起点一点。", language: "zh" },
        { text: "找到水。", language: "zh" }
      ]
    });
  });
});
