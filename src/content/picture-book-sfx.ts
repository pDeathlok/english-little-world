export type PictureBookSfxCue =
  | "rice"
  | "carrot"
  | "broccoli"
  | "water"
  | "cup"
  | "plate"
  | "sparkle"
  | "character-hop"
  | "character-nod";

export interface PictureBookSfxVariant {
  src: string;
  startSeconds: number;
  durationSeconds: number;
  volume: number;
  playbackRate: number;
}

export interface PictureBookSfxDefinition {
  labelEn: string;
  labelZh: string;
  cooldownMs: number;
  animation: "bounce" | "wiggle" | "sparkle" | "nod";
  variants: readonly PictureBookSfxVariant[];
}

const SPOON_CLINKS =
  "/audio/sfx/sources/spoon-clinks-freesound-235573.mp3";
const CARROT_CRUNCH =
  "/audio/sfx/sources/carrot-crunch-freesound-379343.mp3";
const WATER_POUR =
  "/audio/sfx/sources/water-pour-freesound-841426.mp3";
const CARTOON_POP =
  "/audio/sfx/sources/cartoon-pop-freesound-245645.mp3";
const WATER_DROP_POP =
  "/audio/sfx/sources/water-drop-pop-freesound-221091.mp3";
const SMALL_BELL =
  "/audio/sfx/sources/small-bell-freesound-414480.mp3";

