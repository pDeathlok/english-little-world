# TTS 生成与维护规范

**状态：** 已实施  
**最后更新：** 2026-07-25  
**适用范围：** `English Little World` 全部十个词书的中英文朗读

本文是项目 TTS 的声音基线和维护手册。新增或修改词汇、短句、音色、语速及播放逻辑时，应同步遵守并更新本文。

## 1. 当前声音基线

| 语言 | 音色 | Voice ID | 用法 |
|---|---|---|---|
| 美式英语 | Ava | `en-US-AvaMultilingualNeural` | 与 Emma 按文本哈希稳定分配 |
| 美式英语 | Emma | `en-US-EmmaMultilingualNeural` | 与 Ava 按文本哈希稳定分配 |
| 普通话 | 云夏 | `zh-CN-YunxiaNeural` | 单词书中文 |
| 绘本蹦蹦 | Ana / 晓晓 | `en-US-AnaNeural` / `zh-CN-XiaoxiaoNeural` | 儿童角色对话 |
| 绘本跳跳 | Jenny / 晓晓 | `en-US-JennyNeural` / `zh-CN-XiaoxiaoNeural` | 妈妈角色对话 |
| 绘本蹲蹲 | Guy / 云扬 | `en-US-GuyNeural` / `zh-CN-YunyangNeural` | 爸爸角色对话 |

固定生成参数：

| 参数 | 当前值 |
|---|---|
| 英文生成语速 / 音高 | `-10%` / `+0Hz` |
| 中文生成语速 / 音高 | `+2%` / `+5Hz` |
| 输出格式 | MP3 |
| 当前工具 | `edge-tts==7.2.8` |
| API Key | 不需要 |

英文音色不是在每次播放时随机选择。生成器根据规范化后的文本计算 SHA-1，同一句文本始终得到相同文件名和相同音色，避免孩子重复点读时声音变化。

## 2. 运行时架构

```mermaid
flowchart LR
  A["场景与表达内容"] --> B["generate-tts.mjs"]
  B --> C["Ava / Emma / 云夏 MP3"]
  B --> D["manifest.json"]
  C --> E["AudioEngine"]
  D --> E
  E --> F["静态 MP3 播放"]
  E --> G["Web Speech fallback"]
```

相关文件：

| 文件 | 职责 |
|---|---|
| `src/content/scenes.ts` | 场景、物品和 Find It 内容 |
| `src/content/item-speech.ts` | 核心场景双语表达及读取接口 |
| `src/content/word-books.ts` | 扩展词书及动态表达模板 |
| `scripts/generate-tts.mjs` | 收集全部可播放文本并增量生成 MP3 |
| `scripts/audit-audio-files.mjs` | 校验 MP3 帧、时长、编码规格、哈希与重复字节 |
| `public/audio/tts/manifest.json` | `语言 + 规范化文本` 到 MP3 路径的映射 |
| `src/lib/audio-engine.ts` | 静态音频优先、队列播放及浏览器 TTS 兜底 |

当前生成器覆盖：

- 物品英文单词和中文词义；
- 每个物品在简单和复杂模式下的全部双语表达；
- `Find the ...` 和 `Which one is ...`；
- `You found it! ...` 和中文成功反馈；
- 降难度、再次寻找等固定反馈。
- 绘本中蹦蹦、跳跳和蹲蹲的全部中英文可点击对话。

## 3. 文本和文件一致性规则

生成和播放两端使用相同的文本规范化规则：

1. 连续感叹号转换为句号；
2. 连续空白合并为一个空格；
3. 删除首尾空白；
4. 语言标识固定使用 `en-US` 或 `zh-CN`。

运行时不提供 `en-GB` 选项：当前离线 manifest 只完整覆盖 `en-US`
英文音频。历史设置中的 `en-GB` 会迁移为 `en-US`，避免离线时退回
不可控的浏览器语音。

文件路径由以下内容确定：

```text
SHA1("<locale>|<normalized text>")
```

输出目录：

```text
public/audio/tts/
├── en/
├── zh/
└── manifest.json
```

不要手工重命名哈希文件，也不要直接编辑 `manifest.json`。它们都应由生成器创建。

## 4. 首次准备生成环境

前置条件：

- Node.js 和项目依赖已安装；
- Python 3.9 或更高版本；
- 生成时可以访问微软在线语音服务。

建议使用独立虚拟环境：

```bash
python3 -m venv .venv-tts
.venv-tts/bin/pip install "edge-tts==7.2.8"
```

这一步不需要注册账号，也不需要 API Key。`.venv-tts/` 仅用于本地生成，不应提交到 Git。

## 5. 日常增量生成

修改 `scenes.ts`、`item-speech.ts` 或 `word-books.ts` 后执行：

```bash
EDGE_TTS_BIN="$PWD/.venv-tts/bin/edge-tts" node scripts/generate-tts.mjs
```

生成器会：

