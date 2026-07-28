import type { SceneId } from "../types/content";
import type { AppState, BookVisit, ParentSettings } from "../types/progress";

export const STORAGE_KEY = "english-little-world-state-v3";
export const LEGACY_STORAGE_KEYS = [
  "english-little-world-state-v2",
  "english-little-world-state-v1"
] as const;
export const DEFAULT_NICKNAME = "miemie（咩咩）";
export const MAX_RECENT_READS = 30;

const SCENE_IDS: readonly SceneId[] = [
  "snack-time",
  "toy-room",
  "my-body",
  "getting-dressed",
  "bath-time",
  "animal-friends",
  "at-the-park",
  "on-the-go",
  "my-home",
  "bedtime"
];
const SCENE_ID_SET = new Set<string>(SCENE_IDS);
const LANGUAGE_MODES = new Set(["english", "bilingual"]);
const ENGLISH_COMPLEXITIES = new Set(["simple", "complex"]);

type StorageErrorCode = "storage-unavailable" | "quota-exceeded" | "storage-failed";

export type StorageOperationResult =
  | { ok: true }
  | {
      ok: false;
      error: {
        code: StorageErrorCode;
        message: string;
      };
    };

export interface BookVisitInput {
  id?: string;
  sceneId: SceneId;
  openedAt: string;
  closedAt?: string;
  words?: string[];
  findItPrompts?: number;
  findItFinds?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function cleanString(value: unknown, fallback = "", maxLength = 80): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.trim().slice(0, maxLength);
  return cleaned || fallback;
}

function cleanStringList(value: unknown, maxItems: number, maxLength = 80): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const candidate of value) {
    const cleaned = cleanString(candidate, "", maxLength);
    const key = cleaned.toLocaleLowerCase();
    if (!cleaned || seen.has(key)) continue;
    result.push(cleaned);
    seen.add(key);
    if (result.length >= maxItems) break;
  }
  return result;
}

function cleanCount(value: unknown, max = 1_000_000): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

function cleanNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function cleanIsoDate(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : fallback;
}

function cleanSceneId(value: unknown): SceneId | null {
  return typeof value === "string" && SCENE_ID_SET.has(value) ? (value as SceneId) : null;
}

function cleanSettings(value: unknown, legacyVersion: number): ParentSettings {
  const source = isRecord(value) ? value : {};
  const enabledScenes = Array.isArray(source.enabledScenes)
    ? Array.from(
        new Set(
          source.enabledScenes
            .map(cleanSceneId)
            .filter((sceneId): sceneId is SceneId => sceneId !== null)
        )
      )
    : [];
  return {
    // en-US is the only locale with a complete, audited offline TTS corpus.
    // Older en-GB values are intentionally migrated to this supported baseline.
    voiceLocale: "en-US",
    languageMode: LANGUAGE_MODES.has(String(source.languageMode))
      ? (source.languageMode as ParentSettings["languageMode"])
      : "english",
    englishComplexity:
      legacyVersion >= 2 && ENGLISH_COMPLEXITIES.has(String(source.englishComplexity))
        ? (source.englishComplexity as ParentSettings["englishComplexity"])
        : "simple",
    findItEnabled:
      typeof source.findItEnabled === "boolean" ? source.findItEnabled : true,
    volume: cleanNumber(source.volume, 0.9, 0, 1),
    speechRate: cleanNumber(source.speechRate, 0.78, 0.55, 1.15),
    speechPitch: cleanNumber(source.speechPitch, 0.92, 0.6, 1.4),
    enabledScenes: enabledScenes.length > 0 ? enabledScenes : [...SCENE_IDS]
  };
}

function cleanTapCounts(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const result: Record<string, number> = {};
  for (const [rawKey, rawCount] of Object.entries(value).slice(0, 500)) {
    const key = cleanString(rawKey, "", 100);
    const count = cleanCount(rawCount);
    if (key && count > 0) result[key] = count;
  }
  return result;
}

function cleanBookVisit(value: unknown, index: number, nowIso: string): BookVisit | null {
  if (!isRecord(value)) return null;
  const sceneId = cleanSceneId(value.sceneId);
  if (!sceneId) return null;

  // v1/v2-compatible field aliases keep previously recorded sessions readable.
  const openedAt = cleanIsoDate(value.openedAt ?? value.startedAt, nowIso);
  const rawClosedAt = cleanIsoDate(value.closedAt ?? value.endedAt, openedAt);
  const closedAt =
    Date.parse(rawClosedAt) >= Date.parse(openedAt) ? rawClosedAt : openedAt;
  const findItPrompts = cleanCount(value.findItPrompts ?? value.findItAttempts, 1_000);
  const legacyCompleted = value.findItCompleted === true ? 1 : 0;
  const findItFinds = Math.min(
    findItPrompts,
    cleanCount(value.findItFinds ?? legacyCompleted, 1_000)
  );
  const fallbackId = `${sceneId}-${closedAt}-${index}`;

  return {
    id: cleanString(value.id, fallbackId, 160),
    sceneId,
    openedAt,
    closedAt,
    words: cleanStringList(value.words, 60),
    findItPrompts,
    findItFinds
  };
}

function cleanRecentReads(value: unknown, nowIso: string): BookVisit[] {
  if (!Array.isArray(value)) return [];
  const visits = value
    .map((candidate, index) => cleanBookVisit(candidate, index, nowIso))
    .filter((visit): visit is BookVisit => visit !== null);
  const deduplicated = new Map(visits.map((visit) => [visit.id, visit]));
  return Array.from(deduplicated.values()).slice(-MAX_RECENT_READS);
}

