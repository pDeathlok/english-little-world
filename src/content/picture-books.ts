export interface PictureBookPage {
  id: string;
  image: string;
  textEn: string;
  textZh: string;
  textSide: "left" | "right";
  refrain?: string;
  layeredScene?: PictureBookLayeredScene;
  dialogue: PictureBookDialogue[];
}

export type PictureBookSpeaker = "bengbeng" | "tiaotiao" | "dundun";
export type PictureBookCharacter = PictureBookSpeaker | "teacher" | "friends";
export type PictureBookSpriteIndex = 0 | 1 | 2 | 3;

export interface PictureBookLayeredCharacter {
  id: string;
  speaker: PictureBookCharacter;
  sprite: string;
  spriteLayout?: "grid-2x2" | "single";
  aspectRatio?: number;
  supportSurface?: "floor" | "rug" | "bed" | "chair";
  x: number;
  y?: number;
  baseline?: number;
  width: number;
  pose: PictureBookSpriteIndex;
  activePose?: PictureBookSpriteIndex;
  clipBottom?: number;
}

export interface PictureBookLayeredProp {
  id: string;
  label: string;
  speech?: Readonly<{ en: string; zh: string }>;
  source: string;
  targetSurface?:
    | "floor"
    | "rug"
    | "bedside-table"
    | "window"
    | "sky"
    | "grass";
  x: number;
  y: number;
  width: number;
  sprite?: PictureBookSpriteIndex;
  motion: "bounce" | "wiggle" | "sparkle";
  sound: "pop" | "crunch" | "chime";
}

export interface PictureBookLayeredScene {
  hideNarration?: boolean;
  minimalDialogue?: boolean;
  dialogueStyle?: "speaker-tab-dots";
  foreground?: "dining-table" | "close-table";
  characters: PictureBookLayeredCharacter[];
  props: PictureBookLayeredProp[];
}

export interface PictureBookDialogue {
  id: string;
  speaker: PictureBookSpeaker;
  speakerEn: string;
  speakerZh: string;
  textEn: string;
  textZh: string;
  placement: {
    anchorEdge?: "ear" | "head" | "shoulder" | "body";
    anchor: { x: number; y: number };
    bubble: { x: number; y: number; width: number };
    tail: { x: number; y: number };
  };
}

export interface PictureBookDefinition {
  id: string;
  title: string;
  titleZh: string;
  description: string;
  descriptionZh: string;
  cover: string;
  themeColor: string;
  ageRange: string;
  pages: PictureBookPage[];
}

const pictureBookPropSpeech = {
  lamp: { en: "Lamp.", zh: "小灯。" },
  ball: { en: "Ball.", zh: "小球。" },
  moon: { en: "Moon.", zh: "月亮" },
  cloud: { en: "Cloud.", zh: "云朵。" },
  tree: { en: "Tree.", zh: "小树。" },
  flower: { en: "Flower.", zh: "小花。" },
  bird: { en: "Bird.", zh: "小鸟。" }
} as const;