export const pictureBookSfxLibrary = {
  rice: {
    labelEn: "Rice",
    labelZh: "米饭",
    cooldownMs: 480,
    animation: "bounce",
    variants: [
      {
        src: SPOON_CLINKS,
        startSeconds: 0.35,
        durationSeconds: 0.75,
        volume: 0.34,
        playbackRate: 1.08
      },
      {
        src: SPOON_CLINKS,
        startSeconds: 3.05,
        durationSeconds: 0.72,
        volume: 0.31,
        playbackRate: 1.14
      },
      {
        src: SPOON_CLINKS,
        startSeconds: 6.2,
        durationSeconds: 0.78,
        volume: 0.3,
        playbackRate: 1.02
      }
    ]
  },
  carrot: {
    labelEn: "Carrot",
    labelZh: "胡萝卜",
    cooldownMs: 650,
    animation: "wiggle",
    variants: [
      {
        src: CARROT_CRUNCH,
        startSeconds: 0.45,
        durationSeconds: 0.8,
        volume: 0.3,
        playbackRate: 1.05
      },
      {
        src: CARROT_CRUNCH,
        startSeconds: 3.55,
        durationSeconds: 0.82,
        volume: 0.28,
        playbackRate: 1.12
      },
      {
        src: CARROT_CRUNCH,
        startSeconds: 7.35,
        durationSeconds: 0.85,
        volume: 0.27,
        playbackRate: 0.98
      }
    ]
  },
  broccoli: {
    labelEn: "Broccoli",
    labelZh: "西兰花",
    cooldownMs: 500,
    animation: "bounce",
    variants: [
      {
        src: CARTOON_POP,
        startSeconds: 0,
        durationSeconds: 0.2,
        volume: 0.24,
        playbackRate: 0.92
      },
      {
        src: WATER_DROP_POP,
        startSeconds: 0,
        durationSeconds: 0.18,
        volume: 0.23,
        playbackRate: 1.04
      },
      {
        src: CARTOON_POP,
        startSeconds: 0,
        durationSeconds: 0.2,
        volume: 0.21,
        playbackRate: 1.16
      }
    ]
  },
  water: {
    labelEn: "Water",
    labelZh: "水",
    cooldownMs: 750,
    animation: "sparkle",
    variants: [
      {
        src: WATER_POUR,
        startSeconds: 0,
        durationSeconds: 0.9,
        volume: 0.29,
        playbackRate: 1.02
      },
      {
        src: WATER_POUR,
        startSeconds: 0.28,
        durationSeconds: 0.86,
        volume: 0.27,
        playbackRate: 1.08
      },
      {
        src: WATER_POUR,
        startSeconds: 0.54,
        durationSeconds: 0.82,
        volume: 0.25,
        playbackRate: 0.96
      }
    ]
  },
  cup: {
    labelEn: "Cup",
    labelZh: "水杯",
    cooldownMs: 480,
    animation: "wiggle",
    variants: [
      {
        src: SPOON_CLINKS,
        startSeconds: 1.55,
        durationSeconds: 0.55,
        volume: 0.24,
        playbackRate: 1.06
      },
      {
        src: SPOON_CLINKS,
        startSeconds: 4.7,
        durationSeconds: 0.58,
        volume: 0.22,
        playbackRate: 1.12
      },
      {
        src: WATER_DROP_POP,
        startSeconds: 0,
        durationSeconds: 0.18,
        volume: 0.18,
        playbackRate: 0.94
      }
    ]
  },
  plate: {
    labelEn: "Plate",
    labelZh: "餐盘",
    cooldownMs: 480,
    animation: "wiggle",
    variants: [
      {
        src: SPOON_CLINKS,
        startSeconds: 2.1,
        durationSeconds: 0.58,
        volume: 0.24,
        playbackRate: 0.96
      },
      {
        src: SPOON_CLINKS,
        startSeconds: 5.35,
        durationSeconds: 0.62,
        volume: 0.22,
        playbackRate: 1.03
      },
      {
        src: SPOON_CLINKS,
        startSeconds: 8.05,
        durationSeconds: 0.6,
        volume: 0.21,
        playbackRate: 1.09
      }
    ]
  },
  sparkle: {
    labelEn: "Sparkle",
    labelZh: "闪光",
    cooldownMs: 850,
    animation: "sparkle",
    variants: [
      {
        src: SMALL_BELL,
        startSeconds: 0.35,
        durationSeconds: 1.15,
        volume: 0.18,
        playbackRate: 1.08
      },
      {
        src: SMALL_BELL,
        startSeconds: 5.1,
        durationSeconds: 1.1,
        volume: 0.17,
        playbackRate: 1.14
      },
      {
        src: SMALL_BELL,
        startSeconds: 10.2,
        durationSeconds: 1.15,
        volume: 0.16,
        playbackRate: 1.02
      }
    ]
  },
  "character-hop": {
    labelEn: "Character hop",
    labelZh: "人物轻跳",
    cooldownMs: 520,
    animation: "bounce",
    variants: [
      {
        src: CARTOON_POP,
        startSeconds: 0,
        durationSeconds: 0.2,
        volume: 0.2,
        playbackRate: 0.9
      },
      {
        src: WATER_DROP_POP,
        startSeconds: 0,
        durationSeconds: 0.18,
        volume: 0.18,
        playbackRate: 1.08
      },
      {
        src: CARTOON_POP,
        startSeconds: 0,
        durationSeconds: 0.2,
        volume: 0.18,
        playbackRate: 1.18
      }
    ]
  },
  "character-nod": {
    labelEn: "Character nod",
    labelZh: "人物点头",
    cooldownMs: 420,
    animation: "nod",
    variants: [
      {
        src: WATER_DROP_POP,
        startSeconds: 0,
        durationSeconds: 0.18,
        volume: 0.13,
        playbackRate: 0.9
      },
      {
        src: CARTOON_POP,
        startSeconds: 0,
        durationSeconds: 0.2,
        volume: 0.12,
        playbackRate: 1.02
      },
      {
        src: WATER_DROP_POP,
        startSeconds: 0,
        durationSeconds: 0.18,
        volume: 0.12,
        playbackRate: 1.14
      }
    ]
  }
} as const satisfies Record<PictureBookSfxCue, PictureBookSfxDefinition>;

export function choosePictureBookSfxVariant(
  cue: PictureBookSfxCue,
  previousIndex: number | undefined,
  random = Math.random
) {
  const variants: readonly PictureBookSfxVariant[] =
    pictureBookSfxLibrary[cue].variants;
  if (variants.length === 1) return 0;

  const normalizedRandom = Math.min(0.999_999, Math.max(0, random()));
  const candidate = Math.floor(normalizedRandom * variants.length);
  if (candidate !== previousIndex) return candidate;
  return (candidate + 1) % variants.length;
}

export function getPictureBookSfxAssetPaths() {
  return [
    ...new Set(
      Object.values(pictureBookSfxLibrary).flatMap((definition) =>
        definition.variants.map((variant) => variant.src)
      )
    )
  ];
}
