import type { InteractiveItem } from "../../types/content";

export const difficulties = [
  { cards: 8, label: "Easy", seconds: 60 },
  { cards: 16, label: "Medium", seconds: 120 },
  { cards: 24, label: "Hard", seconds: 180 }
] as const;
export interface MemoryCard { id: string; word: InteractiveItem }
export interface GameState {
  cards: MemoryCard[];
  flipped: string[];
  matched: string[];
  moves: number;
  deadline: number | null;
  remaining: number;
  status: "playing" | "won" | "lost";
}
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createGame(items: InteractiveItem[], count: number, seconds: number | null, now: number): GameState {
  if (items.length < count / 2) throw new Error("Not enough words in this theme");
  const cards = shuffle(shuffle(items).slice(0, count / 2).flatMap(word => [
    { id: `${word.id}:a`, word }, { id: `${word.id}:b`, word }
  ]));
  return { cards, flipped: [], matched: [], moves: 0, deadline: seconds === null ? null : now + seconds * 1000,
    remaining: seconds ?? 0, status: "playing" };
}
export type GameAction = { type: "flip"; id: string; now: number } | { type: "tick"; now: number } | { type: "resolve"; now: number };
export function gameReducer(state: GameState, action: GameAction): GameState {
  if (state.status !== "playing") return state;
  if (state.deadline !== null && action.now >= state.deadline) return { ...state, remaining: 0, status: "lost" };
  if (action.type === "tick") return state.deadline === null ? state : {
    ...state, remaining: Math.ceil((state.deadline - action.now) / 1000)
  };
  if (action.type === "resolve") return { ...state, flipped: [] };
  if (state.flipped.length === 2 || state.flipped.includes(action.id) || state.matched.includes(action.id)) return state;
  const card = state.cards.find(card => card.id === action.id);
  if (!card) return state;
  const flipped = [...state.flipped, card.id];
  if (flipped.length === 1) return { ...state, flipped };
  const first = state.cards.find(card => card.id === flipped[0])!;
  const matched = first.word.id === card.word.id ? [...state.matched, ...flipped] : state.matched;
  return { ...state, flipped, matched, moves: state.moves + 1, status: matched.length === state.cards.length ? "won" : "playing" };
}
