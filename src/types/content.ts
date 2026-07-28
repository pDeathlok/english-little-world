export type SceneId =
  | "snack-time"
  | "toy-room"
  | "my-body"
  | "getting-dressed"
  | "bath-time"
  | "animal-friends"
  | "at-the-park"
  | "on-the-go"
  | "my-home"
  | "bedtime";
export type Mode = "explore" | "find" | "say" | "play";

export interface SceneDefinition {
  id: SceneId;
  title: string;
  subtitle: string;
  subtitleZh: string;
  themeColor: string;
  background: string;
  coverEmoji?: string;
  homeDescription?: string;
  items: InteractiveItem[];
  prompts: PromptDefinition[];
  phrases: PhraseDefinition[];
  playActivities: PlayActivityDefinition[];
}

export interface InteractiveItem {
  id: string;
  label: string;
  emoji: string;
  color: string;
  hotspot: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  fallbackText: {
    word: string;
    phrase: string;
    sentence: string;
    phrases?: string[];
    sentences?: string[];
  };
  animation: "bounce" | "wiggle" | "pulse";
}

export interface PromptDefinition {
  id: string;
  targetItemId: string;
  fallbackText: string;
  difficulty: 1 | 2 | 3;
}

export interface PhraseDefinition {
  id: string;
  text: string;
  parentHintZh: string;
}

export interface PlayActivityDefinition {
  id: string;
  title: string;
  promptEn: string;
  parentScriptZh: string;
  actionZh: string;
  relatedItemIds: string[];
}
