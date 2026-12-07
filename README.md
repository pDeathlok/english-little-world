# English Little World

[![Quality checks](https://github.com/pDeathlok/english-little-world/actions/workflows/ci.yml/badge.svg)](https://github.com/pDeathlok/english-little-world/actions/workflows/ci.yml)

面向低龄儿童与家长共同使用的平板英语互动书架。孩子可以在生活化绘本场景中自由点读单词、短语和句子，也可以阅读双语互动绘本或玩一轮可选的 Find It；所有学习偏好和进度都只保存在当前设备。

## 主要能力

- 10 本单词书，每本 12 个物品，共 120 个互动词汇；
- 3 本中英双语互动绘本：《蹦蹦，好好吃饭》《蹦蹦找月亮》和《蹦蹦说早上好》；
- 单击听单词，双击听随机短语或完整句子；
- 支持 English only / English + 中文，以及两档英文表达复杂度；
- 带错误反馈和答案提示的可选 Find It；
- 长按锁定儿童阅读界面，家长中心管理书架、语言和声音偏好；
- 版本化本地状态、跨日进度轮转和旧数据迁移；
- 可安装 PWA，支持应用外壳、插画和按需语音离线缓存；
- 通过 Capacitor 提供 iOS 工程；
- 无账号、广告、行为追踪或儿童数据上传。

## 技术栈

React 19、TypeScript、Vite 7、Vitest、原生 Service Worker、Capacitor 8。

## 环境要求

- Node.js 22 或更高版本；
- npm；
- macOS + Xcode（仅构建或调试 iOS 应用时需要）；
- Python 3，以及 `requirements-assets.txt` 中的依赖（仅处理图片源文件时需要）；
- `edge-tts`（仅重新生成静态语音时需要）。

## 快速开始

```bash
git clone https://github.com/pDeathlok/english-little-world.git
cd english-little-world
npm ci && npm run dev
```

浏览器打开 `http://127.0.0.1:5173/`。开发模式不会注册 Service Worker，避免缓存干扰调试。

## 验证与构建

提交前建议运行完整质量门禁：

```bash
npm run check
```

常用命令：

| 命令 | 用途 |
|---|---|
| `npm run dev` | 启动本地开发服务器 |
| `npm test` | 运行 Vitest 单元与合同测试 |
| `npm run audit` | 审计内容、图片、背景、TTS manifest 和音频文件 |
| `npm run build` | 类型检查、生产构建、生成版本化 Service Worker，并检查包体积 |
| `npm run preview` | 本地预览生产构建 |
| `npm run check` | 依次执行测试、资源审计和生产构建 |
| `npm run ios:sync` | 构建 Web 应用并同步到 iOS 工程 |
| `npm run ios:open` | 在 Xcode 中打开 iOS 工程 |
| `npm run tts:generate` | 增量生成静态 TTS 音频 |
| `npm run assets:optimize` | 将源图片优化为运行时 WebP |

CI 会在 `main` 分支推送和 Pull Request 上执行 `npm ci`、测试、资源审计与生产构建。

## 离线与本地数据

生产构建会生成内容版本化的 Service Worker。应用外壳和核心插画会预缓存，静态媒体与 TTS 音频使用有上限的运行时缓存；音频 Range 请求也支持离线回放。开发模式下 Service Worker 默认关闭。

昵称、偏好和轻量阅读记录保存在浏览器 `localStorage` 的 `english-little-world-state-v3` 键中。应用本身没有后端，也不包含第三方统计 SDK。完整说明见[隐私与本地数据](./docs/privacy-and-data.md)。

## iOS 开发

```bash
npm run ios:sync
npm run ios:open
```

`ios/` 中保留 Xcode 工程源文件；同步生成的 Web 资源、用户级 Xcode 配置和编译产物不会提交。`artifacts/` 仅保留构建说明，模拟器 `.app` 和压缩包应通过 GitHub Release 或其他制品存储分发。

## 项目结构

```text
src/app/                    应用入口、视图编排、PWA 注册
src/features/               书架、单词书、绘本和家长中心
src/content/                单词书、绘本、双语表达和音效映射
src/lib/                    音频、提示、本地存储与资源路径
src/styles/                 设计令牌和响应式体验样式
public/                     PWA 清单、Service Worker、运行时图片与音频
assets/                     可编辑源素材、生成源和已归档旧素材
scripts/                    资源审计、TTS、图片和构建脚本
tests/unit/                 逻辑、组件、资源和 PWA 测试
ios/                        Capacitor iOS 工程
docs/                       产品、开发、内容、视觉与维护文档
```

## 文档导航

- [当前产品基线](./docs/current-product-baseline.md)：已实施的信息架构和交互合同；
- [开发指南](./docs/english-little-world-development-doc.md)：当前架构、数据流、构建和排障；
- [内容与视觉资产指南](./docs/content-and-asset-guide.md)：新增单词书与图片流水线；
- [互动绘本设计系统](./docs/picture-book-design-system.md)：新增绘本的内容与视觉规范；
- [TTS 维护规范](./docs/tts-maintenance.md)：声音基线、生成和审计；
- [迭代验收清单](./docs/iteration-checklist.md)：自动与人工验收；
- [完整文档索引](./docs/README.md)。

当历史设计文档与当前行为冲突时，以当前代码、自动测试和[当前产品基线](./docs/current-product-baseline.md)为准。

## 参与开发

请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。所有内容或交互变更都应同步更新相应事实文档，并通过 `npm run check`。

## 许可证

本仓库当前未声明开源许可证。在添加明确许可证之前，源代码和素材的复用权利均予保留。