export function createDefaultState(now = new Date()): AppState {
  return {
    stateVersion: 3,
    onboardingCompleted: false,
    profile: {
      nickname: DEFAULT_NICKNAME,
      createdAt: now.toISOString()
    },
    settings: cleanSettings(undefined, 3),
    tapCounts: {},
    todayDate: localDateKey(now),
    todayWords: [],
    recentReads: [],
    booksOpened: 0
  };
}

export const defaultState: AppState = createDefaultState();

export function normalizeState(
  value: unknown,
  now = new Date(),
  persistedStateExists = false
): AppState {
  const fallback = createDefaultState(now);
  if (!isRecord(value)) return fallback;

  const rawVersion = cleanCount(value.stateVersion, 3);
  const version = rawVersion >= 1 && rawVersion <= 3 ? rawVersion : 1;
  const profile = isRecord(value.profile) ? value.profile : {};
  const todayDate =
    typeof value.todayDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.todayDate)
      ? value.todayDate
      : localDateKey(now);
  const isToday = todayDate === localDateKey(now);
  const recentReads = cleanRecentReads(value.recentReads ?? value.recentSessions, now.toISOString());
  const legacyOpenCount = cleanCount(value.booksOpened ?? value.sessionsCompleted);
  const inferredOnboarding =
    persistedStateExists ||
    legacyOpenCount > 0 ||
    recentReads.length > 0 ||
    Object.keys(cleanTapCounts(value.tapCounts)).length > 0;

  return {
    stateVersion: 3,
    onboardingCompleted:
      typeof value.onboardingCompleted === "boolean"
        ? value.onboardingCompleted
        : inferredOnboarding,
    profile: {
      nickname:
        cleanString(profile.nickname, DEFAULT_NICKNAME, 40) === "friend"
          ? DEFAULT_NICKNAME
          : cleanString(profile.nickname, DEFAULT_NICKNAME, 40),
      createdAt: cleanIsoDate(profile.createdAt, fallback.profile.createdAt)
    },
    settings: cleanSettings(value.settings, version),
    tapCounts: cleanTapCounts(value.tapCounts),
    todayDate: localDateKey(now),
    todayWords: isToday ? cleanStringList(value.todayWords, 100) : [],
    recentReads,
    // This is a lifetime counter; retained history is capped, so it may exceed recentReads.length.
    booksOpened: Math.max(legacyOpenCount, recentReads.length)
  };
}

export function rolloverDailyProgress(state: AppState, now = new Date()): AppState {
  const todayDate = localDateKey(now);
  if (state.todayDate === todayDate) return state;
  return {
    ...state,
    todayDate,
    todayWords: []
  };
}

export function recordBookVisit(
  state: AppState,
  input: BookVisitInput,
  now = new Date()
): AppState {
  const rolledState = rolloverDailyProgress(state, now);
  const closedAt = input.closedAt ?? now.toISOString();
  const visit = cleanBookVisit(
    {
      ...input,
      closedAt,
      id:
        input.id ??
        `${input.sceneId}-${cleanIsoDate(closedAt, now.toISOString())}-${rolledState.booksOpened + 1}`
    },
    rolledState.booksOpened,
    now.toISOString()
  );
  if (!visit || rolledState.recentReads.some((candidate) => candidate.id === visit.id)) {
    return rolledState;
  }

  return {
    ...rolledState,
    recentReads: [...rolledState.recentReads, visit].slice(-MAX_RECENT_READS),
    booksOpened: rolledState.booksOpened + 1
  };
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function storageFailure(error: unknown): StorageOperationResult {
  const isQuotaError =
    typeof DOMException !== "undefined" &&
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED");
  return {
    ok: false,
    error: {
      code: isQuotaError ? "quota-exceeded" : "storage-failed",
      message: isQuotaError
        ? "设备存储空间不足，设置暂时无法保存。"
        : "本地存储暂时不可用，请稍后再试。"
    }
  };
}

export function saveState(state: AppState): StorageOperationResult {
  const storage = getStorage();
  if (!storage) {
    return {
      ok: false,
      error: {
        code: "storage-unavailable",
        message: "当前环境不支持本地存储。"
      }
    };
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
    return { ok: true };
  } catch (error) {
    return storageFailure(error);
  }
}

export function loadState(now = new Date()): AppState {
  const storage = getStorage();
  if (!storage) return createDefaultState(now);

  for (const key of [STORAGE_KEY, ...LEGACY_STORAGE_KEYS]) {
    let raw: string | null;
    try {
      raw = storage.getItem(key);
    } catch {
      return createDefaultState(now);
    }
    if (!raw) continue;

    try {
      const parsed: unknown = JSON.parse(raw);
      const restored = normalizeState(parsed, now, true);
      const hasDeprecatedBritishLocale =
        isRecord(parsed) &&
        isRecord(parsed.settings) &&
        parsed.settings.voiceLocale === "en-GB";
      if (key !== STORAGE_KEY || hasDeprecatedBritishLocale) saveState(restored);
      return restored;
    } catch {
      // A corrupt newer entry must not hide a still-valid legacy state.
    }
  }

  return createDefaultState(now);
}

export function clearState(): StorageOperationResult {
  const storage = getStorage();
  if (!storage) {
    return {
      ok: false,
      error: {
        code: "storage-unavailable",
        message: "当前环境不支持本地存储。"
      }
    };
  }
  try {
    storage.removeItem(STORAGE_KEY);
    for (const key of LEGACY_STORAGE_KEYS) storage.removeItem(key);
    return { ok: true };
  } catch (error) {
    return storageFailure(error);
  }
}
