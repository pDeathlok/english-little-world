import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent
} from "react";
import { getScene, scenes } from "../../content/scenes";
import {
  getItemWord,
  getRandomItemExpression,
  type BilingualExpression
} from "../../content/item-speech";
import {
  choosePrompt,
  createFindPrompt,
  createFindRetryFeedback,
  shouldShowHint
} from "../../lib/prompt-engine";
import type { AudioEngine } from "../../lib/audio-engine";
import type { AppState } from "../../types/progress";
import type { InteractiveItem, SceneId } from "../../types/content";
import { getItemImageSrc } from "../../lib/item-assets";

interface ScenePlayerProps {
  sceneId: SceneId;
  appState: AppState;
  audioEngine: AudioEngine;
  onStateChange: (state: AppState | ((current: AppState) => AppState)) => void;
  onFindItActivity?: (activity: "prompt" | "find") => void;
  onHome: () => void;
  onParentCenter: () => void;
}

const DOUBLE_TAP_DELAY_MS = 320;
const SYNTHETIC_CLICK_SUPPRESSION_MS = 500;
const LOCK_HOLD_MS = 900;
const ITEM_SCATTER_POSITIONS = [
  { x: 12, y: 27 },
  { x: 35, y: 29 },
  { x: 61, y: 27 },
  { x: 86, y: 29 },
  { x: 17, y: 54 },
  { x: 41, y: 56 },
  { x: 66, y: 54 },
  { x: 89, y: 56 },
  { x: 12, y: 81 },
  { x: 36, y: 83 },
  { x: 62, y: 81 },
  { x: 85, y: 83 }
] as const;

