# 单词书内容与视觉资产迭代指南

**状态：** 已实施  
**最后更新：** 2026-07-24

本文用于新增或修改单词书，确保内容数据、图片文件、语音文本和页面交互保持一致。

## 1. 新增一本单词书

新增前先确认：

- 主题来自孩子能看见、触摸或经历的生活场景。
- 与现有专题没有大面积重复。
- 能稳定选出 12 个视觉上可区分的词。
- 每个词能写出自然的短语、动作或短句。

实现顺序：

1. 在 `src/types/content.ts` 的 `SceneId` 中加入稳定的 kebab-case ID。
2. 在 `src/content/word-books.ts` 中加入专题定义。
3. 固定提供 12 个 `WordEntry`，顺序就是页面位置和素材板切分顺序。
4. 为每个词生成至少 6 条双语表达。
5. 生成背景和 4×3 物品素材板。
6. 去除色键、切分、清理边缘、统一居中并转换成 WebP。
7. 运行测试、构建和浏览器验收。
8. 更新 `docs/current-product-baseline.md` 的专题清单。

## 2. 命名是硬合同

图片运行时路径由以下函数统一生成：

```text
/items/generated/<scene-id>/<item-id>.webp
```

例如：

```text
/items/generated/snack-time/strawberry.webp
/items/generated/toy-room/robot.webp
```

规则：

- `SceneId`、内容里的 `item.id` 和图片文件名必须完全一致。
- 全部使用小写 kebab-case。
- 不要擅自把单数 ID 改为复数文件名。
- 不要在组件中重新拼接另一套路径；统一使用 `getItemImageSrc()`。
- 改 ID 属于迁移操作，需要同时修改内容、表达、Find It 目标和图片文件。

测试 `has a loadable generated image for every interactive item` 会检查全部路径。出现破图时，先运行：

```bash
npm test
```

## 3. 专题定义模板

扩展专题应沿用以下结构：

```ts
{
  id: "new-topic",
  title: "New Topic",
  subtitle: "Touch and explore.",
  homeDescription: "Short home card description",
  themeColor: "#70ad70",
  background: "new-topic",
  coverEmoji: "✦", // 仅保留数据兼容；首页实际使用生成图片
  kind: "home",
  words: [
    ["item-id", "Item Label", "中文词义", "emoji fallback"]
    // 总计 12 项，顺序对应 4×3 素材板
  ].map(toWord)
}
```

`coverEmoji` 和词条 emoji 不是当前视觉资产来源，只作为兼容字段。正式页面必须加载生成图片。

## 4. 单词和表达编写规则

### 4.1 单词

- 页面标签使用自然英文大小写，如 `Fire Truck`。
- ID 使用 `fire-truck`。
- 中文词义应符合儿童日常说法。
- 避免抽象概念、同义词堆叠和难以画清楚的词。

### 4.2 短语表达池

双击表达分为两套独立池：

- 简单模式：每个物品 4 条“定语 + 名词”，例如 `Red apple`、`Round apple`、
  `Juicy apple`、`Sweet apple`。允许不同物品复用相似的定语组合；重复是帮助低龄孩子
  记忆的设计。
- 复杂模式：每个物品至少 6 条，保留完整句式、问句和亲子回应。

新增物品时必须同时补齐两套表达。单击只读单词，不从这两套池中取值。

复杂模式每个物品至少包含：

- 1 条自然搭配；
- 1 条指认或找物句；
- 1 条动作句；
- 1 条第一人称表达；
- 1 条问句；
- 1 条适合亲子回应的短句。

示例：

```ts
[
  { en: "Red apple.", zh: "红苹果。" },
  { en: "Touch the apple.", zh: "摸摸苹果。" },
  { en: "I like apples.", zh: "我喜欢苹果。" },
  { en: "Take a bite.", zh: "咬一口。" },
  { en: "Where is the apple?", zh: "苹果在哪里？" },
  { en: "Apple, please.", zh: "请给我苹果。" }
]
```

避免：

- 不自然的机械模板，例如 `Wash with the bath.`
- 双击后仍只读一个单词。
- 超过 7-8 个词的长句。
- 超过 5 个英文词、明显增加理解负担的简单模式表达。

## 5. 图像生成工具约定

- 默认使用内置图像生成能力，不要求 API Key。
- 背景和物品素材板是不同资产，分别生成。
- 透明物品先生成纯色 `#ff00ff` 色键背景，再使用项目流水线去底。
- 每次生成后立即把选定输出复制到 `assets/generated-sources/`。
- 源文件使用可追踪名称，例如：

```text
assets/generated-sources/<scene-id>-items-magenta.png
assets/generated-sources/<scene-id>-items-alpha.png
```

- 不要只保留生成工具默认目录中的文件。
- 不要直接覆盖现有无损源文件；需要迭代时先使用 `-v2`、`-v3` 版本名，确认后再切换运行时引用。
- 生成结果必须人工确认物品数量、顺序和语义，不能仅凭提示词成功就进入切分。

## 6. 背景生成规范

每本书一张独立背景。统一提示词骨架：

