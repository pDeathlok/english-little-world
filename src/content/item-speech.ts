import type { InteractiveItem, SceneId } from "../types/content";
import type { ParentSettings } from "../types/progress";
import { additionalWordBookSpeech } from "./word-books";

export interface BilingualExpression {
  en: string;
  zh: string;
}

interface ItemSpeech {
  labelZh: string;
  expressions: BilingualExpression[];
  simpleExpressions?: BilingualExpression[];
}

const speechByItem: Partial<Record<SceneId, Record<string, ItemSpeech>>> = {
  "snack-time": {
    apple: {
      labelZh: "苹果",
      expressions: [
        { en: "Red apple.", zh: "红苹果。" },
        { en: "A sweet apple.", zh: "一个甜甜的苹果。" },
        { en: "I like apples.", zh: "我喜欢苹果。" },
        { en: "Take a bite.", zh: "咬一口。" },
        { en: "The apple is crunchy.", zh: "苹果脆脆的。" },
        { en: "Can I have an apple?", zh: "我可以吃一个苹果吗？" },
        { en: "Smell the apple.", zh: "闻一闻苹果。" },
        { en: "One apple for me.", zh: "一个苹果给我。" }
      ]
    },
    banana: {
      labelZh: "香蕉",
      expressions: [
        { en: "Yellow banana.", zh: "黄香蕉。" },
        { en: "Peel the banana.", zh: "剥开香蕉。" },
        { en: "I like bananas.", zh: "我喜欢香蕉。" },
        { en: "The banana is soft.", zh: "香蕉软软的。" },
        { en: "A long banana.", zh: "一根长长的香蕉。" },
        { en: "Banana, please.", zh: "请给我香蕉。" },
        { en: "Take a little bite.", zh: "咬一小口。" },
        { en: "This banana is sweet.", zh: "这根香蕉甜甜的。" }
      ]
    },
    milk: {
      labelZh: "牛奶",
      expressions: [
        { en: "Cold milk.", zh: "冰冰的牛奶。" },
        { en: "Milk, please.", zh: "请给我牛奶。" },
        { en: "I like milk.", zh: "我喜欢牛奶。" },
        { en: "Take a sip.", zh: "喝一小口。" },
        { en: "A cup of milk.", zh: "一杯牛奶。" },
        { en: "The milk is white.", zh: "牛奶是白色的。" },
        { en: "More milk, please.", zh: "请再给我一点牛奶。" },
        { en: "Drink your milk.", zh: "喝牛奶吧。" }
      ]
    },
    water: {
      labelZh: "水",
      expressions: [
        { en: "Cool water.", zh: "凉凉的水。" },
        { en: "Water, please.", zh: "请给我水。" },
        { en: "I want some water.", zh: "我想喝点水。" },
        { en: "Take a sip.", zh: "喝一小口。" },
        { en: "The water is clear.", zh: "水清清的。" },
        { en: "Drink more water.", zh: "多喝一点水。" },
        { en: "A cup of water.", zh: "一杯水。" },
        { en: "Thank you for the water.", zh: "谢谢你给我水。" }
      ]
    },
    cookie: {
      labelZh: "饼干",
      expressions: [
        { en: "Yummy cookie.", zh: "好吃的饼干。" },
        { en: "A round cookie.", zh: "一块圆圆的饼干。" },
        { en: "I like cookies.", zh: "我喜欢饼干。" },
        { en: "The cookie is crunchy.", zh: "饼干脆脆的。" },
        { en: "Cookie, please.", zh: "请给我饼干。" },
        { en: "Share the cookie.", zh: "一起分享饼干。" },
        { en: "One little cookie.", zh: "一块小饼干。" },
        { en: "Can I have more?", zh: "我可以再吃一点吗？" }
      ]
    },
    orange: {
      labelZh: "橙子",
      expressions: [
        { en: "A bright orange.", zh: "一个鲜亮的橙子。" },
        { en: "Peel the orange.", zh: "剥开橙子。" },
        { en: "The orange is juicy.", zh: "橙子好多汁。" },
        { en: "I like oranges.", zh: "我喜欢橙子。" },
        { en: "Smell the orange.", zh: "闻一闻橙子。" },
        { en: "A round orange.", zh: "一个圆圆的橙子。" }
      ]
    },
    bread: {
      labelZh: "面包",
      expressions: [
        { en: "Soft bread.", zh: "软软的面包。" },
        { en: "A slice of bread.", zh: "一片面包。" },
        { en: "I like bread.", zh: "我喜欢面包。" },
        { en: "The bread smells good.", zh: "面包闻起来真香。" },
        { en: "Take a little bite.", zh: "咬一小口。" },
        { en: "Bread, please.", zh: "请给我面包。" }
      ]
    },
    cheese: {
      labelZh: "奶酪",
      expressions: [
        { en: "Yellow cheese.", zh: "黄色的奶酪。" },
        { en: "A piece of cheese.", zh: "一块奶酪。" },
        { en: "I like cheese.", zh: "我喜欢奶酪。" },
        { en: "The cheese is soft.", zh: "奶酪软软的。" },
        { en: "Cheese, please.", zh: "请给我奶酪。" },
        { en: "Try the cheese.", zh: "尝尝奶酪。" }
      ]
    },
    strawberry: {
      labelZh: "草莓",
      expressions: [
        { en: "A red strawberry.", zh: "一颗红草莓。" },
        { en: "The strawberry is sweet.", zh: "草莓甜甜的。" },
        { en: "I like strawberries.", zh: "我喜欢草莓。" },
        { en: "Smell the strawberry.", zh: "闻一闻草莓。" },
        { en: "Take a little bite.", zh: "咬一小口。" },
        { en: "Strawberry, please.", zh: "请给我草莓。" }
      ]
    },
    egg: {
      labelZh: "鸡蛋",
      expressions: [
        { en: "A little egg.", zh: "一个小鸡蛋。" },
        { en: "The egg is warm.", zh: "鸡蛋暖暖的。" },
        { en: "Peel the egg.", zh: "剥开鸡蛋。" },
        { en: "I like eggs.", zh: "我喜欢鸡蛋。" },
        { en: "Egg, please.", zh: "请给我鸡蛋。" },
        { en: "Take a bite.", zh: "咬一口。" }
      ]
    },
    yogurt: {
      labelZh: "酸奶",
      expressions: [
        { en: "Creamy yogurt.", zh: "滑滑的酸奶。" },
        { en: "Cold yogurt.", zh: "凉凉的酸奶。" },
        { en: "Scoop the yogurt.", zh: "舀一勺酸奶。" },
        { en: "I like yogurt.", zh: "我喜欢酸奶。" },
        { en: "Yogurt, please.", zh: "请给我酸奶。" },
        { en: "One more spoon.", zh: "再来一勺。" }
      ]
    },
    grapes: {
      labelZh: "葡萄",
      expressions: [
        { en: "Purple grapes.", zh: "紫色的葡萄。" },
        { en: "Sweet grapes.", zh: "甜甜的葡萄。" },
        { en: "Pick one grape.", zh: "摘一颗葡萄。" },
        { en: "I like grapes.", zh: "我喜欢葡萄。" },
        { en: "The grapes are round.", zh: "葡萄圆圆的。" },
        { en: "Grapes, please.", zh: "请给我葡萄。" }
      ]
    }
  },
  "toy-room": {
    ball: {
      labelZh: "球",
      expressions: [
        { en: "A big ball.", zh: "一个大球。" },
        { en: "Roll the ball.", zh: "滚一滚球。" },
        { en: "Kick the ball.", zh: "踢一踢球。" },
        { en: "The ball is round.", zh: "球是圆圆的。" },
        { en: "Catch the ball.", zh: "接住球。" },
        { en: "I like this ball.", zh: "我喜欢这个球。" }
      ]
    },
    car: {
      labelZh: "小汽车",
      expressions: [
        { en: "A red car.", zh: "一辆红色小汽车。" },
        { en: "Go, car, go!", zh: "小汽车，出发！" },
        { en: "Push the car.", zh: "推一推小汽车。" },
        { en: "The car goes beep beep.", zh: "小汽车滴滴响。" },
        { en: "Drive the car.", zh: "开小汽车。" },
        { en: "Stop the car.", zh: "停下小汽车。" }
      ]
    },
    blocks: {
      labelZh: "积木",
      expressions: [
        { en: "Colorful blocks.", zh: "彩色的积木。" },
        { en: "Stack the blocks.", zh: "把积木叠起来。" },
        { en: "Build a tall tower.", zh: "搭一座高高的塔。" },
        { en: "Knock them down.", zh: "把它们推倒。" },
        { en: "One more block.", zh: "再放一块积木。" },
        { en: "Put the blocks away.", zh: "把积木收起来。" }
      ]
    },
    teddy: {
      labelZh: "小熊",
      expressions: [
        { en: "A soft teddy.", zh: "软软的小熊。" },
        { en: "Hug the teddy.", zh: "抱抱小熊。" },
        { en: "Good night, teddy.", zh: "小熊，晚安。" },
        { en: "I love my teddy.", zh: "我爱我的小熊。" },
        { en: "Teddy says hello.", zh: "小熊说你好。" },
        { en: "Pat the teddy gently.", zh: "轻轻拍拍小熊。" }
      ]
    },
    train: {
      labelZh: "小火车",
      expressions: [
        { en: "A little train.", zh: "一列小火车。" },
        { en: "Choo choo train.", zh: "呜呜，小火车。" },
        { en: "The train goes fast.", zh: "小火车跑得快。" },
        { en: "Push the train.", zh: "推一推小火车。" },
        { en: "Stop at the station.", zh: "到车站停下来。" },
        { en: "The train goes around.", zh: "小火车绕圈圈。" }
      ]
    },
    book: {
      labelZh: "书",
      expressions: [
        { en: "A little book.", zh: "一本小书。" },
        { en: "Open the book.", zh: "打开书。" },
        { en: "Turn the page.", zh: "翻一页。" },
        { en: "Let's read together.", zh: "我们一起读书吧。" },
        { en: "I like this story.", zh: "我喜欢这个故事。" },
        { en: "Close the book.", zh: "合上书。" }
      ]
    },
    robot: {
      labelZh: "机器人",
      expressions: [
        { en: "A shiny robot.", zh: "闪亮的机器人。" },
        { en: "Hello, robot.", zh: "机器人，你好。" },
        { en: "The robot can dance.", zh: "机器人会跳舞。" },
        { en: "Walk like a robot.", zh: "像机器人一样走路。" },
        { en: "Beep beep robot.", zh: "哔哔，机器人。" },
        { en: "Turn the robot around.", zh: "把机器人转个圈。" }
      ]
    },
    drum: {
      labelZh: "鼓",
      expressions: [
        { en: "A loud drum.", zh: "一面响亮的鼓。" },
        { en: "Tap the drum.", zh: "敲一敲鼓。" },
        { en: "Boom boom boom.", zh: "咚咚咚。" },
        { en: "Play it softly.", zh: "轻轻地敲。" },
        { en: "Make some music.", zh: "来演奏音乐吧。" },
        { en: "I can play the drum.", zh: "我会敲鼓。" }
      ]
    },
    kite: {
      labelZh: "风筝",
      expressions: [
        { en: "A colorful kite.", zh: "一个彩色风筝。" },
        { en: "Fly the kite.", zh: "放风筝。" },
        { en: "The kite goes up.", zh: "风筝飞高了。" },
        { en: "Hold the string.", zh: "握住风筝线。" },
        { en: "Run with the kite.", zh: "带着风筝跑。" },
        { en: "I like this kite.", zh: "我喜欢这个风筝。" }
      ]
    },
    puzzle: {
      labelZh: "拼图",
      expressions: [
        { en: "A little puzzle.", zh: "一副小拼图。" },
        { en: "Find the piece.", zh: "找到这一块。" },
        { en: "Put it here.", zh: "把它放这里。" },
        { en: "The piece fits.", zh: "这块拼上了。" },
        { en: "Let's do the puzzle.", zh: "我们来拼图吧。" },
        { en: "One more piece.", zh: "再拼一块。" }
      ]
    },
    doll: {
      labelZh: "娃娃",
      expressions: [
        { en: "A little doll.", zh: "一个小娃娃。" },
        { en: "Hello, doll.", zh: "娃娃，你好。" },
        { en: "Hug the doll.", zh: "抱抱娃娃。" },
        { en: "The doll is sleepy.", zh: "娃娃困了。" },
        { en: "Good night, doll.", zh: "娃娃，晚安。" },
        { en: "I like my doll.", zh: "我喜欢我的娃娃。" }
      ]
    },
    plane: {
      labelZh: "飞机",
      expressions: [
        { en: "A little plane.", zh: "一架小飞机。" },
        { en: "Fly the plane.", zh: "让飞机飞起来。" },
        { en: "The plane goes up.", zh: "飞机飞高了。" },
        { en: "Zoom through the sky.", zh: "嗖地飞过天空。" },
        { en: "The plane lands.", zh: "飞机降落了。" },
        { en: "I see a plane.", zh: "我看到一架飞机。" }
      ]
    }
  }
};