export function ScenePlayer({
  sceneId,
  appState,
  audioEngine,
  onStateChange,
  onFindItActivity,
  onHome,
  onParentCenter
}: ScenePlayerProps) {
  const scene = getScene(sceneId);
  const topicNumber = scenes.findIndex((candidate) => candidate.id === scene.id) + 1;
  const [isLocked, setIsLocked] = useState(false);
  const [isHoldingLock, setIsHoldingLock] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeItemId, setActiveItemId] = useState<string>();
  const [sessionTouchedItemIds, setSessionTouchedItemIds] = useState<string[]>([]);
  const [lastPromptId, setLastPromptId] = useState<string>();
  const [currentPromptId, setCurrentPromptId] = useState<string>();
  const [currentFindQuestion, setCurrentFindQuestion] = useState<BilingualExpression>();
  const [attemptCount, setAttemptCount] = useState(0);
  const [message, setMessage] = useState<BilingualExpression>({
    en: "Tap an item.",
    zh: "点一点物品。"
  });
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastTouchTapRef = useRef<{ itemId: string; at: number } | undefined>(undefined);
  const suppressClickUntilRef = useRef(0);

  useEffect(() => {
    audioEngine.stop();
    setIsLocked(false);
    setIsMenuOpen(false);
    setActiveItemId(undefined);
    setSessionTouchedItemIds([]);
    setLastPromptId(undefined);
    setCurrentPromptId(undefined);
    setCurrentFindQuestion(undefined);
    setAttemptCount(0);
    setMessage({ en: scene.subtitle, zh: scene.subtitleZh });
  }, [audioEngine, scene.id, scene.subtitle, scene.subtitleZh]);

  useEffect(
    () => () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      audioEngine.stop();
    },
    [audioEngine]
  );

  const prompt = currentPromptId
    ? scene.prompts.find((candidate) => candidate.id === currentPromptId)
    : undefined;
  const hintTarget = prompt && shouldShowHint(attemptCount) ? prompt.targetItemId : undefined;

  const speakExpression = (expression: BilingualExpression) => {
    setMessage(expression);
    if (appState.settings.languageMode === "bilingual") {
      audioEngine.speakSequence(
        [
          { text: expression.en, locale: appState.settings.voiceLocale },
          { text: expression.zh, locale: "zh-CN" }
        ],
        appState.settings.volume,
        appState.settings.speechRate,
        appState.settings.speechPitch
      );
      return;
    }
    audioEngine.speak(
      expression.en,
      appState.settings.voiceLocale,
      appState.settings.volume,
      appState.settings.speechRate,
      appState.settings.speechPitch
    );
  };

  const animateItem = (itemId: string) => {
    setActiveItemId(undefined);
    requestAnimationFrame(() => setActiveItemId(itemId));
  };

  const recordTouch = (item: InteractiveItem) => {
    const key = `${scene.id}:${item.id}`;
    setSessionTouchedItemIds((itemIds) =>
      itemIds.includes(item.id) ? itemIds : [...itemIds, item.id]
    );
    onStateChange((current) => {
      const nextWords = current.todayWords.includes(item.label)
        ? current.todayWords
        : [...current.todayWords, item.label];
      return {
        ...current,
        tapCounts: {
          ...current.tapCounts,
          [key]: (current.tapCounts[key] ?? 0) + 1
        },
        todayWords: nextWords
      };
    });
  };

  const respondToFind = (item: InteractiveItem) => {
    if (!prompt) return;
    if (item.id === prompt.targetItemId) {
      const word = getItemWord(scene.id, item);
      onFindItActivity?.("find");
      speakExpression({ en: `You found it! ${item.label}!`, zh: `找到了！${word.zh}！` });
      setAttemptCount(0);
      setLastPromptId(prompt.id);
      setCurrentPromptId(undefined);
      setCurrentFindQuestion(undefined);
      return;
    }
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    const clickedWord = getItemWord(scene.id, item);
    const feedback = createFindRetryFeedback(
      clickedWord.en,
      currentFindQuestion ?? { en: prompt.fallbackText, zh: "" },
      nextAttempt,
      appState.settings.languageMode === "bilingual"
    );
    setMessage(feedback.display);
    audioEngine.speakSequence(
      feedback.segments.map((segment) => ({
        text: segment.text,
        locale: segment.language === "zh" ? "zh-CN" : appState.settings.voiceLocale
      })),
      appState.settings.volume,
      appState.settings.speechRate,
      appState.settings.speechPitch
    );
  };

  const playItem = (item: InteractiveItem, interaction: "word" | "phrase") => {
    animateItem(item.id);
    recordTouch(item);
    if (prompt) {
      respondToFind(item);
      return;
    }
    speakExpression(
      interaction === "word"
        ? getItemWord(scene.id, item)
        : getRandomItemExpression(
            scene.id,
            item,
            Math.random,
            appState.settings.englishComplexity
          )
    );
  };

  const handleSingleClick = (item: InteractiveItem) => {
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => playItem(item, "word"), DOUBLE_TAP_DELAY_MS);
  };

  const handleDoubleClick = (item: InteractiveItem) => {
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    playItem(item, "phrase");
  };

  const handleItemClick = (event: MouseEvent<HTMLButtonElement>, item: InteractiveItem) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    handleSingleClick(item);
  };

  const handleItemPointerUp = (event: PointerEvent<HTMLButtonElement>, item: InteractiveItem) => {
    if (event.pointerType === "mouse") return;

    const now = Date.now();
    suppressClickUntilRef.current = now + SYNTHETIC_CLICK_SUPPRESSION_MS;
    const lastTap = lastTouchTapRef.current;

    if (lastTap?.itemId === item.id && now - lastTap.at <= DOUBLE_TAP_DELAY_MS) {
      lastTouchTapRef.current = undefined;
      handleDoubleClick(item);
      return;
    }

    lastTouchTapRef.current = { itemId: item.id, at: now };
    handleSingleClick(item);
  };

  const startFindIt = () => {
    const nextPrompt = choosePrompt(
      scene.prompts,
      sessionTouchedItemIds,
      currentPromptId ?? lastPromptId
    );
    if (!nextPrompt) return;
    const target = scene.items.find((item) => item.id === nextPrompt.targetItemId);
    if (!target) return;
    const targetWord = getItemWord(scene.id, target);
    setCurrentPromptId(nextPrompt.id);
    setLastPromptId(nextPrompt.id);
    setAttemptCount(0);
    const question = createFindPrompt(target.label, targetWord.zh);
    setCurrentFindQuestion(question);
    onFindItActivity?.("prompt");
    speakExpression(question);
    setIsMenuOpen(false);
  };

  const stopFindIt = () => {
    audioEngine.stop();
    setCurrentPromptId(undefined);
    setCurrentFindQuestion(undefined);
    setAttemptCount(0);
    setMessage({ en: scene.subtitle, zh: scene.subtitleZh });
  };

  const leaveScene = (callback: () => void) => {
    audioEngine.stop();
    callback();
  };

  const toggleLock = () => {
    setIsLocked((locked) => {
      const nextLocked = !locked;
      if (nextLocked) setIsMenuOpen(false);
      return nextLocked;
    });
    setIsHoldingLock(false);
  };

  const scheduleLockToggle = () => {
    if (lockTimerRef.current) return;
    setIsHoldingLock(true);
    lockTimerRef.current = setTimeout(() => {
      toggleLock();
      lockTimerRef.current = undefined;
    }, LOCK_HOLD_MS);
  };

  const beginLockHold = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    scheduleLockToggle();
  };

  const beginKeyboardLockHold = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.altKey && event.key.toLowerCase() === "m") {
      event.preventDefault();
      toggleLock();
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    scheduleLockToggle();
  };

  const cancelLockHold = () => {
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    lockTimerRef.current = undefined;
    setIsHoldingLock(false);
  };

  const updateSettings = (settings: AppState["settings"]) => {
    onStateChange((current) => ({ ...current, settings }));
  };

  return (
    <section className={`scene-screen immersive ${isLocked ? "child-locked" : "parent-unlocked"}`} aria-label={scene.title}>
      <header className="immersive-header">
        <div>
          <span className="topic-kicker">Topic {String(topicNumber).padStart(2, "0")}</span>
          <h1>{scene.title}</h1>
        </div>
        {!isLocked ? (
          <nav className="scene-header-actions" aria-label="Topic navigation">
            <button
              className="home-trigger"
              onClick={() => leaveScene(onHome)}
              aria-label="Back to all topics"
            >
              <span aria-hidden="true">←</span>
              <span className="home-trigger-label">Topics</span>
            </button>
            <button
              className="menu-trigger"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Close topic menu" : "Open topic menu"}
            >
              <span aria-hidden="true">{isMenuOpen ? "×" : "≡"}</span>
            </button>
          </nav>
        ) : (
          <span className="child-mode-label">Child mode</span>
        )}
      </header>

      <div className={`scene-canvas ${scene.background}`}>
        <div className="scene-room" aria-hidden="true" />
        <div className="speech-bubble" role="status" aria-live="polite">
          <strong>{message.en}</strong>
          {appState.settings.languageMode === "bilingual" ? <span>{message.zh}</span> : null}
        </div>

        {scene.items.map((item, index) => {
          const position = ITEM_SCATTER_POSITIONS[index] ?? ITEM_SCATTER_POSITIONS[0];
          const itemImage = getItemImageSrc(scene.id, item.id);
          const isHintTarget = hintTarget === item.id;
          return (
          <button
            key={item.id}
            className={[
              "hotspot",
              `item-${item.id}`,
              item.animation,
              activeItemId === item.id ? "active" : "",
              isHintTarget ? "hint" : ""
            ].join(" ")}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              "--item-color": item.color
            } as CSSProperties}
            onClick={(event) => handleItemClick(event, item)}
            onDoubleClick={() => handleDoubleClick(item)}
            onPointerUp={(event) => handleItemPointerUp(event, item)}
            onDragStart={(event) => event.preventDefault()}
            aria-label={[
              item.label,
              "Press to hear the word.",
              isHintTarget ? "This is the Find It answer." : ""
            ].filter(Boolean).join(" ")}
          >
            {isHintTarget ? <span className="hotspot-hint" aria-hidden="true">Here!</span> : null}
            <img src={itemImage} alt="" aria-hidden="true" draggable={false} />
            <small>{item.label}</small>
          </button>
          );
        })}

        <button
          className={`edge-lock ${isHoldingLock ? "holding" : ""}`}
          onPointerDown={beginLockHold}
          onPointerUp={cancelLockHold}
          onPointerCancel={cancelLockHold}
          onKeyDown={beginKeyboardLockHold}
          onKeyUp={cancelLockHold}
          onContextMenu={(event) => event.preventDefault()}
          aria-label={isLocked ? "Long press to unlock parent controls" : "Long press to lock parent controls"}
          aria-pressed={isLocked}
          aria-keyshortcuts="Alt+M"
        >
          <span aria-hidden="true">{isLocked ? "●" : "○"}</span>
          <small>{isLocked ? "Hold to unlock" : "Hold to lock"}</small>
        </button>
      </div>

      <div className="scene-play-footer">
        <div
          className="reading-bookmark"
          role="status"
          aria-label={`${sessionTouchedItemIds.length} of ${scene.items.length} words heard in this visit`}
        >
          <span aria-hidden="true">◖</span>
          <strong>{sessionTouchedItemIds.length}/{scene.items.length}</strong>
          <small>words heard</small>
        </div>
        {appState.settings.findItEnabled ? (
          <button className="find-it-button" onClick={startFindIt}>
            <span aria-hidden="true">⌖</span>
            Find It
          </button>
        ) : null}
        <p className="interaction-hint">
          Tap a picture to hear its word. Double-tap to hear a phrase.
        </p>
      </div>

      {isMenuOpen && !isLocked ? (
        <aside className="scene-menu" aria-label="Topic menu">
          <div className="scene-menu-heading">
            <div>
              <small>Parent controls</small>
              <strong>Menu</strong>
            </div>
          </div>

          <details>
            <summary>Language</summary>
            <div className="menu-choice">
              <button
                className={appState.settings.languageMode === "english" ? "selected" : ""}
                onClick={() => updateSettings({ ...appState.settings, languageMode: "english" })}
              >
                English only
              </button>
              <button
                className={appState.settings.languageMode === "bilingual" ? "selected" : ""}
                onClick={() => updateSettings({ ...appState.settings, languageMode: "bilingual" })}
              >
                English + 中文
              </button>
            </div>
          </details>

          <details>
            <summary>English level</summary>
            <div className="menu-choice">
              <button
                className={appState.settings.englishComplexity === "simple" ? "selected" : ""}
                aria-pressed={appState.settings.englishComplexity === "simple"}
                onClick={() =>
                  updateSettings({ ...appState.settings, englishComplexity: "simple" })
                }
              >
                Simple phrases
              </button>
              <button
                className={appState.settings.englishComplexity === "complex" ? "selected" : ""}
                aria-pressed={appState.settings.englishComplexity === "complex"}
                onClick={() =>
                  updateSettings({ ...appState.settings, englishComplexity: "complex" })
                }
              >
                Full sentences
              </button>
            </div>
            <p className="menu-note">Changes double-tap speech. Single taps still say the word.</p>
          </details>

          <details>
            <summary>Find It</summary>
            <label className="menu-switch">
              <span>Show Find It activity</span>
              <input
                type="checkbox"
                checked={appState.settings.findItEnabled}
                onChange={(event) => {
                  updateSettings({ ...appState.settings, findItEnabled: event.target.checked });
                  if (!event.target.checked) stopFindIt();
                }}
              />
            </label>
            <p className="menu-note">When enabled, a Find It button appears on the play page.</p>
          </details>

          <details>
            <summary>More</summary>
            <div className="menu-stack">
              <button onClick={() => leaveScene(onHome)}>All topics</button>
              <button onClick={() => leaveScene(onParentCenter)}>Parent center</button>
            </div>
          </details>
        </aside>
      ) : null}
    </section>
  );
}
