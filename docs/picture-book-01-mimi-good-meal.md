# 绘本 01：《蹦蹦，好好吃饭》

> 历史说明：本文保留了第一版故事构思，其中部分对白、页数和素材方案已被后续实现替代。当前内容以 `src/content/picture-books.ts` 为准；新绘本请优先遵循[互动绘本设计系统与复用规范](./picture-book-design-system.md)。

## 当前实施版本

1. 跳跳：`Time to eat.`
2. 蹲蹲：`Look! Rice, carrot, broccoli.`
3. 蹦蹦：`I can try rice.`
4. 蹦蹦：`I can try carrot.`
5. 蹦蹦：`I can try broccoli.`
6. 蹦蹦：`Yum, yum!`
7. 蹦蹦：`My tummy is full.`
8. 跳跳：`Let's clean up.`

第 3–5 页使用同一短句骨架替换食物名称；第 7、8 页分别表达饱腹感和收拾餐桌，避免无意义重复 `All done.`。第 8 页是自然结束页，不显示右侧翻页箭头，也不会自动返回书架。

## 定位

- 英文名：Bengbeng Tries a Bite
- 适读年龄：2–5 岁
- 篇幅：封面 + 8 个故事页面
- 核心：愿意尝试、感受食物、慢慢咀嚼、适量喝水、听见饱腹感
- 原则：不要求吃光，不用奖励或责备制造进食压力

## 角色定稿

孩子蹦蹦是一只奶油白的小兔子。一只耳朵向外微弯，一只耳朵竖起；大而圆的深色眼睛带白色高光；浅色小鼻子、圆圆的腮红、一个小门牙。服装固定为奶油黄色短袖和珊瑚红背带裤，背带裤正面不出现文字、徽章或标志。

兔妈妈跳跳是奶油白色的成年兔子，两只耳朵温柔竖起，穿鼠尾草绿连衣裙和灰粉色围裙。兔爸爸蹲蹲是浅暖棕色的成年兔子，一只耳尖微弯，穿雾蓝上衣和陶土色围裙。父母只做邀请、示范和倾听，不喂食、不催促、不评价孩子吃了多少。

## 故事节奏

1. 午饭准备好了，蹦蹦听见肚子咕噜叫。
2. 蹦蹦发现盘子里的四种颜色。
3. 先看一看，再闻一闻西兰花。
4. 尝一小口，并说 “I can try.”
5. 一口米饭、一口鸡蛋，小口吃、慢慢嚼。
6. 停下来喝一小口水。
7. 听见肚子说吃饱了；盘中允许留有食物。
8. 蹦蹦帮忙收餐盘，明天还可以再试。

## 可点播家庭对话

每个角色名可播放“英文 → 中文”，每行英文或中文也可单独点播。

| 页 | 角色 | English | 中文 |
|---|---|---|---|
| 1 | 跳跳 | Lunch is ready, Bengbeng. | 蹦蹦，午饭准备好啦。 |
| 1 | 蹦蹦 | I'm coming! My tummy is rumbling. | 我来啦！我的肚子咕噜咕噜叫。 |
| 2 | 蹲蹲 | What colors can you see? | 你看到了什么颜色？ |
| 2 | 蹦蹦 | Green, orange, yellow, and white! | 绿色、橙色、黄色，还有白色！ |
| 3 | 跳跳 | You can smell it first. | 你可以先闻一闻。 |
| 3 | 蹦蹦 | Sniff, sniff. It smells fresh! | 闻一闻，闻起来很清新！ |
| 4 | 蹲蹲 | Would you like to try a little bite? | 你愿意尝一小口吗？ |
| 4 | 蹦蹦 | Yes. I can try! | 好呀，我愿意试一试！ |
| 5 | 跳跳 | Small bites, slow bites. | 小口吃，慢慢嚼。 |
| 5 | 蹦蹦 | Chew, chew, chew. | 嚼一嚼，慢慢嚼。 |
| 6 | 蹲蹲 | Would you like some water? | 想喝一点水吗？ |
| 6 | 蹦蹦 | Yes, please. A little sip. | 好呀，请给我一点水。 |
| 7 | 跳跳 | What does your tummy say? | 你的肚子怎么说？ |
| 7 | 蹦蹦 | I'm full. I'm all done. | 我吃饱啦，吃好啦。 |
| 8 | 跳跳 | We had a happy lunch. | 今天的午饭真开心。 |
| 8 | 蹲蹲 | Thank you for helping, Bengbeng. | 谢谢你来帮忙，蹦蹦。 |
| 8 | 蹦蹦 | Tomorrow, I can try again! | 明天，我还愿意再试一试！ |

## 图像提示词

所有插画均使用内置图像生成能力，角色定稿图作为每页参考图。

### 统一提示

```text
Use case: illustration-story
Asset type: landscape page illustration for a preschool bilingual picture book
Characters: preserve the family key art exactly. Bengbeng is cream-white with one ear
leaning outward, one upright, butter-yellow shirt and coral overalls. Mother is a
cream-white adult in sage green and dusty-rose apron. Father is a light warm-beige
adult in dusty blue and terracotta apron.
Style: refined soft watercolor and colored pencil on textured paper; warm oat-cream
palette; premium traditional children's picture-book illustration.
Scene: the same warm sunlit dining nook, round wooden table and pale checker cloth.
Composition: wide 16:10 with quiet negative space alternating left and right for copy.
Constraints: only the family members requested for that page; parents invite,
model or listen but never feed, pressure or reward; no text, letters, numbers,
logos, badges, speech bubbles, UI, border or watermark; no glossy toy look,
photorealism, 3D or anime.
```

### 分页变化

```text
Cover: all three rabbits gather warmly around Bengbeng's small meal.
Page 1: Tiaotiao welcomes Bengbeng to lunch; text space on left.
Page 2: Dundun and Bengbeng notice the four food colors; text space on right.
Page 3: Tiaotiao quietly watches Bengbeng smell broccoli; text space on left.
Page 4: Dundun supports while Bengbeng takes one tiny bite; text on right.
Page 5: the whole family models small, slow bites; text on left.
Page 6: Dundun and Bengbeng each hold their own water cup; text on right.
Page 7: both parents listen while Bengbeng signals fullness; leftovers visible; text left.
Page 8: Tiaotiao clears a cup, Dundun tucks a chair, Bengbeng carries the plate; text right.
```

## 资产

- 无损源文件：`assets/generated-picture-book-pngs/mimi-good-meal/`
- 运行时 WebP：`public/picture-books/mimi-good-meal/*-v2.webp`
- 内容数据：`src/content/picture-books.ts`
- 阅读器：`src/features/picture-book/PictureBookReader.tsx`
