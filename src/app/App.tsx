import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChildHome, type LibrarySection } from "../features/child-home/ChildHome";
import { ParentCenter } from "../features/parent-center/ParentCenter";
import { ScenePlayer } from "../features/scene-player/ScenePlayer";
import { PictureBookReader } from "../features/picture-book/PictureBookReader";
import { MiniGames } from "../features/mini-games/MiniGames";
import { getScene, scenes } from "../content/scenes";
import { getPictureBook } from "../content/picture-books";
import { AudioEngine } from "../lib/audio-engine";
import {
  clearState,
  createDefaultState,
  DEFAULT_NICKNAME,
  loadState,
  recordBookVisit,
  rolloverDailyProgress,
  saveState
} from "../lib/storage";
import { registerPwa, type PwaRegistrationStatus } from "./pwa";
import type { SceneId } from "../types/content";
import type { AppState } from "../types/progress";

type View = "setup" | "home" | "scene" | "picture-book" | "parent" | "games";

interface ActiveBookVisit {
  sceneId: SceneId;
  openedAt: string;
  baselineTapCounts: Record<string, number>;
  findItPrompts: number;
  findItFinds: number;
}

export function App() {
  const initialStateRef = useRef<AppState | null>(null);
  if (!initialStateRef.current) initialStateRef.current = loadState();
  const initialState = initialStateRef.current;
  const latestRead = initialState.recentReads.at(-1);

  const [appState, setAppState] = useState<AppState>(initialState);
  const [view, setView] = useState<View>(
    initialState.onboardingCompleted ? "home" : "setup"
  );
  const [activeSceneId, setActiveSceneId] = useState<SceneId>(
    latestRead?.sceneId ?? "snack-time"
  );
  const [activePictureBookId, setActivePictureBookId] = useState("mimi-good-meal");
  const [homeSection, setHomeSection] = useState<LibrarySection>("word-books");
  const [audioReady, setAudioReady] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [pwaStatus, setPwaStatus] = useState<PwaRegistrationStatus>("disabled");
  const [storageMessage, setStorageMessage] = useState("");
  const audioEngine = useMemo(() => new AudioEngine(), []);
  const appStateRef = useRef(appState);
  const activeBookRef = useRef<ActiveBookVisit | undefined>(undefined);
  const hasMounted = useRef(false);

  useEffect(() => {
    void registerPwa({
      onStateChange: ({ status }) => setPwaStatus(status)
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [activeSceneId, view]);

  useEffect(() => {
    appStateRef.current = appState;
    if (hasMounted.current) {
      const result = saveState(appState);
      setStorageMessage(result.ok ? "" : result.error.message);
    }
    hasMounted.current = true;
  }, [appState]);

  useEffect(() => {
    const refreshConnection = () => setIsOnline(navigator.onLine);
    const refreshDate = () => {
      setAppState((current) => {
        const next = rolloverDailyProgress(current);
        appStateRef.current = next;
        return next;
      });
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refreshDate();
    };

    window.addEventListener("online", refreshConnection);
    window.addEventListener("offline", refreshConnection);
    window.addEventListener("focus", refreshDate);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("online", refreshConnection);
      window.removeEventListener("offline", refreshConnection);
      window.removeEventListener("focus", refreshDate);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const applyState = useCallback((next: AppState | ((current: AppState) => AppState)) => {
    setAppState((current) => {
      const currentForToday = rolloverDailyProgress(current);
      const resolved = rolloverDailyProgress(
        typeof next === "function" ? next(currentForToday) : next
      );
      appStateRef.current = resolved;
      return resolved;
    });
  }, []);

  const unlockAudio = () => {
    audioEngine.unlock();
    setAudioReady(true);
  };

  const closeActiveBook = useCallback(() => {
    const activeBook = activeBookRef.current;
    if (!activeBook) return appStateRef.current;

    const current = appStateRef.current;
    const scene = getScene(activeBook.sceneId);
    const words = scene.items
      .filter((item) => {
        const key = `${scene.id}:${item.id}`;
        return (current.tapCounts[key] ?? 0) > (activeBook.baselineTapCounts[key] ?? 0);
      })
      .map((item) => item.label);
    const next = recordBookVisit(current, {
      sceneId: activeBook.sceneId,
      openedAt: activeBook.openedAt,
      closedAt: new Date().toISOString(),
      words,
      findItPrompts: activeBook.findItPrompts,
      findItFinds: activeBook.findItFinds
    });

    activeBookRef.current = undefined;
    appStateRef.current = next;
    setAppState(next);
    return next;
  }, []);

  useEffect(() => {
    const handlePageHide = () => {
      const next = closeActiveBook();
      saveState(next);
      audioEngine.stop();
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [audioEngine, closeActiveBook]);

  const startScene = (sceneId: SceneId) => {
    closeActiveBook();
    unlockAudio();
    activeBookRef.current = {
      sceneId,
      openedAt: new Date().toISOString(),
      baselineTapCounts: { ...appStateRef.current.tapCounts },
      findItPrompts: 0,
      findItFinds: 0
    };
    setActiveSceneId(sceneId);
    setView("scene");
  };

  const completeOnboarding = () => {
    applyState((current) => ({
      ...current,
      onboardingCompleted: true,
      profile: {
        ...current.profile,
        nickname: current.profile.nickname.trim() || DEFAULT_NICKNAME
      }
    }));
    setView("home");
  };

  const clearLocalData = () => {
    const result = clearState();
    if (result.ok) {
      activeBookRef.current = undefined;
      audioEngine.stop();
      applyState(createDefaultState());
    }
    return result;
  };

  const leaveBookFor = (nextView: "home" | "parent") => {
    closeActiveBook();
    setView(nextView);
  };

  const visibleScenes = useMemo(
    () => scenes.filter((scene) => appState.settings.enabledScenes.includes(scene.id)),
    [appState.settings.enabledScenes]
  );

  return (
    <main className="app-shell">
      {!isOnline ? (
        <div className="app-notice" role="status">
          <span aria-hidden="true">↓</span>
          当前离线，已翻过并缓存的内容仍可使用。
        </div>
      ) : null}
      {pwaStatus === "update-available" ? (
        <div className="app-notice update-notice" role="status">
          <span>新版本已经准备好。</span>
          <button type="button" onClick={() => window.location.reload()}>
            重新打开
          </button>
        </div>
      ) : null}
      {storageMessage ? (
        <div className="app-notice storage-notice" role="alert">
          {storageMessage}
        </div>
      ) : null}

      {view === "setup" ? (
        <section className="setup-screen" aria-label="家长首次设置" lang="zh-CN">
          <div className="setup-panel">
            <div className="brand-mark" aria-hidden="true">EL</div>
            <h1>English Little World</h1>
            <p>给孩子一个可以自由点读、随手翻阅的英语小书架。</p>
            <label>
              孩子昵称
              <input
                value={appState.profile.nickname}
                placeholder={DEFAULT_NICKNAME}
                onChange={(event) =>
                  applyState((current) => ({
                    ...current,
                    profile: { ...current.profile, nickname: event.target.value }
                  }))
                }
                autoComplete="off"
                maxLength={40}
              />
            </label>
            <button className="primary-action" type="button" onClick={completeOnboarding}>
              打开小书架
            </button>
            <span className="privacy-note">本地保存。不上传孩子语音、照片或个人信息。</span>
          </div>
        </section>
      ) : null}

      {view === "home" ? (
        <ChildHome
          initialSection={homeSection}
          nickname={appState.profile.nickname}
          scenes={visibleScenes}
          audioReady={audioReady}
          onStartScene={(sceneId) => { setHomeSection("word-books"); startScene(sceneId); }}
          onStartPictureBook={(bookId) => {
            setHomeSection("picture-books");
            closeActiveBook();
            unlockAudio();
            setActivePictureBookId(bookId);
            setView("picture-book");
          }}
          onOpenParentCenter={() => setView("parent")}
          onOpenGames={() => {
            setHomeSection("games");
            unlockAudio();
            setView("games");
          }}
        />
      ) : null}

      {view === "scene" ? (
        <ScenePlayer
          sceneId={activeSceneId}
          appState={appState}
          audioEngine={audioEngine}
          onStateChange={applyState}
          onFindItActivity={(activity) => {
            const activeBook = activeBookRef.current;
            if (!activeBook || activeBook.sceneId !== activeSceneId) return;
            if (activity === "prompt") activeBook.findItPrompts += 1;
            if (activity === "find") activeBook.findItFinds += 1;
          }}
          onHome={() => leaveBookFor("home")}
          onParentCenter={() => leaveBookFor("parent")}
        />
      ) : null}

      {view === "picture-book" ? (
        <PictureBookReader
          book={getPictureBook(activePictureBookId)}
          audioEngine={audioEngine}
          audioSettings={appState.settings}
          onSettingsChange={(settings) =>
            applyState((current) => ({ ...current, settings }))
          }
          onHome={() => {
            audioEngine.stop();
            setView("home");
          }}
        />
      ) : null}

      {view === "games" ? (
        <MiniGames scenes={visibleScenes} audioEngine={audioEngine} settings={appState.settings}
          onHome={() => setView("home")} />
      ) : null}

      {view === "parent" ? (
        <ParentCenter
          appState={appState}
          onSettingsChange={(settings) =>
            applyState((current) => ({ ...current, settings }))
          }
          onClearData={clearLocalData}
          onBack={() =>
            setView(appStateRef.current.onboardingCompleted ? "home" : "setup")
          }
        />
      ) : null}
    </main>
  );
}