type SimpleModifier = [en: string, zh: string];

const coreSimpleModifiers: Partial<
  Record<SceneId, Record<string, SimpleModifier[]>>
> = {
  "snack-time": {
    apple: [["Red", "红色的"], ["Round", "圆圆的"], ["Juicy", "多汁的"], ["Sweet", "甜甜的"]],
    banana: [["Yellow", "黄色的"], ["Long", "长长的"], ["Soft", "软软的"], ["Sweet", "甜甜的"]],
    milk: [["Cold", "凉凉的"], ["White", "白色的"], ["Fresh", "新鲜的"], ["Warm", "暖暖的"]],
    water: [["Cool", "凉凉的"], ["Clear", "清澈的"], ["Clean", "干净的"], ["Fresh", "新鲜的"]],
    cookie: [["Yummy", "好吃的"], ["Round", "圆圆的"], ["Crunchy", "脆脆的"], ["Sweet", "甜甜的"]],
    orange: [["Juicy", "多汁的"], ["Round", "圆圆的"], ["Sweet", "甜甜的"], ["Bright", "鲜亮的"]],
    bread: [["Soft", "软软的"], ["Warm", "暖暖的"], ["Fresh", "新鲜的"], ["Brown", "棕色的"]],
    cheese: [["Yellow", "黄色的"], ["Soft", "软软的"], ["Fresh", "新鲜的"], ["Yummy", "好吃的"]],
    strawberry: [["Red", "红色的"], ["Sweet", "甜甜的"], ["Fresh", "新鲜的"], ["Juicy", "多汁的"]],
    egg: [["Little", "小小的"], ["Warm", "暖暖的"], ["White", "白色的"], ["Round", "圆圆的"]],
    yogurt: [["Creamy", "滑滑的"], ["Cold", "凉凉的"], ["Sweet", "甜甜的"], ["Fresh", "新鲜的"]],
    grapes: [["Purple", "紫色的"], ["Sweet", "甜甜的"], ["Round", "圆圆的"], ["Juicy", "多汁的"]]
  },
  "toy-room": {
    ball: [["Big", "大大的"], ["Round", "圆圆的"], ["Bouncy", "会弹跳的"], ["Little", "小小的"]],
    car: [["Red", "红色的"], ["Little", "小小的"], ["Fast", "快速的"], ["Toy", "玩具"]],
    blocks: [["Colorful", "彩色的"], ["Wooden", "木头的"], ["Big", "大大的"], ["Little", "小小的"]],
    teddy: [["Soft", "软软的"], ["Brown", "棕色的"], ["Little", "小小的"], ["Sleepy", "困困的"]],
    train: [["Little", "小小的"], ["Blue", "蓝色的"], ["Long", "长长的"], ["Fast", "快速的"]],
    book: [["Little", "小小的"], ["Blue", "蓝色的"], ["Story", "故事"], ["Favorite", "最喜欢的"]],
    robot: [["Shiny", "闪亮的"], ["Little", "小小的"], ["Silver", "银色的"], ["Funny", "有趣的"]],
    drum: [["Loud", "响亮的"], ["Red", "红色的"], ["Round", "圆圆的"], ["Little", "小小的"]],
    kite: [["Colorful", "彩色的"], ["Little", "小小的"], ["Blue", "蓝色的"], ["Flying", "飞翔的"]],
    puzzle: [["Little", "小小的"], ["Colorful", "彩色的"], ["Fun", "有趣的"], ["Big", "大大的"]],
    doll: [["Little", "小小的"], ["Pretty", "漂亮的"], ["Sleepy", "困困的"], ["Happy", "开心的"]],
    plane: [["Little", "小小的"], ["Blue", "蓝色的"], ["Fast", "快速的"], ["Flying", "飞翔的"]]
  }
};

