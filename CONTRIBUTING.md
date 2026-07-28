# 参与 English Little World 开发

感谢你帮助改进 English Little World。这个项目面向低龄儿童，任何变更都应优先保证交互简单、内容准确、隐私友好和离线可用。

## 开发环境

- Node.js 22 或更高版本；
- npm；
- 图片处理任务需要 Python 3 和 `requirements-assets.txt`；
- iOS 任务需要 macOS 与 Xcode。

首次安装：

```bash
npm ci
npm run dev
```

## 推荐工作流

1. 从最新的 `main` 创建语义清晰的分支，例如 `feat/new-word-book`、`fix/audio-fallback` 或 `docs/pwa-cache`。
2. 保持一次变更只解决一个清晰问题。
3. 为行为变化新增或更新测试。
4. 按变更类型更新事实文档。
5. 运行 `npm run check`。
6. 在 Pull Request 中说明变更内容、用户影响和验证结果。

不要提交 `node_modules/`、`dist/`、虚拟环境、Xcode 用户数据、同步生成的 iOS Web 资源或编译后的应用包。

## 代码约定

- 使用 TypeScript 严格类型，避免无必要的类型断言。
- React 组件保持职责单一；共享行为优先放入 `src/lib/`。
- 内容 ID 和文件名使用稳定的 kebab-case。
- 图片路径统一通过 `getItemImageSrc()` 等已有入口生成。
- 本地状态结构发生变化时，必须提供向后迁移和异常输入清洗。
- 音频播放必须保持“静态 MP3 优先、浏览器 TTS 降级”的行为。
- 不引入账号、广告、第三方统计或儿童数据上传，除非先完成明确的产品和隐私评审。

## 文档同步矩阵

| 变更 | 必须同步更新 |
|---|---|
| 产品结构、交互或专题数量 | `docs/current-product-baseline.md` |
| 当前技术架构、目录、构建或缓存策略 | `docs/english-little-world-development-doc.md` |
| 单词书、词汇、图片或素材流水线 | `docs/content-and-asset-guide.md` |
| 绘本结构、互动或视觉规则 | `docs/picture-book-design-system.md` 及对应绘本说明 |
| TTS 文本、声音、生成参数或 manifest | `docs/tts-maintenance.md` |
| 互动音效 | `docs/interaction-sound-library.md` |
| 新的质量要求 | `docs/iteration-checklist.md` |
| 本地数据或网络行为 | `docs/privacy-and-data.md` |

早期设计文档用于保留决策背景，不应作为当前实现的唯一依据。

## 资源变更

图片和音频是产品代码的一部分。提交前应确认：

- 运行时文件与内容 ID 一致；
- 图片没有水印、文字残留、色键残留或相邻素材碎片；
- 英文与中文表达含义一致；
- TTS manifest 中没有缺失或无引用条目；
- 音频通过完整帧、编码、时长、哈希和重复字节审计；
- 素材来源与授权说明已更新。

详细流程见[内容与视觉资产指南](./docs/content-and-asset-guide.md)、[TTS 维护规范](./docs/tts-maintenance.md)和[互动音效规范](./docs/interaction-sound-library.md)。

## 验证

完整门禁：

```bash
npm run check
```

如果改动影响布局或触控，还需按[迭代验收清单](./docs/iteration-checklist.md)人工验证至少：

- 1024×768 横屏；
- 768×1024 竖屏；
- 无横向溢出、物品重叠或资源 404；
- 单击、双击、Find It、锁定和返回行为；
- English only 与双语播放顺序。

如果改动影响 iOS，再执行：

```bash
npm run ios:sync
```

并在对应模拟器或设备上完成冒烟验证。

## Pull Request 清单

- [ ] 变更范围单一且描述清楚。
- [ ] 测试覆盖了新增或修改的行为。
- [ ] `npm run check` 通过。
- [ ] 相关事实文档已同步。
- [ ] 没有提交密钥、个人数据或可再生成的编译产物。
- [ ] 涉及儿童体验的变更已完成平板人工验收。
