# English Little World 开发指南

**状态：** 当前实现说明  
**最后更新：** 2026-07-28  
**产品形态：** Tablet-first PWA + Capacitor iOS

本文描述当前代码的真实架构、数据流、构建和维护方式。产品行为以[当前产品基线](./current-product-baseline.md)为准；内容和素材规则见[内容与视觉资产指南](./content-and-asset-guide.md)与[互动绘本设计系统](./picture-book-design-system.md)。

## 1. 设计目标

当前实现坚持以下技术目标：

- 无应用后端即可完整阅读；
- 不上传儿童数据；
- 核心书架、插画和已缓存语音可离线使用；
- 优先适配 iPad 横竖屏，同时可以在桌面浏览器开发；
- 内容、图片、音频和交互合同都能通过自动检查；
- 同一套 Web 代码可作为 PWA 运行，也可同步到 Capacitor iOS 工程。

当前不包含：

- 账号、云端进度同步或数据库；
- 服务端渲染或远程内容管理；
- 语音识别、摄像头或开放式 AI 对话；
- 广告、第三方统计或行为追踪；
- 独立路由库、全局状态框架或 IndexedDB 依赖。

## 2. 技术栈

| 层 | 当前实现 | 说明 |
|---|---|---|
| UI | React 19 | 函数组件为主，错误边界使用类组件 |
| 语言 | TypeScript 5 | 生产构建先执行 `tsc` |
| 构建 | Vite 7 | 开发服务器、生产分包与自定义 Service Worker 插件 |
| 样式 | 原生 CSS | 设计令牌、全局样式和体验样式分层 |
| 状态 | React state + `localStorage` | 单设备、版本化状态，无外部状态库 |
| 音频 | 静态 MP3 + `HTMLAudioElement` | 浏览器 `speechSynthesis` 作为降级 |
| PWA | 原生 Service Worker | 内容版本、预缓存、运行时缓存与音频 Range 支持 |
| 测试 | Vitest | 逻辑、组件合同、内容、资源、构建脚本和 PWA |
| iOS | Capacitor 8 + Swift Package Manager | Web 构建同步到 Xcode 工程 |
| CI | GitHub Actions | Node 22，执行安装、测试、审计和构建 |

Node.js 最低按 Capacitor CLI 要求设为 22。Vite 本身支持部分 Node 20 版本，但项目统一使用 Node 22，避免本地和 CI 产生不同结果。

## 3. 运行时架构

```mermaid
flowchart TD
  Entry["src/main.tsx"] --> Boundary["ErrorBoundary"]
  Boundary --> App["App：视图与会话编排"]
  App --> Home["ChildHome：双分类书架"]
  App --> Scene["ScenePlayer：单词书"]
  App --> Book["PictureBookReader：互动绘本"]
  App --> Parent["ParentCenter：设置与摘要"]

  Scene --> Content["scenes / word-books / item-speech"]
  Book --> BookContent["picture-books / picture-book-sfx"]
  Scene --> Prompt["Prompt engine"]
  Scene --> Audio["AudioEngine"]
  Book --> Audio
  App --> Storage["storage.ts"]
  Storage --> Local["localStorage v3"]

  App --> Pwa["PWA registration"]
  Pwa --> SW["Service Worker"]
  SW --> Cache["Cache Storage"]
  Audio --> Manifest["TTS manifest + static MP3"]
```

### 3.1 视图编排

`src/app/App.tsx` 使用内部 `View` 联合类型在以下界面之间切换：

- 首次设置；
- 书架首页；
- 单词书；
- 互动绘本；
- 家长中心。

项目没有引入 React Router。当前应用没有需要分享或服务端解析的深链接，内部视图状态足以支撑单页体验。若未来加入可分享页面或浏览器历史导航，应先设计 URL 合同和旧状态恢复，再考虑路由层。

`App` 同时负责：

- 首次加载、跨日状态轮转与保存；
- 创建和复用 `AudioEngine`；
- 记录单词书打开、词汇接触和 Find It 数据；
- 处理清除数据与存储失败提示；
- 接收 PWA 注册和更新状态。

### 3.2 内容层

内容在构建时随代码发布，不从远程 API 拉取：

| 文件 | 职责 |
|---|---|
| `src/content/scenes.ts` | 基础单词书与完整场景集合 |
| `src/content/word-books.ts` | 扩展单词书和词条定义 |
| `src/content/item-speech.ts` | 简单短语与完整句子的双语表达 |
| `src/content/picture-books.ts` | 绘本页面、对白、图层和互动定义 |
| `src/content/picture-book-sfx.ts` | 绘本互动音效映射 |
| `src/types/content.ts` | 单词书、物品、提示、绘本等共享类型 |

运行时图片路径由稳定 ID 生成。例如：

```text
/items/generated/<scene-id>/<item-id>.webp
```

组件不应发明第二套图片命名规则。新增内容的完整步骤见[内容与视觉资产指南](./content-and-asset-guide.md)。

### 3.3 交互层

`ScenePlayer` 维护单次打开书本期间的短生命周期状态：