function getSpeech(sceneId: SceneId, itemId: string) {
  return speechByItem[sceneId]?.[itemId] ?? additionalWordBookSpeech[sceneId]?.[itemId];
}

export function getItemWord(sceneId: SceneId, item: InteractiveItem): BilingualExpression {
  return {
    en: item.label,
    zh: getSpeech(sceneId, item.id)?.labelZh ?? item.label
  };
}

export function getRandomItemExpression(
  sceneId: SceneId,
  item: InteractiveItem,
  random = Math.random,
  complexity: ParentSettings["englishComplexity"] = "complex"
): BilingualExpression {
  const expressions = getExpressionPool(sceneId, item.id, complexity);
  if (!expressions?.length) {
    return { en: item.fallbackText.sentence, zh: item.label };
  }
  return expressions[Math.floor(random() * expressions.length)];
}

export function getItemExpressionCount(
  sceneId: SceneId,
  itemId: string,
  complexity: ParentSettings["englishComplexity"] = "complex"
) {
  return getExpressionPool(sceneId, itemId, complexity).length;
}

function getExpressionPool(
  sceneId: SceneId,
  itemId: string,
  complexity: ParentSettings["englishComplexity"]
) {
  const speech = getSpeech(sceneId, itemId);
  if (!speech) return [];
  if (complexity === "simple") {
    return getSimpleExpressions(sceneId, itemId, speech);
  }
  return createComplexExpressions(sceneId, itemId, speech);
}

