import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { scenes } from "../../src/content/scenes";
import { createGame, difficulties, gameReducer } from "../../src/features/mini-games/memory-game";

describe("word memory game", () => {
  it("reuses a prerecorded English word for every theme item", () => {
    const manifest = JSON.parse(readFileSync("public/audio/tts/manifest.json", "utf8"));
    for (const scene of scenes) for (const item of scene.items) {
      expect(manifest[`en-US|${item.label}`]).toMatch(/^\/audio\/tts\/en\/.+\.mp3$/);
    }
  });
  it("builds every theme and difficulty using exactly two copies of each selected word", () => {
    for (const scene of scenes) for (const level of difficulties) {
      const state = createGame(scene.items, level.cards, level.seconds, 1000);
      expect(state.cards).toHaveLength(level.cards);
      expect(new Set(state.cards.map(card => card.id)).size).toBe(level.cards);
      const counts = new Map<string, number>();
      state.cards.forEach(card => counts.set(card.word.id, (counts.get(card.word.id) ?? 0) + 1));
      expect([...counts.values()]).toEqual(Array(level.cards / 2).fill(2));
      expect(state.deadline).toBe(1000 + level.seconds * 1000);
    }
  });
  it("rejects duplicate taps and third cards while a mismatch is displayed", () => {
    let state = createGame(scenes[0].items, 8, null, 0);
    const first = state.cards[0];
    state = gameReducer(state, { type: "flip", id: first.id, now: 0 });
    expect(gameReducer(state, { type: "flip", id: first.id, now: 0 })).toBe(state);
    const different = state.cards.find(card => card.word.id !== first.word.id)!;
    state = gameReducer(state, { type: "flip", id: different.id, now: 0 });
    expect(state.matched).toHaveLength(0);
    expect(state.moves).toBe(1);
    expect(gameReducer(state, { type: "flip", id: state.cards[2].id, now: 0 })).toBe(state);
    expect(gameReducer(state, { type: "resolve", now: 0 }).flipped).toEqual([]);
  });
  it("completes after every pair is matched and cannot change after winning", () => {
    let state = createGame(scenes[0].items, 8, null, 0);
    for (const word of new Set(state.cards.map(card => card.word.id))) {
      for (const card of state.cards.filter(card => card.word.id === word)) state = gameReducer(state, { type: "flip", id: card.id, now: 0 });
      state = gameReducer(state, { type: "resolve", now: 0 });
    }
    expect(state.status).toBe("won");
    expect(state.matched).toHaveLength(8);
    expect(state.moves).toBe(4);
    expect(gameReducer(state, { type: "tick", now: 999999 })).toBe(state);
  });
  it("expires on a late click even when the timer was throttled in the background", () => {
    const state = createGame(scenes[0].items, 8, 60, 0);
    const expired = gameReducer(state, { type: "flip", id: state.cards[0].id, now: 60000 });
    expect(expired.status).toBe("lost");
    expect(expired.flipped).toEqual([]);
    expect(expired.remaining).toBe(0);
    expect(gameReducer(state, { type: "tick", now: 59900 }).remaining).toBe(1);
    expect(gameReducer(createGame(scenes[0].items, 8, null, 0), { type: "tick", now: 999999 }).status).toBe("playing");
  });
});
