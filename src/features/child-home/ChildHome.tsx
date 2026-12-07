import { useState, type CSSProperties } from "react";
import type { SceneDefinition, SceneId } from "../../types/content";
import { DEFAULT_NICKNAME } from "../../lib/storage";
import { getItemImageSrc } from "../../lib/item-assets";
import { pictureBooks } from "../../content/picture-books";

interface ChildHomeProps {
  nickname: string;
  scenes: SceneDefinition[];
  audioReady: boolean;
  onStartScene: (sceneId: SceneId) => void;
  onStartPictureBook: (bookId: string) => void;
  onOpenParentCenter: () => void;
  onOpenGames: () => void;
  initialSection?: LibrarySection;
}

export type LibrarySection = "word-books" | "picture-books" | "games";

const descriptionFallbacks: Partial<Record<SceneId, string>> = {
  "snack-time": "Food & little requests",
  "toy-room": "Toys & playful actions"
};

export function ChildHome({
  nickname,
  scenes,
  audioReady,
  onStartScene,
  onStartPictureBook,
  onOpenGames,
  initialSection = "word-books",
  onOpenParentCenter
}: ChildHomeProps) {
  const [section, setSection] = useState<LibrarySection>(initialSection);

  return (
    <section className="home-screen library-home" aria-label="Miemie's little library" lang="en">
      <header className="library-header">
        <div>
          <span className="home-eyebrow">Miemie's English Little World</span>
          <h1>Hi, {nickname || DEFAULT_NICKNAME}</h1>
          <p>Read, play, and explore at your own pace.</p>
        </div>
        <div className="library-header-actions">
          <span className="sound-ready" aria-label={audioReady ? "Sound ready" : "Tap a book to enable sound"}>
            <span aria-hidden="true">{audioReady ? "♪" : "○"}</span>
            {audioReady ? "Sound ready" : "Tap to begin"}
          </span>
          <button
            type="button"
            className="parent-entry"
            onClick={onOpenParentCenter}
            aria-label="Open parent center"
          >
            <span aria-hidden="true">○</span>
            Parents
          </button>
        </div>
      </header>

      <nav className="library-tabs" aria-label="Library sections">
        <button
          className={section === "word-books" ? "active" : ""}
          onClick={() => setSection("word-books")}
          aria-pressed={section === "word-books"}
        >
          <span aria-hidden="true">Aa</span>
          <strong>Word Books</strong>
          <small>{scenes.length} little worlds</small>
        </button>
        <button
          className={section === "picture-books" ? "active" : ""}
          onClick={() => setSection("picture-books")}
          aria-pressed={section === "picture-books"}
        >
          <span aria-hidden="true">▤</span>
          <strong>Picture Books</strong>
          <small>{pictureBooks.length} gentle stories</small>
        </button>
        <button
          className={section === "games" ? "active" : ""}
          onClick={() => setSection("games")}
          aria-pressed={section === "games"}
          lang="en"
        >
          <span aria-hidden="true">✦</span>
          <strong>Mini Games</strong>
          <small>Play & discover</small>
        </button>
      </nav>

      {section === "word-books" ? (
        <div className="word-book-grid" aria-label="Word book topics">
          {scenes.map((scene, index) => (
            <button
              className="word-book-card"
              key={scene.id}
              onClick={() => onStartScene(scene.id)}
              aria-label={`Open ${scene.title}, ${scene.items.length} words`}
              style={{ "--topic-color": scene.themeColor } as CSSProperties}
            >
              <span className="book-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="book-cover" aria-hidden="true">
                <img
                  src={getItemImageSrc(scene.id, scene.items[0].id)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </span>
              <span className="book-copy">
                <strong>{scene.title}</strong>
                <small>{scene.homeDescription ?? descriptionFallbacks[scene.id] ?? scene.subtitle}</small>
              </span>
              <span className="book-meta">{scene.items.length} words <i aria-hidden="true">→</i></span>
            </button>
          ))}
        </div>
      ) : null}

      {section === "picture-books" ? (
        <div className="picture-book-grid" aria-label="Picture books">
          {pictureBooks.map((book, index) => (
            <button
              type="button"
              className="picture-book-card"
              key={book.id}
              onClick={() => onStartPictureBook(book.id)}
              style={{ "--book-color": book.themeColor } as CSSProperties}
              aria-label={`Open ${book.title}, ${book.pages.length} pages`}
            >
              <span className="picture-cover-art">
                <img src={book.cover} alt="" loading="lazy" decoding="async" draggable={false} />
                <i>{String(index + 1).padStart(2, "0")}</i>
              </span>
              <span className="picture-card-copy">
                <small>{book.ageRange} · {book.pages.length} pages</small>
                <strong>{book.title}</strong>
                <b lang="zh-CN">{book.titleZh}</b>
                <span>{book.description}</span>
                <em>
                  Read together <i aria-hidden="true">→</i>
                </em>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {section === "games" ? (
        <div className="mini-game-library" aria-label="Mini games" lang="en">
          <button type="button" className="mini-game-tile" onClick={onOpenGames}>
            <span className="mini-game-cover" aria-hidden="true">
              <img src={getItemImageSrc("animal-friends", "rabbit")} alt="" />
              <img src={getItemImageSrc("animal-friends", "rabbit")} alt="" />
            </span>
            <span className="mini-game-copy"><small>FLIP · LISTEN · MATCH</small>
              <strong>Word Match</strong>
              <span>Flip, listen, and find a matching pair.</span>
              <em>3 levels · Optional timer <b aria-hidden="true">→</b></em>
            </span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