1. 通过 Vite 加载真实的场景和表达数据；
2. 枚举十个词书中的全部可播放文本；
3. 逐帧验证已经存在的 MP3，损坏文件不会被当作有效缓存；
4. 仅首字母大小写变化时复用原有发音字节；
5. 为真正新增的文本生成音频，失败时最多重试三次并清理残缺文件；
6. 重新生成完整 `manifest.json`；
7. 删除已经不被内容引用的旧 MP3。

成功日志示例：

```text
Processed 3271/3271 (0 generated, 0 case-only reused, 3271 existing)
```

## 6. 修改音色或生成参数

增量生成器默认不会覆盖已有文件。修改 Voice ID、语速或音高后直接运行，只会影响新文本，导致新旧声音混用。

如需变更声音基线：

1. 先在本地用同一段中英文文本生成试听样音；
2. 记录选定的 Voice ID、版本和参数；
3. 更新本文“当前声音基线”；
4. 将受影响语言的现有目录移到仓库外的临时备份位置；
5. 运行全量生成；
6. 完成下文的自动检查和人工试听；
7. 确认无回归后再清理临时备份。

音色、语速或音高变更属于体验基线变更，应在提交说明中明确列出，不应混在普通内容修改里。

## 7. 验证流程

### 7.1 自动检查

运行统一资源审计，确认全部内容需要的语音均在 manifest 中，并逐个验证：

- 文件与 manifest 双向一致，没有缺失或孤儿；
- 文件名等于 `SHA1(locale|normalized text)` 的前 16 位；
- MP3 帧完整、没有截断或尾部垃圾；
- 编码固定为 MPEG-2 Layer III、24 kHz、48 kbps、单声道；
- 时长在合理范围内，没有空白或异常长文件；
- 不同文本之间没有重复音频字节。

```bash
npm run audit
```

然后运行：

```bash
npm test
npm run audit
npm run build
```

通过标准：

- 内容和音频审计均通过；
- 所有单元测试通过；
- TypeScript 和 Vite 生产构建通过。

### 7.2 人工试听

每次内容批量变化至少抽查：

- 一个单词；
- 一个短句；
- 一个包含问号的 Find It 句子；
- 一个带感叹或拟声词的句子；
- 一条先英文后中文的双语序列；
- Ava、Emma 和云夏各至少一条。

检查发音准确性、停顿、重音、语速、音量以及中英文之间是否发生抢播。

## 8. 播放规则

- 用户首次进入内容前必须通过点击解锁声音；
- 静态 MP3 优先；
- manifest 缺失、音频加载失败或播放失败时，自动使用浏览器 `speechSynthesis`；
- 新的播放请求会停止上一条语音；
- 双语模式严格按“英文 → 中文”顺序播放；
- 运行时音量会应用于 MP3；
- 运行时语速通过 `playbackRate` 调整，默认设置对应原始生成速度；
- 家长中心的音高设置只对浏览器 TTS fallback 生效，不能改变预生成 MP3 的音高。

## 9. 常见问题

### `edge-tts: command not found`

确认虚拟环境已经创建，并通过 `EDGE_TTS_BIN` 指向完整路径。

### `NoAudioReceived`

通常是临时网络问题、服务限流或音色下线。生成器会自动重试；持续失败时先运行 `edge-tts --list-voices`，确认 Voice ID 仍然存在。

### 新内容仍然播放浏览器声音

依次检查：

1. 新文本是否已写入内容源文件；
2. 是否重新运行生成器；
3. `manifest.json` 是否包含规范化后的文本；
4. 页面是否重新加载；
5. locale 是否为 `en-US` 或 `zh-CN`。

### 改了音色但听起来没有变化

这是增量跳过机制的预期行为。已有文件不会自动覆盖，应按“修改音色或生成参数”章节执行受控全量再生成。

### 首次进入没有声音

浏览器和 iOS 通常要求用户先进行一次点击。确认入口流程已经调用 `AudioEngine.unlock()`。

## 10. 隐私和外部依赖

- 生成阶段会把项目中的固定教学文本发送给微软在线语音服务；
- 不发送儿童姓名、录音、进度或其他个人数据；
- 播放阶段使用仓库内的静态 MP3，不需要访问语音服务；
- `edge-tts` 不是正式商业 SLA API，未来可能发生接口或音色变化；
- 已生成的静态音频不受后续接口变化影响，但重新生成可能受影响。

## 11. 提交检查清单

- [ ] 新增或修改的表达已经过中英文校对。
- [ ] 已运行增量生成器。
- [ ] `manifest.json` 已更新。
- [ ] `npm run audit` 内容、图片、背景、manifest 和音频完整性检查通过。
- [ ] 审计没有额外 manifest 条目或无引用 MP3；需要归档旧文件时已运行
  `npm run assets:archive-unused`。
- [ ] `npm test` 通过。
- [ ] `npm run build` 通过。
- [ ] 已人工试听代表性单词、短句和双语队列。
- [ ] 如修改音色或参数，本文的声音基线已同步更新。
- [ ] 未提交 `.venv-tts/`、密钥、临时样音或备份目录。