function getSimpleExpressions(sceneId: SceneId, itemId: string, speech: ItemSpeech) {
  const modifiers = coreSimpleModifiers[sceneId]?.[itemId];
  if (modifiers) {
    return createModifiedNounExpressions(itemId, speech.labelZh, modifiers);
  }
  return speech.simpleExpressions ?? createFallbackSimpleExpressions(itemId, speech);
}

function createModifiedNounExpressions(
  itemId: string,
  labelZh: string,
  modifiers: SimpleModifier[]
) {
  const label = itemId.replaceAll("-", " ");
  return modifiers.map(([en, zh]) => ({
    en: `${en} ${label}.`,
    zh: `${zh}${labelZh}。`
  }));
}

function createFallbackSimpleExpressions(itemId: string, speech: ItemSpeech) {
  return createModifiedNounExpressions(itemId, speech.labelZh, [
    ["Little", "小小的"],
    ["Nice", "漂亮的"],
    ["Big", "大大的"],
    ["My", "我的"]
  ]);
}

function createComplexExpressions(sceneId: SceneId, itemId: string, speech: ItemSpeech) {
  const simpleExpressions = getSimpleExpressions(sceneId, itemId, speech);
  const simpleEnglish = new Set(simpleExpressions.map((expression) => expression.en));
  const completeExistingSentences = speech.expressions.filter(
    (expression) =>
      !simpleEnglish.has(expression.en) && isCompleteSentence(expression.en)
  );
  const label = itemId.replaceAll("-", " ");
  const completeFallbacks: BilingualExpression[] = [
    { en: `I can see the ${label}.`, zh: `我能看到${speech.labelZh}。` },
    { en: `Can you find the ${label}?`, zh: `你能找到${speech.labelZh}吗？` },
    { en: `Let's look closely at the ${label}.`, zh: `我们仔细看看${speech.labelZh}。` },
    { en: `Where can we find the ${label}?`, zh: `我们在哪里能找到${speech.labelZh}？` },
    { en: `What do you notice about the ${label}?`, zh: `你注意到${speech.labelZh}的什么特点？` },
    { en: `We can talk about the ${label} together.`, zh: `我们可以一起聊聊${speech.labelZh}。` }
  ];

  return [...completeExistingSentences, ...completeFallbacks]
    .filter(
      (expression, index, expressions) =>
        !simpleEnglish.has(expression.en) &&
        expressions.findIndex((candidate) => candidate.en === expression.en) === index
    )
    .slice(0, 8);
}

function isCompleteSentence(text: string) {
  const wordCount = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.length ?? 0;
  return (
    wordCount >= 4 &&
    (text.includes("?") ||
      /^(I|We|You|He|She|It|This|That|The|Can|Could|Would|Let's|Where|What|How|Why)\b/i.test(
        text
      ))
  );
}
