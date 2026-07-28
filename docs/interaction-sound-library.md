# 绘本互动音效资产与维护规范

## 目标

这套音效用于绘本中的可点击物品、人物小动作和轻量成功反馈。所有音频提前打包进 App，点击时不访问网络，也不实时调用生成模型。

运行时映射的事实来源是：

- `src/content/picture-book-sfx.ts`
- `public/audio/sfx/sources/`
- `public/audio/sfx/SOURCES.json`（来源、许可证、大小与 SHA-256 校验值）

每个互动提示至少配置 3 个变体。选择算法会避开刚刚播放过的变体；长录音通过不同的 `startSeconds`、`durationSeconds` 和轻微 `playbackRate` 差异产生真实变化。

## 当前提示映射

| Cue | 用途 | 动画 | 声音方向 |
|---|---|---|---|
| `rice` | 米饭、勺子 | 轻弹 | 陶瓷碗和勺子轻碰 |
| `carrot` | 胡萝卜 | 摇晃 | 短促、柔和的真实咔嚓声 |
| `broccoli` | 西兰花 | 轻弹 | 童话感小弹跳，不使用湿润咀嚼声 |
| `water` | 水 | 闪光 | 短水流 |
| `cup` | 水杯 | 摇晃 | 轻杯碰或水滴 |
| `plate` | 餐盘 | 摇晃 | 低音量餐具轻碰 |
| `sparkle` | 成功、闪光 | 闪光 | 柔和小铃声 |
| `character-hop` | 人物轻跳 | 轻弹 | 卡通小气泡声 |
| `character-nod` | 人物点头 | 点头 | 更轻、更短的气泡声 |

## 原始素材与授权记录

下载日期：2026-07-26。

| 本地文件 | 来源 | 作者 | 许可 | 用途 |
|---|---|---|---|---|
| `spoon-clinks-freesound-235573.mp3` | [Freesound 235573](https://freesound.org/people/simosco/sounds/235573/) | simosco | CC0 1.0 | 米饭、水杯、餐盘 |
| `carrot-crunch-freesound-379343.mp3` | [Freesound 379343](https://freesound.org/people/Leafs67/sounds/379343/) | Leafs67 | CC0 1.0 | 胡萝卜 |
| `water-pour-freesound-841426.mp3` | [Freesound 841426](https://freesound.org/people/astonedf/sounds/841426/) | astonedf | CC0 1.0 | 水流 |
| `cartoon-pop-freesound-245645.mp3` | [Freesound 245645](https://freesound.org/people/unfa/sounds/245645/) | unfa | CC0 1.0 | 西兰花、人物轻跳 |
| `water-drop-pop-freesound-221091.mp3` | [Freesound 221091](https://freesound.org/people/AlaskaRobotics/sounds/221091/) | AlaskaRobotics | CC0 1.0 | 水杯、人物点头 |
| `small-bell-freesound-414480.mp3` | [Freesound 414480](https://freesound.org/people/giddster/sounds/414480/) | giddster | CC0 1.0 | 闪光、成功反馈 |

项目另在 `assets/audio-source/kenney-ui/` 保存了 Kenney UI Audio 的部分 CC0 原始 OGG 和许可证，作为未来选音参考。它们暂不进入运行时映射，因为 iPad WebView 对 OGG 的兼容性不作为当前发布基线；如需启用，应先转为 AAC 或 MP3 并重新检查响度。

虽然 CC0 不强制署名，仍保留上述来源记录，便于审计、替换和感谢原作者。不得把网上搜索结果直接加入项目；必须打开原始页面确认该条音频的具体许可证。

## 播放规则

1. 同一 Cue 不连续播放同一变体。
2. 物品连续点击需要遵守 `cooldownMs`，避免声音叠成噪声。
3. 互动音效音量上限为 `0.4`；当前配置为 `0.12–0.34`。
4. 对话播放期间，物品音效应降至原音量的 50%，不得盖住英文或中文。
5. 切页、返回书架或进入后台时停止未完成的音效。
6. “咀嚼”只使用清脆食物声，不使用吞咽、吧唧嘴或湿润口腔声。
7. 遵守 `prefers-reduced-motion` 时减少动画，但仍可保留低音量反馈。

## 新增音效流程

1. 在 `picture-book-sfx.ts` 中新增 Cue，或为现有 Cue 增加变体。
2. 优先搜索 CC0；其次使用允许商业用途的 CC BY，并在本文件登记署名。
3. 避免 CC BY-NC、仅限个人使用、来源不明或抓取自短视频平台的音频。
4. 将文件放入 `public/audio/sfx/sources/`，文件名包含来源和素材 ID。
5. 配置 `startSeconds`、`durationSeconds`、`volume` 和 `playbackRate`。
6. 运行 `npm test`，确认文件存在、每组变体数量和音量约束。
7. 在真机上连续点击每个元素至少 10 次，检查无爆音、无明显重复、无对话遮盖。
8. 更新本文件的来源表和下载日期。
9. 更新 `public/audio/sfx/SOURCES.json`，并用 `shasum -a 256` 记录最终文件校验值。

## 推荐检索来源

- [Freesound](https://freesound.org/)：优先筛选 CC0；CC BY 必须署名。
- [Pixabay Sound Effects](https://pixabay.com/sound-effects/)：可免费使用和修改，但不得以独立素材形式重新分发。
- [Kenney Audio Assets](https://kenney.nl/assets/category:Audio)：CC0 游戏与 UI 音效。
- [ZapSplat](https://www.zapsplat.com/)：免费账户通常需要署名，应保存下载时对应的许可证版本。

## 生成式音效

当素材库没有合适的童话反馈声时，可以预生成，不建议在孩子点击时实时请求模型。

推荐提示词结构：

```text
One-shot sound effect, 0.3 to 0.8 seconds.
Soft playful preschool picture-book style.
Single clear action: [具体动作].
Warm, gentle, low intensity, no speech, no music, no reverb tail.
No sharp transient, no scary tone, no wet mouth sound.
Three noticeably different variations.
```

示例：

```text
Soft playful broccoli bounce, tiny leafy rustle followed by a rounded wooden pop,
0.45 seconds, preschool picture-book style, no speech, no music, no wet sound.
```

生成后仍需记录：模型与版本、服务方案、生成日期、提示词、商业授权依据、最终文件哈希。不能只写“AI 生成”。

## 发布前音频检查

- 文件可在 iPad WebView 离线播放。
- 单个点击反馈尽量小于 1.2 秒。
- 无削波、爆音、突然的高频尖响。
- 连点时最多保留一个物品反馈声。
- 关闭音效或设备静音策略符合家长设置。
- 所有来源和许可证记录完整。
- App 内不会暴露可直接批量下载的独立素材库入口。
