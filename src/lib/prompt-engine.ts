import type { PromptDefinition } from "../types/content";

export function choosePrompt(
  prompts: PromptDefinition[],
  touchedItemIds: string[],
  lastPromptId?: string,
  random = Math.random
) {
  const familiar = prompts.filter((prompt) => touchedItemIds.includes(prompt.targetItemId));
  const unfamiliar = prompts.filter((prompt) => !touchedItemIds.includes(prompt.targetItemId));
  const mixedPool = familiar.length > 0 ? [...familiar, ...sampleSome(unfamiliar, 2, random)] : prompts;
  const pool = mixedPool.length > 0 ? mixedPool : prompts;
  const available = pool.filter((prompt) => prompt.id !== lastPromptId);
  const rotatingPool = available.length > 0 ? available : pool;
  return rotatingPool[Math.floor(random() * rotatingPool.length)];
}

export function shouldShowHint(attemptCount: number) {
  return attemptCount >= 2;
}

export function shouldLowerDifficulty(attemptCount: number) {
  return attemptCount >= 2;
}

export function createFindPrompt(label: string, labelZh: string, random = Math.random) {
  const item = label.toLowerCase();
  return random() < 0.5
    ? { en: `Find the ${item}.`, zh: `找到${labelZh}。` }
    : { en: `Which one is the ${item}?`, zh: `哪一个是${labelZh}？` };
}

export function createFindRetryFeedback(
  clickedWord: string,
  question: { en: string; zh: string },
  attemptCount: number,
  bilingual: boolean
) {
  const retry = shouldLowerDifficulty(attemptCount)
    ? { en: "Let's touch it together.", zh: "我们一起点一点。" }
    : { en: "Let's look again.", zh: "我们再找找看。" };
  const repeatQuestion = attemptCount >= 2;
  return {
    display: repeatQuestion ? question : retry,
    segments: [
      { text: clickedWord, language: "en" as const },
      { text: retry.en, language: "en" as const },
      ...(repeatQuestion ? [{ text: question.en, language: "en" as const }] : []),
      ...(bilingual
        ? [
            { text: retry.zh, language: "zh" as const },
            ...(repeatQuestion ? [{ text: question.zh, language: "zh" as const }] : [])
          ]
        : [])
    ]
  };
}

function sampleSome<T>(items: T[], count: number, random: () => number) {
  const copy = [...items];
  const result: T[] = [];
  while (copy.length > 0 && result.length < count) {
    const index = Math.floor(random() * copy.length);
    result.push(copy.splice(index, 1)[0]);
  }
  return result;
}