export const pictureBooks: PictureBookDefinition[] = [
  {
    id: "mimi-good-meal",
    title: "Bengbeng Tries a Bite",
    titleZh: "蹦蹦，好好吃饭",
    description: "A simple, repeating story about trying one little bite.",
    descriptionZh: "用简单重复的句子，陪孩子轻轻尝一小口。",
    cover: "/picture-books/mimi-good-meal/cover-v2.webp",
    themeColor: "#e8755f",
    ageRange: "Ages 2–5",
    pages: [
      {
        id: "lunch-is-ready",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "Time to eat.",
        textZh: "吃饭啦。",
        textSide: "left",
        refrain: "Time to eat.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "page-1-dundun",
              speaker: "dundun",
              sprite: "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              x: 2,
              baseline: 86,
              width: 33,
              pose: 0,
              activePose: 1
            },
            {
              id: "page-1-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 36,
              baseline: 82,
              width: 29,
              pose: 0,
              activePose: 3
            },
            {
              id: "page-1-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              x: 67,
              baseline: 86,
              width: 32,
              pose: 0,
              activePose: 1
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "tiaotiao-lunch-ready",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "Time to eat.",
            textZh: "吃饭啦。",
            placement: {
              anchor: { x: 78, y: 47 },
              bubble: { x: 48, y: 7, width: 25 },
              tail: { x: 71, y: 24 }
            }
          }
        ]
      },
      {
        id: "dad-shows-food",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "Look! Rice, carrot, broccoli.",
        textZh: "看！米饭、胡萝卜、西兰花。",
        textSide: "right",
        refrain: "Rice, carrot, broccoli.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "page-2-dundun",
              speaker: "dundun",
              sprite: "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              x: 2,
              baseline: 86,
              width: 34,
              pose: 2,
              activePose: 1
            },
            {
              id: "page-2-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 36,
              baseline: 82,
              width: 29,
              pose: 0
            },
            {
              id: "page-2-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              x: 67,
              baseline: 86,
              width: 32,
              pose: 1
            }
          ],
          props: [
            {
              id: "page-2-rice",
              label: "rice",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 40,
              y: 76,
              width: 12,
              sprite: 0,
              motion: "bounce",
              sound: "pop"
            },
            {
              id: "page-2-carrot",
              label: "carrot",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 46,
              y: 76,
              width: 12,
              sprite: 1,
              motion: "wiggle",
              sound: "crunch"
            },
            {
              id: "page-2-broccoli",
              label: "broccoli",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 52,
              y: 76,
              width: 12,
              sprite: 2,
              motion: "sparkle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "dundun-shows-food",
            speaker: "dundun",
            speakerEn: "Dundun",
            speakerZh: "蹲蹲",
            textEn: "Look! Rice, carrot, broccoli.",
            textZh: "看！米饭、胡萝卜、西兰花。",
            placement: {
              anchor: { x: 29, y: 45 },
              bubble: { x: 37, y: 7, width: 31 },
              tail: { x: 39, y: 25 }
            }
          }
        ]
      },
      {
        id: "try-rice",
        image: "/picture-books/mimi-good-meal/layers/table-close-v3.webp",
        textEn: "I can try rice.",
        textZh: "我可以试试米饭。",
        textSide: "left",
        refrain: "I can try rice.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "close-table",
          characters: [
            {
              id: "page-3-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 34,
              baseline: 70,
              width: 32,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-3-rice",
              label: "rice",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 38,
              y: 59,
              width: 24,
              sprite: 0,
              motion: "bounce",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-tries-rice",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I can try rice.",
            textZh: "我可以试试米饭。",
            placement: {
              anchor: { x: 39, y: 39 },
              bubble: { x: 8, y: 8, width: 29 },
              tail: { x: 35, y: 25 }
            }
          }
        ]
      },
      {
        id: "try-carrot",
        image: "/picture-books/mimi-good-meal/layers/table-close-v3.webp",
        textEn: "I can try carrot.",
        textZh: "我可以试试胡萝卜。",
        textSide: "right",
        refrain: "I can try carrot.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "close-table",
          characters: [
            {
              id: "page-4-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 34,
              baseline: 70,
              width: 32,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-4-carrot",
              label: "carrot",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 38,
              y: 59,
              width: 24,
              sprite: 1,
              motion: "wiggle",
              sound: "crunch"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-tries-carrot",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I can try carrot.",
            textZh: "我可以试试胡萝卜。",
            placement: {
              anchor: { x: 61, y: 39 },
              bubble: { x: 64, y: 8, width: 28 },
              tail: { x: 66, y: 25 }
            }
          }
        ]
      },
      {
        id: "try-broccoli",
        image: "/picture-books/mimi-good-meal/layers/table-close-v3.webp",
        textEn: "I can try broccoli.",
        textZh: "我可以试试西兰花。",
        textSide: "left",
        refrain: "I can try broccoli.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "close-table",
          characters: [
            {
              id: "page-5-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 34,
              baseline: 70,
              width: 32,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-5-broccoli",
              label: "broccoli",
              source: "/picture-books/mimi-good-meal/layers/meal-props-v4.webp",
              x: 38,
              y: 59,
              width: 24,
              sprite: 2,
              motion: "sparkle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-tries-broccoli",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I can try broccoli.",
            textZh: "我可以试试西兰花。",
            placement: {
              anchor: { x: 39, y: 39 },
              bubble: { x: 7, y: 8, width: 30 },
              tail: { x: 35, y: 25 }
            }
          }
        ]
      },
      {
        id: "yum-yum",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "Yum, yum!",
        textZh: "嗯，好吃！",
        textSide: "right",
        refrain: "Yum, yum!",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "page-6-dundun",
              speaker: "dundun",
              sprite: "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              x: 2,
              baseline: 86,
              width: 33,
              pose: 1
            },
            {
              id: "page-6-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 35,
              baseline: 84,
              width: 31,
              pose: 2,
              activePose: 2
            },
            {
              id: "page-6-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              x: 68,
              baseline: 86,
              width: 31,
              pose: 2
            }
          ],
          props: [
            {
              id: "page-6-water",
              label: "water",
              source: "/items/generated/snack-time/water.webp",
              x: 64,
              y: 66,
              width: 8,
              motion: "wiggle",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-yum",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Yum, yum!",
            textZh: "嗯，好吃！",
            placement: {
              anchor: { x: 61, y: 45 },
              bubble: { x: 64, y: 7, width: 23 },
              tail: { x: 66, y: 24 }
            }
          }
        ]
      },
      {
        id: "all-done",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "My tummy is full.",
        textZh: "我的肚子饱了。",
        textSide: "left",
        refrain: "My tummy is full.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "page-7-dundun",
              speaker: "dundun",
              sprite: "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              x: 2,
              baseline: 86,
              width: 33,
              pose: 1
            },
            {
              id: "page-7-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 35,
              baseline: 84,
              width: 31,
              pose: 3,
              activePose: 3
            },
            {
              id: "page-7-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              x: 68,
              baseline: 86,
              width: 31,
              pose: 2
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "bengbeng-all-done",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "My tummy is full.",
            textZh: "我的肚子饱了。",
            placement: {
              anchor: { x: 40, y: 46 },
              bubble: { x: 9, y: 7, width: 29 },
              tail: { x: 36, y: 24 }
            }
          }
        ]
      },
      {
        id: "family-cleans-up",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "Let's clean up.",
        textZh: "我们一起收拾吧。",
        textSide: "right",
        refrain: "Let's clean up.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "page-8-dundun",
              speaker: "dundun",
              sprite: "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              x: 2,
              baseline: 90,
              width: 33,
              pose: 3,
              activePose: 3
            },
            {
              id: "page-8-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              x: 35,
              baseline: 84,
              width: 31,
              pose: 3,
              activePose: 3
            },
            {
              id: "page-8-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              x: 67,
              baseline: 86,
              width: 32,
              pose: 3,
              activePose: 3
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "tiaotiao-family-cleans-up",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "Let's clean up.",
            textZh: "我们一起收拾吧。",
            placement: {
              anchor: { x: 76, y: 46 },
              bubble: { x: 46, y: 7, width: 27 },
              tail: { x: 71, y: 24 }
            }
          }
        ]
      }
    ]
  },
  {
    id: "bengbeng-finds-the-moon",
    title: "Bengbeng Looks for the Moon",
    titleZh: "蹦蹦找月亮",
    description: "A little bedtime search for the round, bright moon.",
    descriptionZh: "找一找圆圆、亮亮的月亮，安心说晚安。",
    cover: "/picture-books/bengbeng-finds-the-moon/cover.webp",
    themeColor: "#7775b7",
    ageRange: "Ages 2–4",
    pages: [
      {
        id: "moon-question",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "Where is the moon?",
        textZh: "月亮在哪里？",
        textSide: "left",
        refrain: "Where is the moon?",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-1-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "rug",
              x: 43,
              baseline: 92,
              width: 24,
              pose: 2,
              activePose: 3
            }
          ],
          props: [
            {
              id: "page-1-hidden-moon",
              label: "moon",
              speech: pictureBookPropSpeech.moon,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 76,
              y: 12,
              width: 12,
              sprite: 2,
              motion: "sparkle",
              sound: "chime"
            },
            {
              id: "page-1-cloud",
              label: "cloud",
              speech: pictureBookPropSpeech.cloud,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 72,
              y: 13,
              width: 20,
              sprite: 3,
              motion: "wiggle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-where-moon",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Where is the moon?",
            textZh: "月亮在哪里？",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 54, y: 58 },
              bubble: { x: 35, y: 20, width: 27 },
              tail: { x: 52, y: 36 }
            }
          }
        ]
      },
      {
        id: "look-for-the-moon",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "Where is the moon?",
        textZh: "月亮在哪里？",
        textSide: "right",
        refrain: "Where is the moon?",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-2-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "rug",
              x: 42,
              baseline: 92,
              width: 27,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-2-hidden-moon",
              label: "moon",
              speech: pictureBookPropSpeech.moon,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 76,
              y: 12,
              width: 12,
              sprite: 2,
              motion: "sparkle",
              sound: "chime"
            },
            {
              id: "page-2-cloud",
              label: "cloud",
              speech: pictureBookPropSpeech.cloud,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 72,
              y: 13,
              width: 20,
              sprite: 3,
              motion: "wiggle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "tiaotiao-where-moon",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "Where is the moon?",
            textZh: "月亮在哪里？",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 55, y: 52 },
              bubble: { x: 37, y: 19, width: 28 },
              tail: { x: 53, y: 34 }
            }
          }
        ]
      },
      {
        id: "find-a-lamp",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "I find a lamp.",
        textZh: "我找到一盏灯。",
        textSide: "left",
        refrain: "I find a lamp.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-3-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "rug",
              x: 43,
              baseline: 92,
              width: 24,
              pose: 2,
              activePose: 3
            }
          ],
          props: [
            {
              id: "page-3-lamp",
              label: "lamp",
              speech: pictureBookPropSpeech.lamp,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "bedside-table",
              x: 28,
              y: 47,
              width: 13,
              sprite: 0,
              motion: "sparkle",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-finds-lamp",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I find a lamp.",
            textZh: "我找到一盏灯。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 54, y: 58 },
              bubble: { x: 43, y: 20, width: 24 },
              tail: { x: 54, y: 36 }
            }
          }
        ]
      },
      {
        id: "name-the-lamp",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "It’s a lamp.",
        textZh: "这是一盏灯。",
        textSide: "right",
        refrain: "It’s a lamp.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-4-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "rug",
              x: 42,
              baseline: 92,
              width: 27,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-4-lamp",
              label: "lamp",
              speech: pictureBookPropSpeech.lamp,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "bedside-table",
              x: 28,
              y: 47,
              width: 13,
              sprite: 0,
              motion: "sparkle",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "tiaotiao-names-lamp",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "It’s a lamp.",
            textZh: "这是一盏灯。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 55, y: 52 },
              bubble: { x: 39, y: 19, width: 25 },
              tail: { x: 53, y: 34 }
            }
          }
        ]
      },
      {
        id: "find-a-ball",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "I find a ball.",
        textZh: "我找到一个球。",
        textSide: "left",
        refrain: "I find a ball.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-5-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "rug",
              x: 43,
              baseline: 92,
              width: 24,
              pose: 2,
              activePose: 3
            }
          ],
          props: [
            {
              id: "page-5-ball",
              label: "ball",
              speech: pictureBookPropSpeech.ball,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "rug",
              x: 66,
              y: 73,
              width: 11,
              sprite: 1,
              motion: "bounce",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-finds-ball",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I find a ball.",
            textZh: "我找到一个球。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 54, y: 58 },
              bubble: { x: 43, y: 20, width: 24 },
              tail: { x: 54, y: 36 }
            }
          }
        ]
      },
      {
        id: "name-the-ball",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "It’s a ball.",
        textZh: "这是一个球。",
        textSide: "right",
        refrain: "It’s a ball.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-6-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "rug",
              x: 42,
              baseline: 92,
              width: 27,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-6-ball",
              label: "ball",
              speech: pictureBookPropSpeech.ball,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "rug",
              x: 66,
              y: 73,
              width: 11,
              sprite: 1,
              motion: "bounce",
              sound: "pop"
            },
            {
              id: "page-6-peeking-moon",
              label: "moon",
              speech: pictureBookPropSpeech.moon,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 78,
              y: 12,
              width: 12,
              sprite: 2,
              motion: "sparkle",
              sound: "chime"
            },
            {
              id: "page-6-moving-cloud",
              label: "cloud",
              speech: pictureBookPropSpeech.cloud,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 69,
              y: 13,
              width: 18,
              sprite: 3,
              motion: "wiggle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "tiaotiao-names-ball",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "It’s a ball.",
            textZh: "这是一个球。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 55, y: 52 },
              bubble: { x: 39, y: 19, width: 25 },
              tail: { x: 53, y: 34 }
            }
          }
        ]
      },
      {
        id: "find-the-moon",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "I find the moon.",
        textZh: "我找到月亮了。",
        textSide: "left",
        refrain: "I find the moon.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-7-bengbeng",
              speaker: "bengbeng",
              sprite: "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "rug",
              x: 43,
              baseline: 92,
              width: 24,
              pose: 2,
              activePose: 3
            }
          ],
          props: [
            {
              id: "page-7-moon",
              label: "moon",
              speech: pictureBookPropSpeech.moon,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 76,
              y: 12,
              width: 13,
              sprite: 2,
              motion: "sparkle",
              sound: "chime"
            },
            {
              id: "page-7-cloud",
              label: "cloud",
              speech: pictureBookPropSpeech.cloud,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 65,
              y: 15,
              width: 13,
              sprite: 3,
              motion: "wiggle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-finds-moon",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "I find the moon.",
            textZh: "我找到月亮了。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 54, y: 58 },
              bubble: { x: 43, y: 20, width: 25 },
              tail: { x: 54, y: 36 }
            }
          }
        ]
      },
      {
        id: "name-the-moon",
        image: "/picture-books/bengbeng-finds-the-moon/layers/bedroom-night-v2.webp",
        textEn: "It’s the moon. Good night.",
        textZh: "是月亮。月亮，晚安。",
        textSide: "right",
        refrain: "It’s the moon.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "page-8-tiaotiao",
              speaker: "tiaotiao",
              sprite: "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "rug",
              x: 42,
              baseline: 92,
              width: 27,
              pose: 1,
              activePose: 2
            }
          ],
          props: [
            {
              id: "page-8-moon",
              label: "moon",
              speech: pictureBookPropSpeech.moon,
              source: "/picture-books/bengbeng-finds-the-moon/layers/moon-props-v2.webp",
              targetSurface: "sky",
              x: 76,
              y: 12,
              width: 13,
              sprite: 2,
              motion: "sparkle",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "tiaotiao-names-moon",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "It’s the moon. Good night.",
            textZh: "是月亮。月亮，晚安。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 55, y: 52 },
              bubble: { x: 34, y: 17, width: 31 },
              tail: { x: 53, y: 34 }
            }
          }
        ]
      }
    ]
  },
  {
    id: "bengbeng-says-good-morning",
    title: "Bengbeng Says Good Morning",
    titleZh: "蹦蹦说早上好",
    description: "A sunny school-morning story built around one warm greeting.",
    descriptionZh: "从家到学校，一路用“早上好”和身边的朋友打招呼。",
    cover: "/picture-books/bengbeng-says-good-morning/cover.webp",
    themeColor: "#e6a94f",
    ageRange: "Ages 2–5",
    pages: [
      {
        id: "mama-says-good-morning",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/bedroom-morning-v1.webp",
        textEn: "Good morning, Bengbeng.",
        textZh: "蹦蹦，早上好。",
        textSide: "right",
        refrain: "Good morning, Bengbeng.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-1-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "bed",
              x: 12,
              baseline: 80,
              width: 23,
              pose: 0
            },
            {
              id: "morning-page-1-tiaotiao",
              speaker: "tiaotiao",
              sprite:
                "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "floor",
              x: 50,
              baseline: 92,
              width: 25,
              pose: 1,
              activePose: 2
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "tiaotiao-says-good-morning",
            speaker: "tiaotiao",
            speakerEn: "Tiaotiao",
            speakerZh: "跳跳",
            textEn: "Good morning, Bengbeng.",
            textZh: "蹦蹦，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 62, y: 48 },
              bubble: { x: 48, y: 14, width: 34 },
              tail: { x: 61, y: 34 }
            }
          }
        ]
      },
      {
        id: "good-morning-mama",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/bedroom-morning-v1.webp",
        textEn: "Good morning, Mommy.",
        textZh: "妈妈，早上好。",
        textSide: "left",
        refrain: "Good morning, Mommy.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-2-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "bed",
              x: 12,
              baseline: 80,
              width: 23,
              pose: 0,
              activePose: 2
            },
            {
              id: "morning-page-2-tiaotiao",
              speaker: "tiaotiao",
              sprite:
                "/picture-books/mimi-good-meal/layers/tiaotiao-sprites-v3.webp",
              supportSurface: "floor",
              x: 50,
              baseline: 92,
              width: 25,
              pose: 1
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "bengbeng-greets-mommy",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, Mommy.",
            textZh: "妈妈，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 27, y: 52 },
              bubble: { x: 8, y: 15, width: 34 },
              tail: { x: 25, y: 36 }
            }
          }
        ]
      },
      {
        id: "good-morning-daddy",
        image: "/picture-books/mimi-good-meal/layers/dining-room-v3.webp",
        textEn: "Good morning, Daddy.",
        textZh: "爸爸，早上好。",
        textSide: "left",
        refrain: "Good morning, Daddy.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          foreground: "dining-table",
          characters: [
            {
              id: "morning-page-3-dundun",
              speaker: "dundun",
              sprite:
                "/picture-books/mimi-good-meal/layers/dundun-sprites-v3.webp",
              supportSurface: "floor",
              x: 5,
              baseline: 86,
              width: 34,
              pose: 1
            },
            {
              id: "morning-page-3-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 39,
              baseline: 82,
              width: 29,
              pose: 3,
              activePose: 2
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "bengbeng-greets-daddy",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, Daddy.",
            textZh: "爸爸，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 53, y: 48 },
              bubble: { x: 40, y: 10, width: 34 },
              tail: { x: 52, y: 34 }
            }
          }
        ]
      },
      {
        id: "good-morning-little-tree",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/school-path-v1.webp",
        textEn: "Good morning, little tree.",
        textZh: "小树，早上好。",
        textSide: "left",
        refrain: "Good morning, little tree.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-4-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 20,
              baseline: 93,
              width: 24,
              pose: 3,
              activePose: 2
            }
          ],
          props: [
            {
              id: "morning-page-4-tree",
              label: "tree",
              speech: pictureBookPropSpeech.tree,
              source: "/items/generated/at-the-park/tree.webp",
              targetSurface: "grass",
              x: 69,
              y: 43,
              width: 20,
              motion: "wiggle",
              sound: "pop"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-greets-tree",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, little tree.",
            textZh: "小树，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 32, y: 56 },
              bubble: { x: 17, y: 16, width: 38 },
              tail: { x: 31, y: 39 }
            }
          }
        ]
      },
      {
        id: "good-morning-little-flower",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/school-path-v1.webp",
        textEn: "Good morning, little flower.",
        textZh: "小花，早上好。",
        textSide: "left",
        refrain: "Good morning, little flower.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-5-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 20,
              baseline: 93,
              width: 24,
              pose: 3,
              activePose: 2
            }
          ],
          props: [
            {
              id: "morning-page-5-flower",
              label: "flower",
              speech: pictureBookPropSpeech.flower,
              source: "/items/generated/at-the-park/flower.webp",
              targetSurface: "grass",
              x: 72,
              y: 70,
              width: 12,
              motion: "bounce",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-greets-flower",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, little flower.",
            textZh: "小花，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 32, y: 56 },
              bubble: { x: 17, y: 16, width: 40 },
              tail: { x: 31, y: 39 }
            }
          }
        ]
      },
      {
        id: "good-morning-little-bird",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/school-path-v1.webp",
        textEn: "Good morning, little bird.",
        textZh: "小鸟，早上好。",
        textSide: "left",
        refrain: "Good morning, little bird.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-6-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 20,
              baseline: 93,
              width: 24,
              pose: 3,
              activePose: 2
            }
          ],
          props: [
            {
              id: "morning-page-6-bird",
              label: "bird",
              speech: pictureBookPropSpeech.bird,
              source: "/items/generated/at-the-park/bird.webp",
              targetSurface: "sky",
              x: 72,
              y: 31,
              width: 10,
              motion: "wiggle",
              sound: "chime"
            }
          ]
        },
        dialogue: [
          {
            id: "bengbeng-greets-bird",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, little bird.",
            textZh: "小鸟，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 32, y: 56 },
              bubble: { x: 17, y: 16, width: 38 },
              tail: { x: 31, y: 39 }
            }
          }
        ]
      },
      {
        id: "good-morning-teacher",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/school-entrance-v2.webp",
        textEn: "Good morning, Teacher.",
        textZh: "老师，早上好。",
        textSide: "left",
        refrain: "Good morning, Teacher.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-7-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 13,
              baseline: 92,
              width: 24,
              pose: 3,
              activePose: 2
            },
            {
              id: "morning-page-7-friends",
              speaker: "friends",
              sprite:
                "/picture-books/bengbeng-says-good-morning/layers/classmates-v1.webp",
              spriteLayout: "single",
              aspectRatio: 1.6,
              supportSurface: "floor",
              x: 44,
              baseline: 89,
              width: 37,
              pose: 0
            },
            {
              id: "morning-page-7-teacher",
              speaker: "teacher",
              sprite:
                "/picture-books/bengbeng-says-good-morning/layers/teacher-v1.webp",
              spriteLayout: "single",
              aspectRatio: 0.8,
              supportSurface: "floor",
              x: 75,
              baseline: 96,
              width: 25,
              pose: 0
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "bengbeng-greets-teacher",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, Teacher.",
            textZh: "老师，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 25, y: 55 },
              bubble: { x: 10, y: 15, width: 37 },
              tail: { x: 24, y: 39 }
            }
          }
        ]
      },
      {
        id: "good-morning-friends",
        image:
          "/picture-books/bengbeng-says-good-morning/layers/school-entrance-v2.webp",
        textEn: "Good morning, friends.",
        textZh: "小伙伴们，早上好。",
        textSide: "left",
        refrain: "Good morning, friends.",
        layeredScene: {
          hideNarration: true,
          minimalDialogue: true,
          dialogueStyle: "speaker-tab-dots",
          characters: [
            {
              id: "morning-page-8-bengbeng",
              speaker: "bengbeng",
              sprite:
                "/picture-books/mimi-good-meal/layers/bengbeng-sprites-v3.webp",
              supportSurface: "floor",
              x: 13,
              baseline: 92,
              width: 24,
              pose: 2,
              activePose: 3
            },
            {
              id: "morning-page-8-friends",
              speaker: "friends",
              sprite:
                "/picture-books/bengbeng-says-good-morning/layers/classmates-v1.webp",
              spriteLayout: "single",
              aspectRatio: 1.6,
              supportSurface: "floor",
              x: 44,
              baseline: 89,
              width: 37,
              pose: 0
            },
            {
              id: "morning-page-8-teacher",
              speaker: "teacher",
              sprite:
                "/picture-books/bengbeng-says-good-morning/layers/teacher-v1.webp",
              spriteLayout: "single",
              aspectRatio: 0.8,
              supportSurface: "floor",
              x: 75,
              baseline: 96,
              width: 25,
              pose: 0
            }
          ],
          props: []
        },
        dialogue: [
          {
            id: "bengbeng-greets-friends",
            speaker: "bengbeng",
            speakerEn: "Bengbeng",
            speakerZh: "蹦蹦",
            textEn: "Good morning, friends.",
            textZh: "小伙伴们，早上好。",
            placement: {
              anchorEdge: "ear",
              anchor: { x: 25, y: 55 },
              bubble: { x: 10, y: 15, width: 37 },
              tail: { x: 24, y: 39 }
            }
          }
        ]
      }
    ]
  }
];

export function getPictureBook(id: string) {
  const book = pictureBooks.find((entry) => entry.id === id);
  if (!book) throw new Error(`Unknown picture book: ${id}`);
  return book;
}
