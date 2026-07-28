import { useEffect, useMemo, useRef, useState } from "react";
import type { SceneId } from "../../types/content";
import type { AppState, ParentSettings } from "../../types/progress";
import type { StorageOperationResult } from "../../lib/storage";

const SCENE_LABELS: Record<SceneId, string> = {
  "snack-time": "点心时间",
  "toy-room": "玩具房",
  "my-body": "我的身体",
  "getting-dressed": "穿衣服",
  "bath-time": "洗澡时间",
  "animal-friends": "动物朋友",
  "at-the-park": "公园里",
  "on-the-go": "出发啦",
  "my-home": "我的家",
  bedtime: "睡前时光"
};

export interface ParentCenterProps {
  appState: AppState;
  onSettingsChange: (settings: ParentSettings) => void;
  onClearData: () => StorageOperationResult;
  onBack: () => void;
}

function formatVisitTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (!Number.isFinite(date.getTime())) return "时间未知";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function ParentCenter({
  appState,
  onSettingsChange,
  onClearData,
  onBack
}: ParentCenterProps) {
  const [clearConfirmationVisible, setClearConfirmationVisible] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const clearConfirmationRef = useRef<HTMLDivElement>(null);
  const recentReads = useMemo(
    () => [...appState.recentReads].reverse().slice(0, 5),
    [appState.recentReads]
  );

  const updateSetting = <Key extends keyof ParentSettings>(
    key: Key,
    value: ParentSettings[Key]
  ) => {
    onSettingsChange({ ...appState.settings, [key]: value });
    setStatusMessage("阅读偏好已应用。");
  };

  const toggleScene = (sceneId: SceneId) => {
    const isEnabled = appState.settings.enabledScenes.includes(sceneId);
    if (isEnabled && appState.settings.enabledScenes.length === 1) {
      setStatusMessage("请至少保留一本可翻阅的小书。");
      return;
    }
    const enabledScenes = isEnabled
      ? appState.settings.enabledScenes.filter((candidate) => candidate !== sceneId)
      : [...appState.settings.enabledScenes, sceneId];
    updateSetting("enabledScenes", enabledScenes);
  };

  const confirmClearData = () => {
    const result = onClearData();
    setClearConfirmationVisible(false);
    setStatusMessage(result.ok ? "本地阅读数据已清除。" : result.error.message);
  };

  useEffect(() => {
    if (!clearConfirmationVisible) return;
    clearConfirmationRef.current?.focus();
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setClearConfirmationVisible(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [clearConfirmationVisible]);

  return (
    <section className="parent-screen" aria-labelledby="parent-center-title" lang="zh-CN">
      <header className="parent-header">
        <div>
          <span className="home-eyebrow" lang="en">For grown-ups</span>
          <h1 id="parent-center-title">家长中心</h1>
          <p>看看最近翻过什么，也可以调整这本英语小世界的阅读偏好。</p>
        </div>
        <button className="icon-button" type="button" aria-label="返回书架" onClick={onBack}>
          ←
        </button>
      </header>

      <div className="parent-summary-grid" aria-label="轻量阅读摘要">
        <article className="parent-summary-card">
          <span>累计翻阅</span>
          <strong>{appState.booksOpened}</strong>
          <small>打开过的小书次数</small>
        </article>
        <article className="parent-summary-card">
          <span>今天接触过</span>
          <strong>{appState.todayWords.length}</strong>
          <small>个英语词</small>
        </article>
        <article className="parent-summary-card">
          <span>最近一本</span>
          <strong>
            {recentReads[0] ? SCENE_LABELS[recentReads[0].sceneId] : "还没有"}
          </strong>
          <small>{recentReads[0] ? formatVisitTime(recentReads[0].closedAt) : "一起随手翻翻吧"}</small>
        </article>
      </div>

      <section className="parent-panel" aria-labelledby="recent-reading-title">
        <div className="parent-section-heading">
          <div>
            <span className="home-eyebrow" lang="en">Recent reading</span>
            <h2 id="recent-reading-title">最近翻阅</h2>
          </div>
          <p>这里只是帮助家长回想孩子最近感兴趣的内容，不做分数或排名。</p>
        </div>

        {recentReads.length === 0 ? (
          <div className="parent-empty-state">
            <span aria-hidden="true">📖</span>
            <p>还没有翻阅记录。打开任意一本场景小书后，这里会出现轻量摘要。</p>
          </div>
        ) : (
          <ol className="recent-reading-list">
            {recentReads.map((visit) => (
              <li key={visit.id} className="recent-reading-item">
                <div>
                  <strong>{SCENE_LABELS[visit.sceneId]}</strong>
                  <time dateTime={visit.closedAt}>{formatVisitTime(visit.closedAt)}</time>
                </div>
                <p>
                  {visit.words.length > 0
                    ? `接触过：${visit.words.slice(0, 8).join("、")}`
                    : "自由翻阅，没有留下词语记录"}
                </p>
                {visit.findItPrompts > 0 ? (
                  <small>
                    “找一找”互动 {visit.findItPrompts} 次，发现 {visit.findItFinds} 次
                  </small>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="parent-panel" aria-labelledby="reading-preferences-title">
        <div className="parent-section-heading">
          <div>
            <span className="home-eyebrow" lang="en">Reading preferences</span>
            <h2 id="reading-preferences-title">阅读偏好</h2>
          </div>
          <p>英文固定使用已完整支持离线点读的美式发音；其余选项调整后立即生效。</p>
        </div>

        <div className="parent-settings-grid">
          <label className="parent-setting-field">
            页面语言
            <select
              value={appState.settings.languageMode}
              onChange={(event) =>
                updateSetting(
                  "languageMode",
                  event.target.value as ParentSettings["languageMode"]
                )
              }
            >
              <option value="english">英语为主</option>
              <option value="bilingual">中英提示</option>
            </select>
          </label>

          <label className="parent-setting-field">
            英语表达
            <select
              value={appState.settings.englishComplexity}
              onChange={(event) =>
                updateSetting(
                  "englishComplexity",
                  event.target.value as ParentSettings["englishComplexity"]
                )
              }
            >
              <option value="simple">短词和短句</option>
              <option value="complex">完整表达</option>
            </select>
          </label>

          <label className="parent-setting-toggle">
            <input
              type="checkbox"
              checked={appState.settings.findItEnabled}
              onChange={(event) => updateSetting("findItEnabled", event.target.checked)}
            />
            <span>
              提供“找一找”互动
              <small>在自由翻阅之外，偶尔给一个寻找提示。</small>
            </span>
          </label>

        </div>

        <fieldset className="voice-settings">
          <legend>朗读声音</legend>
          <label>
            音量
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={appState.settings.volume}
              onChange={(event) => updateSetting("volume", Number(event.target.value))}
            />
            <output>{Math.round(appState.settings.volume * 100)}%</output>
          </label>
          <label>
            语速
            <input
              type="range"
              min={0.55}
              max={1.15}
              step={0.05}
              value={appState.settings.speechRate}
              onChange={(event) => updateSetting("speechRate", Number(event.target.value))}
            />
            <output>{appState.settings.speechRate.toFixed(2)}×</output>
          </label>
          <label>
            音高
            <input
              type="range"
              min={0.6}
              max={1.4}
              step={0.05}
              value={appState.settings.speechPitch}
              onChange={(event) => updateSetting("speechPitch", Number(event.target.value))}
            />
            <output>{appState.settings.speechPitch.toFixed(2)}×</output>
          </label>
        </fieldset>

        <fieldset className="scene-settings">
          <legend>书架上的场景小书</legend>
          <p>至少保留一本；关闭后只是暂时从书架隐藏，记录不会丢失。</p>
          <div className="scene-setting-grid">
            {(Object.keys(SCENE_LABELS) as SceneId[]).map((sceneId) => (
              <label key={sceneId}>
                <input
                  type="checkbox"
                  checked={appState.settings.enabledScenes.includes(sceneId)}
                  onChange={() => toggleScene(sceneId)}
                />
                {SCENE_LABELS[sceneId]}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="parent-panel privacy-panel" aria-labelledby="privacy-title">
        <div>
          <span className="home-eyebrow" lang="en">On this device</span>
          <h2 id="privacy-title">本地数据与隐私</h2>
          <p>
            昵称、阅读偏好、点按次数和最近翻阅摘要只保存在当前设备的浏览器或 App
            本地空间。应用不会上传孩子的语音、照片或个人信息。
          </p>
        </div>

        {!clearConfirmationVisible ? (
          <button
            className="secondary-action danger-action"
            type="button"
            onClick={() => {
              setClearConfirmationVisible(true);
              setStatusMessage("");
            }}
          >
            清除本机阅读数据
          </button>
        ) : (
          <div
            ref={clearConfirmationRef}
            className="clear-data-confirmation"
            role="alertdialog"
            aria-labelledby="clear-data-title"
            tabIndex={-1}
          >
            <strong id="clear-data-title">确定要清除吗？</strong>
            <p>昵称、偏好和翻阅摘要都会从本机移除，之后无法在应用内恢复。</p>
            <div>
              <button
                className="secondary-action"
                type="button"
                onClick={() => setClearConfirmationVisible(false)}
              >
                取消
              </button>
              <button
                className="secondary-action danger-action"
                type="button"
                onClick={confirmClearData}
              >
                确认清除
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="parent-status" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </section>
  );
}
