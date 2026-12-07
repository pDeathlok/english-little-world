import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent
} from "react";
import type {
  PictureBookDefinition,
  PictureBookDialogue,
  PictureBookPage,
  PictureBookSpriteIndex
} from "../../content/picture-books";
import type { AudioEngine } from "../../lib/audio-engine";
import type { ParentSettings } from "../../types/progress";

interface PictureBookReaderProps {
  book: PictureBookDefinition;
  audioEngine: AudioEngine;
  audioSettings: ParentSettings;
  onSettingsChange: (settings: ParentSettings) => void;
  onHome: () => void;
}

function getSpeechTailPoints(dialogue: PictureBookDialogue) {
  const { anchor, tail } = dialogue.placement;
  const distanceX = tail.x - anchor.x;
  const distanceY = tail.y - anchor.y;
  const length = Math.max(1, Math.hypot(distanceX, distanceY));
  const halfBase = 0.55;
  const perpendicularX = (-distanceY / length) * halfBase;
  const perpendicularY = (distanceX / length) * halfBase;
  return [
    `${anchor.x},${anchor.y}`,
    `${tail.x + perpendicularX},${tail.y + perpendicularY}`,
    `${tail.x - perpendicularX},${tail.y - perpendicularY}`
  ].join(" ");
}

function getSpeechDotPositions(dialogue: PictureBookDialogue) {
  const { anchor, tail } = dialogue.placement;
  return [0, 0.32, 0.64, 0.9].map((progress, index) => ({
    x: tail.x + (anchor.x - tail.x) * progress,
    y: tail.y + (anchor.y - tail.y) * progress,
    size: [2.3, 1.75, 1.25, 0.8][index]
  }));
}

function PageChevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={direction === "left" ? "chevron-left" : ""}
    >
      <path d="m8.5 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  );
}

function getSpritePosition(sprite: PictureBookSpriteIndex) {
  return `${sprite % 2 === 0 ? 0 : 100}% ${sprite < 2 ? 0 : 100}%`;
}

function getPageImageSources(page: PictureBookPage) {
  return [
    ...new Set([
      page.image,
      ...(page.layeredScene?.characters.map((character) => character.sprite) ?? []),
      ...(page.layeredScene?.props.map((prop) => prop.source) ?? [])
    ])
  ];
}