- 单击与双击判定；
- 当前 Find It 题目和错误次数；
- 已听物品；
- 锁定状态和 900ms 长按；
- 设置面板显示状态。

`PromptEngine` 提供问题抽样、避免立即重复和错误反馈文本。产品要求的具体点击、双击、Find It 与锁定行为见[当前产品基线](./current-product-baseline.md)。

`PictureBookReader` 根据内容定义渲染封面、页面、对白气泡、角色或道具图层，并把点按对白和音效交给共享音频引擎。

## 4. 本地状态

### 4.1 状态位置

应用状态保存在：

```text
localStorage["english-little-world-state-v3"]
```

`src/lib/storage.ts` 是唯一持久化入口，负责：

- 默认状态创建；
- 不可信 JSON 的字段清洗和范围限制；
- v1/v2 旧键迁移到 v3；
- 语言、难度、音量等枚举或数值校验；
- 跨日数据轮转；
- 最近阅读记录上限；
- 存储不可用、额度超限和其他失败的可感知结果；
- 清除当前和旧版状态键。

当前状态模型位于 `src/types/progress.ts`。修改字段时不能直接假设已有数据符合新类型；必须在 `normalizeState()` 中提供迁移或默认行为，并为损坏输入和旧版本补充测试。

### 4.2 数据边界

应用不把昵称、阅读记录或偏好写入 Cache Storage。Service Worker 只缓存公开静态资源。详细边界与删除方式见[隐私与本地数据说明](./privacy-and-data.md)。

## 5. 音频系统

`AudioEngine` 的主要职责：

- 用户手势后的幂等解锁；
- 同一时间只保留当前播放任务；
- 静态 MP3 优先；
- manifest 或媒体播放失败时使用 `speechSynthesis`；
- 中英文序列严格按顺序播放；
- 应用音量和语速设置；
- 在切换页面或开始新播放时停止旧任务；
- 区分永久媒体失败与临时播放失败，避免一次异常永久关闭静态音频。

运行时先从 `/audio/tts/manifest.json` 根据规范化后的 locale 和文本查找内容寻址 MP3。浏览器降级声音只应作为容错，不应替代静态声音基线。

修改教学文本、声音或生成参数时，按 [TTS 生成与维护规范](./tts-maintenance.md)执行生成、审计与人工试听。

## 6. PWA 与缓存

### 6.1 注册

`src/app/pwa.ts` 只在生产构建中注册 `/sw.js`。开发模式返回 `disabled`，避免旧缓存让本地修改难以观察。

注册状态包括：

- `disabled`；
- `unsupported`；
- `registering`；
- `registered`；
- `update-available`；
- `error`。

### 6.2 构建时版本化

`vite.config.ts` 注册 `versionedServiceWorker()` 插件。Vite 完成构建后，`scripts/build-service-worker.mjs` 会：

1. 收集生产应用外壳和核心运行时资源；
2. 计算内容派生版本与资源 revision；
3. 替换 `public/sw.js` 中的源占位值；
4. 将最终 Service Worker 写入 `dist/sw.js`。

不要直接把 `dist/sw.js` 的构建结果复制回 `public/sw.js`。

### 6.3 缓存策略

| 请求类型 | 策略 |
|---|---|
| 页面导航 | Network first，失败时回退到缓存的 `index.html` |
| TTS manifest | Network first |
| 构建产物和预缓存媒体 | Cache first |
| TTS MP3 | 有上限的 Cache first |
| 其他静态图片、音效 | 有上限的 Cache first |
| 未知 GET/API | Network only |

Service Worker 只处理同源 GET 请求。当前静态缓存上限为 180 条，音频缓存上限为 160 条；TTS 内容寻址文件可跨应用外壳版本复用。

Safari 等客户端可能用 Range 请求播放音频。Service Worker 支持一个合法字节区间，并从完整缓存响应构造 `206 Partial Content`；多区间或非法区间交给源站处理，部分响应不会写入缓存。

## 7. 目录结构

```text
english-little-world/
├── .github/workflows/ci.yml
├── assets/                         可编辑和生成源素材
├── docs/                           产品、技术和维护文档
├── ios/                            Capacitor Xcode 工程
├── public/
│   ├── audio/                      静态 TTS 与音效
│   ├── items/generated/            运行时透明 WebP
│   ├── picture-books/              绘本页面与分层素材
│   ├── scenes/                     单词书背景
│   ├── manifest.webmanifest
│   └── sw.js                       Service Worker 源模板
├── scripts/                        构建、审计、TTS 和图片工具
├── src/
│   ├── app/                        入口、错误边界、PWA
│   ├── content/                    内容数据
│   ├── features/                   用户界面
│   ├── lib/                        共享运行时逻辑
│   ├── styles/                     CSS
│   └── types/                      共享类型
├── tests/unit/                     Vitest 测试
├── capacitor.config.ts
├── package.json
└── vite.config.ts
```

`ios/App/App/public/` 是 `cap sync` 生成的 Web 副本，由 `ios/.gitignore` 排除。`artifacts/` 下的 `.app` 和 `.zip` 是发布制品，也不进入源码历史。

