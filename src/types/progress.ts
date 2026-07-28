import type { SceneId } from "./content";

export interface ChildProfile {
  nickname: string;
  createdAt: string;
}

export interface ParentSettings {
  voiceLocale: "en-US";
  languageMode: "english" | "bilingual";
  englishComplexity: "simple" | "complex";
  findItEnabled: boolean;
  volume: number;
  speechRate: number;
  speechPitch: number;
  enabledScenes: SceneId[];
}

export interface BookVisit {
  id: string;
  sceneId: SceneId;
  openedAt: string;
  closedAt: string;
  words: string[];
  findItPrompts: number;
  findItFinds: number;
}

export interface AppState {
  stateVersion: 3;
  onboardingCompleted: boolean;
  profile: ChildProfile;
  settings: ParentSettings;
  tapCounts: Record<string, number>;
  todayDate: string;
  todayWords: string[];
  recentReads: BookVisit[];
  booksOpened: number;
}