export function PictureBookReader({
  book,
  audioEngine,
  audioSettings,
  onSettingsChange,
  onHome
}: PictureBookReaderProps) {
  const [pageIndex, setPageIndex] = useState(-1);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [turnDirection, setTurnDirection] = useState<"forward" | "backward">(
    "forward"
  );
  const [activeDialogueId, setActiveDialogueId] = useState<string>();
  const [activePropId, setActivePropId] = useState<string>();
  const propTimer = useRef<number | undefined>(undefined);
  const swipeStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const isCover = pageIndex === -1;
  const page = isCover ? undefined : book.pages[pageIndex];
  const pageNumber = pageIndex + 1;

  const goToPage = useCallback(
    (nextPageIndex: number) => {
      const boundedIndex = Math.min(
        book.pages.length - 1,
        Math.max(-1, nextPageIndex)
      );
      if (boundedIndex === pageIndex) return;
      audioEngine.stop();
      setActiveDialogueId(undefined);
      setActivePropId(undefined);
      if (propTimer.current) window.clearTimeout(propTimer.current);
      setIsSettingsOpen(false);
      setTurnDirection(boundedIndex > pageIndex ? "forward" : "backward");
      setPageIndex(boundedIndex);
    },
    [audioEngine, book.pages.length, pageIndex]
  );
  const goBack = useCallback(() => {
    goToPage(pageIndex - 1);
  }, [goToPage, pageIndex]);
  const goForward = useCallback(() => {
    if (pageIndex === book.pages.length - 1) return;
    goToPage(pageIndex + 1);
  }, [book.pages.length, goToPage, pageIndex]);
  const playDialogue = (dialogue: PictureBookDialogue) => {
    setActiveDialogueId(dialogue.id);
    const clearPlayingState = () =>
      setActiveDialogueId((current) =>
        current === dialogue.id ? undefined : current
      );
    const result =
      audioSettings.languageMode === "bilingual"
        ? audioEngine.speakSequence(
            [
              {
                text: dialogue.textEn,
                locale: audioSettings.voiceLocale,
                prerecordedVariant: dialogue.speaker
              },
              {
                text: dialogue.textZh,
                locale: "zh-CN",
                prerecordedVariant: dialogue.speaker
              }
            ],
            audioSettings.volume,
            audioSettings.speechRate,
            audioSettings.speechPitch,
            clearPlayingState
          )
        : audioEngine.speak(
            dialogue.textEn,
            audioSettings.voiceLocale,
            audioSettings.volume,
            audioSettings.speechRate,
            audioSettings.speechPitch,
            clearPlayingState,
            dialogue.speaker
          );
    if (result === "blocked") clearPlayingState();
  };
  const playProp = (
    prop: NonNullable<PictureBookDefinition["pages"][number]["layeredScene"]>["props"][number]
  ) => {
    if (propTimer.current) window.clearTimeout(propTimer.current);
    setActivePropId(prop.id);
    audioEngine.playEffect(prop.sound, audioSettings.volume);
    if (prop.speech) {
      if (audioSettings.languageMode === "bilingual") {
        audioEngine.speakSequence(
          [
            { text: prop.speech.en, locale: audioSettings.voiceLocale },
            { text: prop.speech.zh, locale: "zh-CN" }
          ],
          audioSettings.volume,
          audioSettings.speechRate,
          audioSettings.speechPitch
        );
      } else {
        audioEngine.speak(
          prop.speech.en,
          audioSettings.voiceLocale,
          audioSettings.volume,
          audioSettings.speechRate,
          audioSettings.speechPitch
        );
      }
    }
    propTimer.current = window.setTimeout(() => {
      setActivePropId((current) => (current === prop.id ? undefined : current));
    }, 520);
  };
  const setLanguageMode = (languageMode: ParentSettings["languageMode"]) => {
    audioEngine.stop();
    setActiveDialogueId(undefined);
    onSettingsChange({ ...audioSettings, languageMode });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") goBack();
      if (event.key === "ArrowRight") goForward();
      if (event.key === "Escape") onHome();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goBack, goForward, onHome]);

  useEffect(
    () => () => {
      if (propTimer.current) window.clearTimeout(propTimer.current);
    },
    []
  );

  useEffect(() => {
    const nextPage = book.pages[pageIndex + 1];
    if (!nextPage) return;

    const preloadTimer = window.setTimeout(() => {
      for (const source of getPageImageSources(nextPage)) {
        const image = new Image();
        image.decoding = "async";
        image.src = source;
      }
    }, 250);

    return () => window.clearTimeout(preloadTimer);
  }, [book.pages, pageIndex]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    swipeStart.current = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now()
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;

    const distanceX = event.clientX - start.x;
    const distanceY = event.clientY - start.y;
    const duration = performance.now() - start.time;
    if (
      Math.abs(distanceX) < 52 ||
      Math.abs(distanceX) < Math.abs(distanceY) * 1.2 ||
      duration > 900
    ) {
      return;
    }

    if (distanceX < 0) goForward();
    else goBack();
  };

  return (
    <section
      className="picture-book-reader"
      aria-label={`${book.title}, picture book reader`}
      style={{ "--book-color": book.themeColor } as CSSProperties}
    >
      <header className="picture-reader-header">
        <button type="button" className="picture-home-button" onClick={onHome}>
          <span aria-hidden="true">←</span>
          Library
        </button>
        <div>
          <strong>{book.title}</strong>
          <span>{book.titleZh}</span>
        </div>
        <span className="picture-reader-actions">
          <span className="picture-page-count" aria-live="polite">
            {isCover ? "Cover" : `${pageNumber} / ${book.pages.length}`}
          </span>
          <button
            type="button"
            className="picture-language-trigger"
            onClick={() => setIsSettingsOpen((open) => !open)}
            aria-expanded={isSettingsOpen}
            aria-controls="picture-language-menu"
            aria-label={
              isSettingsOpen
                ? "Close picture book language settings"
                : "Open picture book language settings"
            }
          >
            <span aria-hidden="true">中 / EN</span>
          </button>
        </span>
      </header>

      {isSettingsOpen ? (
        <aside
          id="picture-language-menu"
          className="scene-menu picture-language-menu"
          aria-label="Picture book language settings"
        >
          <div className="scene-menu-heading">
            <div>
              <small>Parent controls</small>
              <strong>Language · 语言</strong>
            </div>
            <button
              type="button"
              className="picture-menu-close"
              onClick={() => setIsSettingsOpen(false)}
              aria-label="Close picture book language settings"
            >
              ×
            </button>
          </div>
          <div className="menu-choice" aria-label="Choose dialogue language">
            <button
              type="button"
              className={
                audioSettings.languageMode === "english" ? "selected" : ""
              }
              aria-pressed={audioSettings.languageMode === "english"}
              onClick={() => setLanguageMode("english")}
            >
              English only
            </button>
            <button
              type="button"
              className={
                audioSettings.languageMode === "bilingual" ? "selected" : ""
              }
              aria-pressed={audioSettings.languageMode === "bilingual"}
              onClick={() => setLanguageMode("bilingual")}
            >
              English + 中文
            </button>
          </div>
          <p className="picture-language-note">
            Speech bubbles and audio change together.
            <span lang="zh-CN">气泡文字和录音会一起切换。</span>
          </p>
        </aside>
      ) : null}

      <div className="picture-page-stage">
        <div
          key={pageIndex}
          className={`picture-page page-turn-${turnDirection} ${
            isCover ? "cover-page" : `story-page text-${page?.textSide}`
          }`}
          data-page-id={page?.id}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <img
            src={isCover ? book.cover : page?.image}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
          {page?.layeredScene ? (
            <div className="picture-scene-layers" aria-label="Interactive picture">
              {page.layeredScene.characters.map((character) => {
                const isSpeaking =
                  page.dialogue.find((dialogue) => dialogue.id === activeDialogueId)
                    ?.speaker === character.speaker;
                const pose =
                  isSpeaking && character.activePose !== undefined
                    ? character.activePose
                    : character.pose;
                return (
                  <span
                    key={character.id}
                    className={[
                      "picture-character-layer",
                      `speaker-${character.speaker}`,
                      `sprite-${character.spriteLayout ?? "grid-2x2"}`,
                      character.baseline === undefined
                        ? ""
                        : "baseline-positioned",
                      isSpeaking ? "speaking" : ""
                    ].join(" ")}
                    aria-hidden="true"
                    style={
                      {
                        "--layer-x": `${character.x}%`,
                        "--layer-y": `${character.y ?? 0}%`,
                        "--layer-baseline": `${character.baseline ?? 0}%`,
                        "--layer-width": `${character.width}%`,
                        "--layer-aspect": character.aspectRatio ?? 1,
                        "--layer-image": `url("${character.sprite}")`,
                        "--sprite-position": getSpritePosition(pose),
                        "--clip-bottom": `${character.clipBottom ?? 0}%`
                      } as CSSProperties
                    }
                  />
                );
              })}
              {page.layeredScene.foreground ? (
                <span
                  className={[
                    "picture-scene-foreground",
                    `foreground-${page.layeredScene.foreground}`
                  ].join(" ")}
                  aria-hidden="true"
                  style={
                    {
                      "--foreground-image": `url("${page.image}")`
                    } as CSSProperties
                  }
                />
              ) : null}
              {page.layeredScene.props.map((prop) => (
                <button
                  type="button"
                  key={prop.id}
                  className={[
                    "picture-prop-layer",
                    `motion-${prop.motion}`,
                    activePropId === prop.id ? "active" : "",
                    prop.sprite === undefined ? "single-image" : "sprite-image"
                  ].join(" ")}
                  onClick={() => playProp(prop)}
                  aria-label={`Play with ${prop.label}`}
                  aria-pressed={activePropId === prop.id}
                  style={
                    {
                      "--layer-x": `${prop.x}%`,
                      "--layer-y": `${prop.y}%`,
                      "--layer-width": `${prop.width}%`,
                      "--layer-image": `url("${prop.source}")`,
                      "--sprite-position":
                        prop.sprite === undefined
                          ? "center"
                          : getSpritePosition(prop.sprite)
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ) : null}
          {isCover ? (
            <div className="picture-cover-copy">
              <span>My first picture book</span>
              <h1>{book.title}</h1>
              <p lang="zh-CN">{book.titleZh}</p>
              <button type="button" onClick={goForward}>
                Read together <i aria-hidden="true">→</i>
              </button>
            </div>
          ) : page ? (
            <article
              className="picture-story-copy"
              aria-label={`Dialogue on page ${pageNumber}`}
            >
              {!page.layeredScene?.hideNarration ? (
                <div className="picture-narration">
                  {page.refrain ? <span>{page.refrain}</span> : null}
                  <p>{page.textEn}</p>
                  <p lang="zh-CN">{page.textZh}</p>
                </div>
              ) : null}
              <div
                className="picture-dialogues"
                data-dialogue-count={page.dialogue.length}
                data-minimal={page.layeredScene?.minimalDialogue || undefined}
                data-dialogue-style={page.layeredScene?.dialogueStyle}
              >
                {page.layeredScene?.dialogueStyle === "speaker-tab-dots" ? (
                  <span className="picture-dialogue-dot-tails" aria-hidden="true">
                    {page.dialogue.flatMap((dialogue) =>
                      getSpeechDotPositions(dialogue).map((dot, index) => (
                        <i
                          key={`${dialogue.id}-dot-${index}`}
                          className={[
                            "picture-dialogue-dot",
                            `speaker-${dialogue.speaker}`,
                            activeDialogueId === dialogue.id ? "playing" : ""
                          ].join(" ")}
                          style={
                            {
                              "--dot-x": `${dot.x}%`,
                              "--dot-y": `${dot.y}%`,
                              "--dot-size": `${dot.size}%`
                            } as CSSProperties
                          }
                        />
                      ))
                    )}
                  </span>
                ) : (
                  <svg
                    className="picture-dialogue-tails"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {page.dialogue.map((dialogue) => (
                      <polygon
                        key={dialogue.id}
                        className={[
                          "picture-dialogue-tail",
                          `speaker-${dialogue.speaker}`,
                          activeDialogueId === dialogue.id ? "playing" : ""
                        ].join(" ")}
                        points={getSpeechTailPoints(dialogue)}
                      />
                    ))}
                  </svg>
                )}
                {page.dialogue.map((dialogue) => {
                  const isPlaying = activeDialogueId === dialogue.id;
                  return (
                    <button
                      type="button"
                      className={[
                        "picture-dialogue",
                        `speaker-${dialogue.speaker}`,
                        page.layeredScene?.minimalDialogue ? "minimal" : "",
                        isPlaying ? "playing" : ""
                      ].join(" ")}
                      key={dialogue.id}
                      style={
                        {
                          "--bubble-x": `${dialogue.placement.bubble.x}%`,
                          "--bubble-y": `${dialogue.placement.bubble.y}%`,
                          "--bubble-width": `${dialogue.placement.bubble.width}%`
                        } as CSSProperties
                      }
                      onClick={() => playDialogue(dialogue)}
                      aria-label={`Play ${dialogue.speakerEn}'s dialogue ${
                        audioSettings.languageMode === "bilingual"
                          ? "in English and Chinese"
                          : "in English"
                      }: ${dialogue.textEn}`}
                      aria-pressed={isPlaying}
                    >
                      <span className="dialogue-speaker">
                        <i aria-hidden="true">♪</i>
                        <strong>{dialogue.speakerEn}</strong>
                        <small lang="zh-CN">{dialogue.speakerZh}</small>
                      </span>
                      <span className="dialogue-copy">
                        <strong>{dialogue.textEn}</strong>
                        {audioSettings.languageMode === "bilingual" ? (
                          <small lang="zh-CN">{dialogue.textZh}</small>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>
          ) : null}
        </div>

        <nav className="picture-edge-controls" aria-label="Turn pages">
          <button
            type="button"
            className="picture-edge-button previous"
            onClick={goBack}
            disabled={isCover}
            aria-label="Previous page"
          >
            <PageChevron direction="left" />
          </button>
          <button
            type="button"
            className="picture-edge-button next"
            onClick={goForward}
            disabled={pageIndex === book.pages.length - 1}
            aria-label="Next page"
          >
            <PageChevron direction="right" />
          </button>
        </nav>
      </div>

      <footer className="picture-reader-controls">
        <div className="picture-page-dots" aria-label="Choose a page">
          <button
            type="button"
            className={isCover ? "active" : ""}
            onClick={() => goToPage(-1)}
            aria-label="Cover"
            aria-current={isCover ? "page" : undefined}
          />
          {book.pages.map((entry, index) => (
            <button
              type="button"
              key={entry.id}
              className={pageIndex === index ? "active" : ""}
              onClick={() => goToPage(index)}
              aria-label={`Page ${index + 1}`}
              aria-current={pageIndex === index ? "page" : undefined}
            />
          ))}
        </div>
      </footer>
    </section>
  );
}