## 8. 本地开发

### 8.1 安装与启动

```bash
npm ci
npm run dev
```

默认地址：

```text
http://127.0.0.1:5173/
```

项目当前没有运行时环境变量。普通开发不需要 `.env`。

### 8.2 生产预览

```bash
npm run build
npm run preview
```

生产预览会启用 Service Worker。验证新缓存行为前，先关闭其他占用同一 origin 的预览进程；必要时在浏览器开发者工具中清除该站点旧的 Service Worker 和 Cache Storage。

### 8.3 命令参考

| 命令 | 内容 |
|---|---|
| `npm test` | 运行全部 Vitest 测试 |
| `npm run audit` | 执行内容/资源审计和音频审计 |
| `npm run audit:audio` | 只验证音频文件 |
| `npm run build` | 类型检查、Vite 构建、Service Worker 生成、包体积预算 |
| `npm run check` | 测试 + 审计 + 构建 |
| `npm run tts:generate` | 增量生成静态 TTS |
| `npm run assets:optimize` | 优化生成图片 |
| `npm run assets:archive-unused` | 归档无引用运行时素材 |

图片工具所需 Python 依赖：

```bash
python3 -m venv .venv-assets
.venv-assets/bin/pip install -r requirements-assets.txt
```

TTS 环境按 [TTS 生成与维护规范](./tts-maintenance.md)配置。

## 9. iOS 开发

Capacitor 配置：

| 项目 | 值 |
|---|---|
| App ID | `com.englishlittleworld.app` |
| App Name | `咩咩的英语书` |
| Web 目录 | `dist` |

同步并打开工程：

```bash
npm run ios:sync
npm run ios:open
```

`ios:sync` 会先执行完整 Web 生产构建，再把 `dist/` 同步到 Xcode 工程。iOS 原生配置或图标变更应提交；`App/App/public/`、`xcuserdata`、DerivedData、Pods 和本地编译结果不提交。

模拟器 `.app` 或 `.zip` 应作为 GitHub Release 附件或 CI artifact 分发，而不是放入 Git 历史。模拟器包不能安装到物理设备；设备或 App Store 包需要有效签名与 provisioning profile。

## 10. 测试与质量门禁

完整本地检查：

```bash
npm run check
```

当前自动验证覆盖：

- 内容 ID、专题和表达池合同；
- 运行时图片、背景和绘本资源存在性；
- TTS manifest 与音频逐帧完整性、编码、时长、哈希和重复字节；
- Find It 选题、重试和提示逻辑；
- 本地状态迁移、跨日轮转、损坏数据和存储失败；
- AudioEngine 解锁、序列播放和降级；
- Service Worker 注册、版本生成、缓存、离线回退和 Range；
- 书架、单词书、绘本与家长中心组件合同；
- 生产 JavaScript、CSS 和预缓存总体积预算。

GitHub Actions 在 Pull Request 和 `main` 推送上使用 Node 22 执行：

```text
npm ci → npm test → npm run audit → npm run build
```

视觉、触控、真实设备和语音自然度仍需要人工验证。发布前使用[迭代验收清单](./iteration-checklist.md)。

## 11. 常见问题

### Node 版本不兼容

症状通常是 Capacitor CLI 或 Vite 安装/启动失败。确认：

```bash
node --version
```

使用 Node 22 或更高版本后重新执行 `npm ci`。

### 开发页面没有离线能力

这是预期行为。Service Worker 在开发模式关闭。使用 `npm run build` 和 `npm run preview` 验证离线行为。

### 修改后页面仍是旧版本

先确认当前运行的是开发服务器还是生产预览。生产预览可能仍受旧 Service Worker 控制；关闭旧标签页并清除该 origin 的站点缓存后重试。

### 新词播放浏览器系统声音

说明静态音频没有命中或播放失败。依次检查：

1. 文本是否已经进入内容源；
2. 是否运行 `npm run tts:generate`；
3. `/public/audio/tts/manifest.json` 是否包含规范化文本；
4. 对应 MP3 是否存在且通过 `npm run audit:audio`；
5. locale 是否为当前支持的 `en-US` 或 `zh-CN`。

### 图片在页面中破损

检查 `scene.id`、`item.id` 和文件名是否完全一致，然后运行：

```bash
npm test
npm run audit
```

### `ios:sync` 后出现大量文件

`ios/App/App/public/` 是同步生成目录，已由 `ios/.gitignore` 排除。提交前使用 `git status` 确认没有加入 Xcode 用户数据、编译产物或应用包。

## 12. 变更时同步哪些文档

遵循 [`CONTRIBUTING.md`](../CONTRIBUTING.md) 中的文档同步矩阵。至少保持以下事实来源一致：

- 产品或交互：`current-product-baseline.md`；
- 技术架构、构建和缓存：本文；
- 内容与图片：`content-and-asset-guide.md`；
- 绘本：`picture-book-design-system.md`；
- 语音：`tts-maintenance.md`；
- 隐私与网络行为：`privacy-and-data.md`；
- 验收要求：`iteration-checklist.md`。
