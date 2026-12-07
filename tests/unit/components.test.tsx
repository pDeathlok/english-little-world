import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { scenes } from "../../src/content/scenes";
import { ChildHome } from "../../src/features/child-home/ChildHome";
import { ParentCenter } from "../../src/features/parent-center/ParentCenter";
import { ScenePlayer } from "../../src/features/scene-player/ScenePlayer";
import { PictureBookReader } from "../../src/features/picture-book/PictureBookReader";
import { AudioEngine } from "../../src/lib/audio-engine";
import { pictureBooks } from "../../src/content/picture-books";
import { createDefaultState } from "../../src/lib/storage";

describe("book-oriented component contracts", () => {
  it("renders the bookshelf with an accessible parent entry", () => {
    const markup = renderToStaticMarkup(
      <ChildHome
        nickname="Mimi"
        scenes={scenes.slice(0, 2)}
        audioReady={false}
        onStartScene={() => undefined}
        onStartPictureBook={() => undefined}
        onOpenGames={() => undefined}
        onOpenParentCenter={() => undefined}
      />
    );

    expect(markup).toContain("Word Books");
    expect(markup).toContain("Open parent center");
    expect(markup).toContain("2 little worlds");
  });

  it("keeps all twelve book words with simple play controls", () => {
    const markup = renderToStaticMarkup(
      <ScenePlayer
        sceneId="snack-time"
        appState={createDefaultState()}
        audioEngine={new AudioEngine()}
        onStateChange={() => undefined}
        onHome={() => undefined}
        onParentCenter={() => undefined}
      />
    );

    expect(markup).toContain("0/12");
    expect(markup).toContain("Find It");
    expect(markup).not.toContain("Say a phrase");
    expect(markup).not.toContain("End game");
    expect(markup.match(/class="hotspot /g)).toHaveLength(12);
  });

  it("shows book history and only settings that affect the current product", () => {
    const markup = renderToStaticMarkup(
      <ParentCenter
        appState={createDefaultState()}
        onSettingsChange={() => undefined}
        onClearData={() => ({ ok: true })}
        onBack={() => undefined}
      />
    );

    expect(markup).toContain("最近翻阅");
    expect(markup).toContain("书架上的场景小书");
    expect(markup).toContain("美式发音");
    expect(markup).not.toContain("en-GB");
    expect(markup).not.toContain("英式英语");
    expect(markup).not.toContain("轻提醒节奏");
    expect(markup).not.toContain("允许本地录音");
  });

  it("exposes bilingual playable dialogue in the picture book", () => {
    const markup = renderToStaticMarkup(
      <PictureBookReader
        book={pictureBooks[0]}
        audioEngine={new AudioEngine()}
        audioSettings={createDefaultState().settings}
        onSettingsChange={() => undefined}
        onHome={() => undefined}
      />
    );

    expect(markup).toContain("Bengbeng Tries a Bite");
    expect(markup).toContain("Choose a page");
    expect(markup).toContain("Page 8");
    expect(markup).toContain('aria-label="Turn pages"');
    expect(markup).toContain('aria-label="Next page"');
    expect(markup).not.toContain("Finish and return to library");
    expect(markup).toContain(
      'aria-label="Open picture book language settings"'
    );
    expect(markup).not.toContain(">Next<");
    const dialogues = pictureBooks[0].pages.flatMap((page) => page.dialogue);
    expect(dialogues).toHaveLength(8);
    expect(dialogues.every((line) => line.textEn && line.textZh)).toBe(true);
    expect(
      dialogues.every(
        (line) =>
          line.placement.anchor.x >= 0 &&
          line.placement.anchor.x <= 100 &&
          line.placement.anchor.y >= 0 &&
          line.placement.anchor.y <= 100 &&
          line.placement.bubble.width > 0
      )
    ).toBe(true);
    expect(new Set(dialogues.map((line) => line.speaker))).toEqual(
      new Set(["bengbeng", "tiaotiao", "dundun"])
    );
    expect(
      pictureBooks[0].pages.every(
        (page) =>
          page.layeredScene?.minimalDialogue &&
          page.layeredScene.hideNarration &&
          page.dialogue.length === 1
      )
    ).toBe(true);
    expect(
      pictureBooks[0].pages.some((page) => page.layeredScene?.props.length)
    ).toBe(true);
    expect(
      pictureBooks[0].pages
        .flatMap((page) => page.layeredScene?.characters ?? [])
        .every(
          (character) =>
            character.baseline !== undefined &&
            character.clipBottom === undefined
        )
    ).toBe(true);

    const moonBook = pictureBooks.find(
      (book) => book.id === "bengbeng-finds-the-moon"
    );
    expect(moonBook?.pages).toHaveLength(8);
    expect(
      moonBook?.pages.every(
        (page) =>
          page.layeredScene?.minimalDialogue &&
          page.layeredScene.hideNarration &&
          page.layeredScene.dialogueStyle === "speaker-tab-dots" &&
          page.dialogue.length === 1 &&
          page.dialogue[0].textEn === page.textEn
      )
    ).toBe(true);
    expect(
      moonBook?.pages.map((page) => page.dialogue[0].textEn)
    ).toEqual([
      "Where is the moon?",
      "Where is the moon?",
      "I find a lamp.",
      "It’s a lamp.",
      "I find a ball.",
      "It’s a ball.",
      "I find the moon.",
      "It’s the moon. Good night."
    ]);
    expect(
      moonBook?.pages
        .flatMap((page) => page.layeredScene?.characters ?? [])
        .every(
          (character) =>
            character.baseline !== undefined &&
            character.supportSurface !== undefined
        )
    ).toBe(true);
    expect(
      moonBook?.pages
        .flatMap((page) => page.layeredScene?.props ?? [])
        .every(
          (prop) =>
            prop.targetSurface !== undefined &&
            Boolean(prop.speech?.en) &&
            Boolean(prop.speech?.zh)
        )
    ).toBe(true);

    const morningBook = pictureBooks.find(
      (book) => book.id === "bengbeng-says-good-morning"
    );
    expect(morningBook?.pages).toHaveLength(8);
    expect(
      morningBook?.pages.every(
        (page) =>
          page.layeredScene?.minimalDialogue &&
          page.layeredScene.hideNarration &&
          page.layeredScene.dialogueStyle === "speaker-tab-dots" &&
          page.dialogue.length === 1 &&
          page.dialogue[0].textEn === page.textEn
      )
    ).toBe(true);
    expect(
      morningBook?.pages
        .slice(6)
        .flatMap((page) => page.layeredScene?.characters ?? [])
        .filter((character) => ["teacher", "friends"].includes(character.speaker))
        .every(
          (character) =>
            character.spriteLayout === "single" &&
            character.aspectRatio !== undefined &&
            character.supportSurface === "floor"
        )
    ).toBe(true);
  });
});
