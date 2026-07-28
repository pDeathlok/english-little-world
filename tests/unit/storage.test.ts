import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LEGACY_STORAGE_KEYS,
  MAX_RECENT_READS,
  STORAGE_KEY,
  clearState,
  createDefaultState,
  loadState,
  normalizeState,
  recordBookVisit,
  saveState
} from "../../src/lib/storage";

describe("versioned local state", () => {
  let values: Map<string, string>;

  beforeEach(() => {
    values = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      }
    });
  });

  it("uses child-friendly simple phrases for a new profile", () => {
    const state = loadState(new Date(2026, 6, 24, 9));

    expect(state.stateVersion).toBe(3);
    expect(state.onboardingCompleted).toBe(false);
    expect(state.settings.englishComplexity).toBe("simple");
    expect(state.todayDate).toBe("2026-07-24");
  });

  it("migrates v1/v2 fields into the book-oriented v3 model", () => {
    const now = new Date(2026, 6, 24, 9);
    values.set(
      LEGACY_STORAGE_KEYS[1],
      JSON.stringify({
        stateVersion: 1,
        profile: { nickname: "Mimi", createdAt: "2025-01-01T00:00:00.000Z" },
        settings: {
          ...createDefaultState(now).settings,
          englishComplexity: "complex"
        },
        todayWords: ["apple"],
        tapCounts: { apple: 2 },
        sessionsCompleted: 7,
        recentSessions: [
          {
            id: "old-session",
            sceneId: "snack-time",
            startedAt: "2026-07-24T01:00:00.000Z",
            endedAt: "2026-07-24T01:04:00.000Z",
            words: ["apple", "cup"],
            findItAttempts: 2,
            findItCompleted: true
          }
        ]
      })
    );

    const migrated = loadState(now);

    expect(migrated.stateVersion).toBe(3);
    expect(migrated.onboardingCompleted).toBe(true);
    expect(migrated.settings.englishComplexity).toBe("simple");
    expect(migrated.booksOpened).toBe(7);
    expect(migrated.recentReads[0]).toMatchObject({
      id: "old-session",
      sceneId: "snack-time",
      words: ["apple", "cup"],
      findItPrompts: 2,
      findItFinds: 1
    });
    expect(JSON.parse(values.get(STORAGE_KEY)!)).toMatchObject({
      stateVersion: 3,
      booksOpened: 7
    });
  });

  it("preserves a v2 explicit choice of full expressions", () => {
    const now = new Date();
    values.set(
      LEGACY_STORAGE_KEYS[0],
      JSON.stringify({
        ...createDefaultState(now),
        stateVersion: 2,
        settings: {
          ...createDefaultState(now).settings,
          englishComplexity: "complex"
        }
      })
    );

    expect(loadState(now).settings.englishComplexity).toBe("complex");
  });

  it("migrates a stored en-GB preference to the supported en-US offline voice", () => {
    const now = new Date(2026, 6, 24, 9);
    values.set(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultState(now),
        settings: {
          ...createDefaultState(now).settings,
          voiceLocale: "en-GB"
        }
      })
    );

    const restored = loadState(now);

    expect(restored.settings.voiceLocale).toBe("en-US");
    expect(JSON.parse(values.get(STORAGE_KEY)!).settings.voiceLocale).toBe("en-US");
  });

  it("sanitizes corrupt fields and always retains at least one valid book", () => {
    const now = new Date(2026, 6, 24, 9);
    const state = normalizeState(
      {
        stateVersion: 3,
        onboardingCompleted: "yes",
        profile: { nickname: "friend", createdAt: "not-a-date" },
        settings: {
          voiceLocale: "bad-locale",
          languageMode: "bad-mode",
          englishComplexity: "complex",
          findItEnabled: "yes",
          volume: 99,
          speechRate: -3,
          speechPitch: 50,
          enabledScenes: ["not-a-scene"]
        },
        tapCounts: { apple: 3.8, bad: -1, wrong: "10" },
        todayDate: "2026-07-24",
        todayWords: [" apple ", "APPLE", "", 42, "cup"],
        recentReads: [
          { sceneId: "not-a-scene" },
          {
            id: "valid",
            sceneId: "toy-room",
            openedAt: "not-a-date",
            closedAt: "also-bad",
            words: ["ball", "BALL"],
            findItPrompts: 2,
            findItFinds: 20
          }
        ],
        booksOpened: -9
      },
      now,
      true
    );

    expect(state.onboardingCompleted).toBe(true);
    expect(state.profile.nickname).not.toBe("friend");
    expect(state.settings).toMatchObject({
      voiceLocale: "en-US",
      languageMode: "english",
      englishComplexity: "complex",
      findItEnabled: true,
      volume: 1,
      speechRate: 0.55,
      speechPitch: 1.4
    });
    expect(state.settings.enabledScenes.length).toBeGreaterThan(0);
    expect(state.tapCounts).toEqual({ apple: 3 });
    expect(state.todayWords).toEqual(["apple", "cup"]);
    expect(state.recentReads).toHaveLength(1);
    expect(state.recentReads[0].findItFinds).toBe(2);
    expect(state.booksOpened).toBe(1);
  });

  it("resets only the daily word list when the local calendar day changes", () => {
    const now = new Date(2026, 6, 24, 8);
    const state = normalizeState(
      {
        ...createDefaultState(now),
        todayDate: "2026-07-23",
        todayWords: ["apple", "cup"],
        tapCounts: { apple: 4 },
        booksOpened: 3
      },
      now,
      true
    );

    expect(state.todayDate).toBe("2026-07-24");
    expect(state.todayWords).toEqual([]);
    expect(state.tapCounts).toEqual({ apple: 4 });
    expect(state.booksOpened).toBe(3);
  });

  it("records book visits idempotently and caps retained history", () => {
    const now = new Date(2026, 6, 24, 10);
    let state = createDefaultState(now);
    for (let index = 0; index < MAX_RECENT_READS + 2; index += 1) {
      state = recordBookVisit(
        state,
        {
          id: `visit-${index}`,
          sceneId: "toy-room",
          openedAt: new Date(now.getTime() + index * 60_000).toISOString(),
          words: [`word-${index}`],
          findItPrompts: 1,
          findItFinds: 1
        },
        new Date(now.getTime() + index * 60_000)
      );
    }
    const duplicate = recordBookVisit(
      state,
      {
        id: `visit-${MAX_RECENT_READS + 1}`,
        sceneId: "toy-room",
        openedAt: now.toISOString()
      },
      now
    );

    expect(state.recentReads).toHaveLength(MAX_RECENT_READS);
    expect(state.booksOpened).toBe(MAX_RECENT_READS + 2);
    expect(duplicate).toEqual(state);
  });

  it("uses the current time when a book visit has no explicit closing time", () => {
    const openedAt = new Date(2026, 6, 24, 9, 0);
    const closedAt = new Date(2026, 6, 24, 9, 12);
    const state = recordBookVisit(
      createDefaultState(openedAt),
      {
        sceneId: "snack-time",
        openedAt: openedAt.toISOString(),
        words: ["Apple"]
      },
      closedAt
    );

    expect(state.recentReads[0].closedAt).toBe(closedAt.toISOString());
  });

  it("returns an error instead of throwing when storage quota is exhausted", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
      removeItem: () => undefined
    });

    const result = saveState(createDefaultState());

    expect(result).toMatchObject({
      ok: false,
      error: { code: "quota-exceeded" }
    });
  });

  it("falls back safely when localStorage reads fail", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => undefined,
      removeItem: () => undefined
    });

    expect(() => loadState(new Date(2026, 6, 24))).not.toThrow();
    expect(loadState(new Date(2026, 6, 24)).stateVersion).toBe(3);
  });

  it("recovers a valid legacy state when the current JSON is corrupt", () => {
    const now = new Date(2026, 6, 24, 9);
    values.set(STORAGE_KEY, "{broken");
    values.set(
      LEGACY_STORAGE_KEYS[0],
      JSON.stringify({
        ...createDefaultState(now),
        stateVersion: 2,
        profile: {
          ...createDefaultState(now).profile,
          nickname: "Mimi"
        },
        booksOpened: undefined,
        sessionsCompleted: 4
      })
    );

    const recovered = loadState(now);

    expect(recovered.profile.nickname).toBe("Mimi");
    expect(recovered.booksOpened).toBe(4);
    expect(JSON.parse(values.get(STORAGE_KEY)!)).toMatchObject({
      stateVersion: 3,
      booksOpened: 4
    });
  });

  it("clears current and legacy keys and reports success", () => {
    values.set(STORAGE_KEY, "{}");
    for (const key of LEGACY_STORAGE_KEYS) values.set(key, "{}");

    expect(clearState()).toEqual({ ok: true });
    expect(values.size).toBe(0);
  });
});