```text
Use case: illustration-story
Asset type: landscape interactive learning-game background for <Topic>
Primary request: <主题空间>
Style/medium: refined soft watercolor and colored-pencil children's picture-book illustration
Composition/framing: wide 16:10 landscape; large quiet open center and lower area for twelve interactive stickers; details near outer edges
Lighting/mood: soft, calm, safe and playful
Color palette: <专题配色>
Constraints: background only; no people; no target objects in the central play area; no words, labels, numbers, UI, logos or watermark; avoid clutter
```

背景必须：

- 接近 16:10 横向比例；
- 不直接画入 12 个目标物品；
- 不在中央堆放高对比装饰；
- 保证白色物品卡片仍能从背景中分离；
- 深色专题保留足够局部亮度。

运行时背景：

```text
public/scenes/<scene-id>/background-v2.webp
```

无损 PNG 源文件：

```text
assets/generated-background-pngs/<scene-id>.png
```

## 7. 物品素材板生成规范

每章生成一张严格的 4×3 素材板，顺序必须与 `words` 数组一致。

公共提示词约束：

```text
exact 4 columns by 3 rows
one object centered in each equal cell
every object fully contained with generous padding
consistent apparent size
no overlap and no cell dividers
perfectly flat uniform solid #ff00ff chroma-key background
no shadows, gradients, texture, text, labels, logos or watermark
do not use #ff00ff in any object
```

不要在提示词里只列 12 个名词。必须明确写出三行顺序：

```text
row 1: ...
row 2: ...
row 3: ...
```

## 8. 素材处理流水线

### 8.1 去除色键

```bash
python "${CODEX_HOME:-$HOME/.codex}/skills/.system/imagegen/scripts/remove_chroma_key.py" \
  --input assets/generated-sources/<topic>-items-magenta.png \
  --out assets/generated-sources/<topic>-items-alpha.png \
  --auto-key border \
  --soft-matte \
  --transparent-threshold 12 \
  --opaque-threshold 220 \
  --despill
```

### 8.2 切分 4×3 素材板

参数中的 12 个名字必须与内容 ID 顺序一致：

```bash
python scripts/split_item_sheet.py \
  assets/generated-sources/<topic>-items-alpha.png \
  assets/generated-item-pngs/<scene-id> \
  <id-01> <id-02> <id-03> <id-04> \
  <id-05> <id-06> <id-07> <id-08> \
  <id-09> <id-10> <id-11> <id-12>
```

### 8.3 清理相邻格碎片

```bash
python scripts/clean_item_edges.py assets/generated-item-pngs
```

### 8.4 统一尺寸和视觉中心

```bash
python scripts/normalize_item_assets.py assets/generated-item-pngs
```

当前标准：

| 项目 | 值 |
|---|---|
| 透明画布 | 362×362 |
| 主体最大边 | 286px |
| 对齐 | 水平和垂直居中 |
| Alpha 阈值 | 12 |

这一步不能省略。素材板中的主体即使看似居中，切分后的透明留白也可能不均匀。
处理单张补充素材时，可以直接把文件路径作为参数传给同一脚本：

```bash
python scripts/normalize_item_assets.py assets/generated-item-pngs/<scene-id>/<item-id>.png
```

### 8.5 输出运行时 WebP

```bash
python scripts/optimize_generated_assets.py
```

运行时只引用：

```text
public/items/generated/<scene-id>/<item-id>.webp
```

PNG 源文件保留在 `assets/`，不要只保留 WebP。

## 9. 视觉检查

每次批量更新图片至少检查：

- 10 本首页封面全部成功加载；
- 每个物品主体位于卡片视觉中心；
- 同一专题物品大小相对一致；
- 场景内图片占卡片约 96%，主体完整且没有明显多余留白；
- 没有相邻素材残片；
- 透明角落没有色键残留；
- 白色物品在浅色背景上仍清晰；
- Bedtime 等深色背景下标签可读；
- 物品图没有文字、品牌、数字或水印。

## 10. 常见问题

| 现象 | 常见原因 | 处理 |
|---|---|---|
| 卡片内显示破图标记 | `item.id` 与 WebP 文件名不一致 | 对照 `getItemImageSrc()` 路径；修正命名并运行 `npm test` |
| 物品不在卡片正中心 | 素材板每格透明留白不均匀 | 运行 `normalize_item_assets.py` 后重新输出 WebP |
| 图片边缘出现另一物品细线 | 生成主体跨过素材板单元格边缘 | 运行 `clean_item_edges.py`，必要时重新生成素材板 |
| 某一格物品语义错误 | 素材板顺序与 `words` 数组不一致 | 修正源图或重新生成，不能只改标签掩盖 |
| 页面仍显示旧图片 | 浏览器或 service worker 缓存 | 确认文件已更新，重新加载页面；发布时更新缓存版本 |
| 首页封面正常但专题内破图 | 首页只加载第一个物品 | 运行全量图片存在性测试，并进入专题抽查 12 张图 |

## 11. 相关文件

| 文件 | 用途 |
|---|---|
| `scripts/split_item_sheet.py` | 固定 4×3 切分 |
| `scripts/clean_item_edges.py` | 删除跨格边缘碎片 |
| `scripts/normalize_item_assets.py` | 裁切真实主体并居中 |
| `scripts/optimize_generated_assets.py` | PNG 转运行时 WebP |
| `src/lib/item-assets.ts` | 图片路径合同 |
| `tests/unit/content.test.ts` | 内容丰富度和图片存在性检查 |
