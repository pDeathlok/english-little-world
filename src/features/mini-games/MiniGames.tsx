import { useEffect, useReducer, useState } from "react";
import type { SceneDefinition } from "../../types/content";
import type { ParentSettings } from "../../types/progress";
import type { AudioEngine } from "../../lib/audio-engine";
import { getItemImageSrc } from "../../lib/item-assets";
import { createGame, difficulties, gameReducer, type GameState } from "./memory-game";
import "./mini-games.css";

interface Props {
  scenes: SceneDefinition[];
  audioEngine: AudioEngine;
  settings: ParentSettings;
  onHome: () => void;
}
export function MiniGames({ scenes, audioEngine, settings, onHome }: Props) {
  const [sceneId, setSceneId] = useState(scenes[0]?.id ?? "snack-time");
  const [difficulty, setDifficulty] = useState(0);
  const [timed, setTimed] = useState(false);
  const [round, setRound] = useState<{ initial: GameState; scene: SceneDefinition; key: number } | null>(null);
  const scene = scenes.find(scene => scene.id === sceneId);
  const level = difficulties[difficulty];
  useEffect(() => () => audioEngine.stop(), [audioEngine]);
  function start() {
    if (!scene || scene.items.length < level.cards / 2) return;
    audioEngine.unlock();
    audioEngine.stop();
    setRound({ initial: createGame(scene.items, level.cards, timed ? level.seconds : null, Date.now()), scene, key: Date.now() });
  }
  return <section className="mini-games" lang="en" aria-label="Mini Games">
    <header className="game-header">
      <button type="button" className="game-back" onClick={onHome}>← Mini Games</button>
      <span className="home-eyebrow">Little games, lovely words</span>
    </header>
    {round ? <MemoryRound key={round.key} initial={round.initial} scene={round.scene} audioEngine={audioEngine} settings={settings}
      onRestart={start} onSettings={() => { audioEngine.stop(); setRound(null); }} /> : <>
      <div className="game-intro"><span className="game-spark" aria-hidden="true">✦</span><p className="home-eyebrow">FLIP · LISTEN · MATCH</p>
        <h1>Word Match</h1><p>Flip a card and listen to the word.<br />Find two matching pictures to clear a pair!</p></div>
      <div className="game-settings">
        <label className="game-topic">Choose a theme<select value={sceneId} onChange={event => setSceneId(event.target.value as SceneDefinition["id"])}>
          {scenes.map(scene => <option key={scene.id} value={scene.id}>{scene.coverEmoji ?? "✦"} {scene.title}</option>)}
        </select></label>
        <fieldset><legend>Choose a level</legend><div className="game-levels">{difficulties.map((level, index) =>
          <button key={level.cards} type="button" aria-pressed={difficulty === index} onClick={() => setDifficulty(index)}>
            <strong>{level.label}</strong><b>{level.cards}<small> cards</small></b><span>{level.cards / 2} pairs</span>
          </button>)}</div></fieldset>
        <label className="game-timer-option"><span><strong>Play with a timer</strong><small>{timed ? `${level.seconds} seconds · Starts when you play` : "Take your time and find every pair."}</small></span>
          <input type="checkbox" checked={timed} onChange={event => setTimed(event.target.checked)} /></label>
        <button className="primary-action game-start" type="button" onClick={start} disabled={!scene || scene.items.length < level.cards / 2}>Let’s play →</button>
        {!scene ? <p role="status">No themes available. Enable a Word Book in Parents.</p> : scene.items.length < level.cards / 2 ? <p role="status">Not enough words in this theme. Try an easier level.</p> : null}
      </div>
    </>}
  </section>;
}
function MemoryRound({ initial, scene, audioEngine, settings, onRestart, onSettings }: {
  initial: GameState; scene: SceneDefinition; audioEngine: AudioEngine; settings: ParentSettings;
  onRestart: () => void; onSettings: () => void;
}) {
  const [state, dispatch] = useReducer(gameReducer, initial);
  useEffect(() => {
    if (state.status !== "playing" || state.deadline === null) return;
    const tick = () => dispatch({ type: "tick", now: Date.now() });
    const timer = window.setInterval(tick, 200);
    window.addEventListener("focus", tick);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", tick); };
  }, [state.status, state.deadline]);
  useEffect(() => {
    if (state.flipped.length !== 2 || state.status !== "playing") return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve", now: Date.now() }), 850);
    return () => window.clearTimeout(timer);
  }, [state.flipped, state.status]);
  useEffect(() => { if (state.status === "lost") audioEngine.stop(); }, [state.status, audioEngine]);
  return <>
    <div className="game-round-heading"><div><p className="home-eyebrow">{scene.title}</p><h1>Word Match</h1></div>
      <button type="button" className="game-back" onClick={onSettings}>Change game</button></div>
    <div className="game-stats"><span>Pairs <strong>{state.matched.length / 2} / {state.cards.length / 2}</strong></span>
      <span>Moves <strong>{state.moves}</strong></span>
      <span className={state.deadline !== null && state.remaining <= 10 ? "game-urgent" : ""}>{state.deadline === null ? "No timer ∞" : <>Time <strong>{Math.floor(state.remaining / 60)}:{String(state.remaining % 60).padStart(2, "0")}</strong></>}</span></div>
    <progress className="game-progress" aria-label="Matching progress" value={state.matched.length} max={state.cards.length} />
    <p className="game-hint" role="status">{state.status === "playing" ? "Flip two cards and find a matching pair." : state.status === "won" ? "You found them all! Great listening and remembering." : "Time’s up! Every pair you found is a little win."}</p>
    <div className={`memory-grid cards-${state.cards.length}`} aria-label="Matching cards">
      {state.cards.map((card, index) => {
        const matched = state.matched.includes(card.id);
        const faceUp = state.flipped.includes(card.id);
        return <button key={card.id} type="button" className={`memory-card${faceUp ? " is-open" : ""}${matched ? " is-matched" : ""}`}
          disabled={matched || faceUp || state.flipped.length === 2 || state.status !== "playing"}
          aria-label={matched ? `Card ${index + 1}, matched` : faceUp ? card.word.label : `Flip card ${index + 1}`}
          onClick={() => {
            const now = Date.now();
            if (state.deadline === null || now < state.deadline) audioEngine.speak(card.word.label, "en-US", settings.volume, settings.speechRate, settings.speechPitch);
            dispatch({ type: "flip", id: card.id, now });
          }}>
          <span className="memory-back" aria-hidden="true">✦<small>little world</small></span>
          <span className="memory-front" aria-hidden={!faceUp || matched}>
            <img src={getItemImageSrc(scene.id, card.word.id)} alt="" draggable={false} /><strong>{card.word.label}</strong>
          </span>
        </button>;
      })}
    </div>
    {state.status !== "playing" ? <div className="game-result" role="region" aria-label="Game result"><span aria-hidden="true">{state.status === "won" ? "✦" : "♡"}</span>
      <h2>{state.status === "won" ? "You found every pair!" : "Let’s try again!"}</h2>
      <p>{state.matched.length / 2} pairs found · {state.moves} moves</p>
      <button type="button" className="primary-action" onClick={onRestart}>Play again</button>
      <button type="button" className="game-back" onClick={onSettings}>Choose another theme</button></div> : null}
  </>;
}
