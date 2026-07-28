import type { SceneDefinition } from "../types/content";
import { additionalWordBookScenes } from "./word-books";

const coreScenes: SceneDefinition[] = [
  {
    id: "snack-time",
    title: "Snack Time",
    subtitle: "Touch and listen.",
    subtitleZh: "点一点，听一听。",
    themeColor: "#f6c65b",
    background: "snack",
    items: [
      {
        id: "apple",
        label: "Apple",
        emoji: "🍎",
        color: "#e36a5c",
        hotspot: { x: 18, y: 58, width: 14, height: 18 },
        fallbackText: {
          word: "Apple.",
          phrase: "Red apple.",
          sentence: "I want an apple.",
          phrases: ["Red apple.", "Sweet apple.", "Big apple.", "Small apple.", "Crunchy apple.", "Yummy apple."],
          sentences: ["I want an apple.", "Apple, please.", "Take a bite.", "This apple is red.", "Smell the apple.", "One apple for me."]
        },
        animation: "bounce"
      },
      {
        id: "banana",
        label: "Banana",
        emoji: "🍌",
        color: "#f6c65b",
        hotspot: { x: 38, y: 48, width: 16, height: 18 },
        fallbackText: {
          word: "Banana.",
          phrase: "Yellow banana.",
          sentence: "I want a banana.",
          phrases: ["Yellow banana.", "Sweet banana.", "Long banana.", "Soft banana.", "Little banana.", "Yummy banana."],
          sentences: ["I want a banana.", "Banana, please.", "Peel the banana.", "Take a bite.", "This banana is yellow.", "More banana, please."]
        },
        animation: "wiggle"
      },
      {
        id: "milk",
        label: "Milk",
        emoji: "🥛",
        color: "#ffffff",
        hotspot: { x: 62, y: 42, width: 14, height: 24 },
        fallbackText: {
          word: "Milk.",
          phrase: "Cold milk.",
          sentence: "Milk, please.",
          phrases: ["Cold milk.", "White milk.", "Fresh milk.", "Warm milk.", "A cup of milk.", "Yummy milk."],
          sentences: ["Milk, please.", "Drink milk.", "I want milk.", "More milk, please.", "Sip the milk.", "Thank you for the milk."]
        },
        animation: "pulse"
      },
      {
        id: "water",
        label: "Water",
        emoji: "💧",
        color: "#8ed5e8",
        hotspot: { x: 77, y: 55, width: 12, height: 22 },
        fallbackText: {
          word: "Water.",
          phrase: "Fresh water.",
          sentence: "Water, please.",
          phrases: ["Fresh water.", "Cool water.", "Clear water.", "Clean water.", "A cup of water.", "A little water."],
          sentences: ["Water, please.", "Drink water.", "I want water.", "More water, please.", "Sip the water.", "Water is cool."]
        },
        animation: "pulse"
      },
      {
        id: "cookie",
        label: "Cookie",
        emoji: "🍪",
        color: "#c98548",
        hotspot: { x: 47, y: 68, width: 14, height: 14 },
        fallbackText: {
          word: "Cookie.",
          phrase: "Yummy cookie.",
          sentence: "More, please.",
          phrases: ["Yummy cookie.", "Round cookie.", "Brown cookie.", "Crunchy cookie.", "Sweet cookie.", "Little cookie."],
          sentences: ["More, please.", "Cookie, please.", "I want a cookie.", "One cookie.", "Take a bite.", "Share the cookie."]
        },
        animation: "bounce"
      },
      {
        id: "orange",
        label: "Orange",
        emoji: "🍊",
        color: "#ef9b3f",
        hotspot: { x: 27, y: 31, width: 12, height: 15 },
        fallbackText: {
          word: "Orange.",
          phrase: "Juicy orange.",
          sentence: "Peel the orange.",
          phrases: ["Juicy orange.", "Round orange.", "Sweet orange.", "Bright orange.", "Fresh orange.", "Little orange."],
          sentences: ["Peel the orange.", "I like oranges.", "Smell the orange.", "Try the orange.", "The orange is juicy.", "Orange, please."]
        },
        animation: "bounce"
      },
      {
        id: "bread",
        label: "Bread",
        emoji: "🍞",
        color: "#d5a66a",
        hotspot: { x: 51, y: 30, width: 15, height: 14 },
        fallbackText: {
          word: "Bread.",
          phrase: "Soft bread.",
          sentence: "I like bread.",
          phrases: ["Soft bread.", "Warm bread.", "Fresh bread.", "Little bread.", "Yummy bread.", "Brown bread."],
          sentences: ["I like bread.", "Bread, please.", "Take a bite.", "Smell the bread.", "The bread is soft.", "Try the bread."]
        },
        animation: "pulse"
      },
      {
        id: "cheese",
        label: "Cheese",
        emoji: "🧀",
        color: "#f2c84b",
        hotspot: { x: 87, y: 34, width: 13, height: 15 },
        fallbackText: {
          word: "Cheese.",
          phrase: "Yellow cheese.",
          sentence: "I like cheese.",
          phrases: ["Yellow cheese.", "Soft cheese.", "Little cheese.", "Yummy cheese.", "Fresh cheese.", "A piece of cheese."],
          sentences: ["I like cheese.", "Cheese, please.", "Try the cheese.", "Take a bite.", "The cheese is soft.", "Share the cheese."]
        },
        animation: "wiggle"
      },
      {
        id: "strawberry",
        label: "Strawberry",
        emoji: "🍓",
        color: "#e45b68",
        hotspot: { x: 20, y: 28, width: 12, height: 14 },
        fallbackText: {
          word: "Strawberry.",
          phrase: "Red strawberry.",
          sentence: "I like strawberries.",
          phrases: ["Red strawberry.", "Sweet strawberry.", "Little strawberry.", "Fresh strawberry.", "Juicy strawberry.", "Yummy strawberry."],
          sentences: ["I like strawberries.", "Strawberry, please.", "Take a bite.", "Smell the strawberry.", "Try the strawberry.", "The strawberry is sweet."]
        },
        animation: "bounce"
      },
      {
        id: "egg",
        label: "Egg",
        emoji: "🥚",
        color: "#f0dfb2",
        hotspot: { x: 40, y: 30, width: 12, height: 15 },
        fallbackText: {
          word: "Egg.",
          phrase: "Little egg.",
          sentence: "Peel the egg.",
          phrases: ["Little egg.", "Warm egg.", "White egg.", "Round egg.", "Yummy egg.", "Soft egg."],
          sentences: ["Peel the egg.", "I like eggs.", "Egg, please.", "Take a bite.", "The egg is warm.", "Try the egg."]
        },
        animation: "pulse"
      },
      {
        id: "yogurt",
        label: "Yogurt",
        emoji: "🥣",
        color: "#d9c4e8",
        hotspot: { x: 62, y: 31, width: 13, height: 14 },
        fallbackText: {
          word: "Yogurt.",
          phrase: "Creamy yogurt.",
          sentence: "Scoop the yogurt.",
          phrases: ["Creamy yogurt.", "Cold yogurt.", "Sweet yogurt.", "Fresh yogurt.", "Little yogurt.", "Yummy yogurt."],
          sentences: ["Scoop the yogurt.", "I like yogurt.", "Yogurt, please.", "One more spoon.", "Try the yogurt.", "The yogurt is cold."]
        },
        animation: "wiggle"
      },
      {
        id: "grapes",
        label: "Grapes",
        emoji: "🍇",
        color: "#8d6bb3",
        hotspot: { x: 84, y: 30, width: 12, height: 15 },
        fallbackText: {
          word: "Grapes.",
          phrase: "Purple grapes.",
          sentence: "Pick one grape.",
          phrases: ["Purple grapes.", "Sweet grapes.", "Round grapes.", "Fresh grapes.", "Little grapes.", "Juicy grapes."],
          sentences: ["Pick one grape.", "I like grapes.", "Grapes, please.", "Try the grapes.", "The grapes are sweet.", "Share the grapes."]
        },
        animation: "bounce"
      }
    ],
    prompts: [
      { id: "find-apple", targetItemId: "apple", fallbackText: "Find the apple.", difficulty: 1 },
      { id: "find-banana", targetItemId: "banana", fallbackText: "Touch the banana.", difficulty: 1 },
      { id: "find-milk", targetItemId: "milk", fallbackText: "Find the milk.", difficulty: 2 },
      { id: "find-water", targetItemId: "water", fallbackText: "Touch the water.", difficulty: 2 },
      { id: "find-cookie", targetItemId: "cookie", fallbackText: "Find the cookie.", difficulty: 1 },
      { id: "find-orange", targetItemId: "orange", fallbackText: "Find the orange.", difficulty: 1 },
      { id: "find-bread", targetItemId: "bread", fallbackText: "Touch the bread.", difficulty: 2 },
      { id: "find-cheese", targetItemId: "cheese", fallbackText: "Find the cheese.", difficulty: 2 },
      { id: "find-strawberry", targetItemId: "strawberry", fallbackText: "Find the strawberry.", difficulty: 1 },
      { id: "find-egg", targetItemId: "egg", fallbackText: "Touch the egg.", difficulty: 1 },
      { id: "find-yogurt", targetItemId: "yogurt", fallbackText: "Find the yogurt.", difficulty: 2 },
      { id: "find-grapes", targetItemId: "grapes", fallbackText: "Touch the grapes.", difficulty: 2 }
    ],
    phrases: [
      { id: "more-please", text: "More, please.", parentHintZh: "吃点心时可以说：More, please." },
      { id: "milk-please", text: "Milk, please.", parentHintZh: "拿牛奶时示范：Milk, please." },
      { id: "water-please", text: "Water, please.", parentHintZh: "喝水前示范：Water, please." },
      { id: "i-want-apple", text: "I want an apple.", parentHintZh: "拿苹果时慢慢说：I want an apple." },
      { id: "take-a-bite", text: "Take a bite.", parentHintZh: "吃一小口前示范：Take a bite." },
      { id: "yummy-cookie", text: "Yummy cookie.", parentHintZh: "吃饼干时做表情说：Yummy cookie." },
      { id: "apple-or-banana", text: "Apple or banana?", parentHintZh: "让孩子二选一，点哪个都可以。" },
      { id: "all-done", text: "All done.", parentHintZh: "结束点心时说：All done." }
    ],
    playActivities: [
      {
        id: "snack-give-me",
        title: "Give Me",
        promptEn: "Give me milk.",
        parentScriptZh: "家长伸手说 Give me milk，孩子可以点 milk 或把真实杯子递过来。",
        actionZh: "点 milk 后，家长说 Thank you.",
        relatedItemIds: ["milk"]
      },
      {
        id: "snack-yummy",
        title: "Yummy Face",
        promptEn: "Yummy cookie.",
        parentScriptZh: "家长做夸张但温和的好吃表情，说 Yummy cookie。",
        actionZh: "孩子点 cookie 后，一起做好吃表情。",
        relatedItemIds: ["cookie"]
      },
      {
        id: "snack-drink",
        title: "Pretend Drink",
        promptEn: "Drink water.",
        parentScriptZh: "家长拿真实水杯或假装杯子，说 Drink water。",
        actionZh: "孩子点 water 后，一起假装喝一口。",
        relatedItemIds: ["water"]
      },
      {
        id: "snack-pick",
        title: "Pick One",
        promptEn: "Apple or banana?",
        parentScriptZh: "家长问 Apple or banana? 孩子点任意一个都可以。",
        actionZh: "家长跟随孩子选择，说 Apple! 或 Banana!",
        relatedItemIds: ["apple", "banana"]
      },
      {
        id: "snack-share",
        title: "Share Bite",
        promptEn: "Share the cookie.",
        parentScriptZh: "家长把饼干递近一点，说 Share the cookie。",
        actionZh: "孩子点 cookie 后，家长示范分享动作。",
        relatedItemIds: ["cookie"]
      },
      {
        id: "snack-smell",
        title: "Smell It",
        promptEn: "Smell the apple.",
        parentScriptZh: "家长拿真实苹果或假装苹果，说 Smell the apple。",
        actionZh: "孩子点 apple 后，一起闻一闻。",
        relatedItemIds: ["apple"]
      },
      {
        id: "snack-more-please",
        title: "More Please",
        promptEn: "More, please.",
        parentScriptZh: "家长把点心或玩具拿近一点，慢慢说 More, please。",
        actionZh: "孩子可以点任意喜欢的食物，或用手势表示还要。",
        relatedItemIds: ["milk", "cookie"]
      },
      {
        id: "snack-water-please",
        title: "Water Break",
        promptEn: "Water, please.",
        parentScriptZh: "家长拿杯子或假装杯子，问 Water? 然后示范 Water, please。",
        actionZh: "孩子点 water 后，一起做喝水动作。",
        relatedItemIds: ["water"]
      },
      {
        id: "snack-choice",
        title: "Two Choices",
        promptEn: "Apple or banana?",
        parentScriptZh: "家长把两个选择放在屏幕或桌面上，问 Apple or banana?",
        actionZh: "孩子点哪个，家长就重复哪个词并回应选择。",
        relatedItemIds: ["apple", "banana"]
      },
      {
        id: "snack-all-done",
        title: "All Done",
        promptEn: "All done.",
        parentScriptZh: "家长轻轻把手打开，说 All done。",
        actionZh: "适合结束游戏、吃完点心或收走道具时使用。",
        relatedItemIds: ["apple", "cookie"]
      }
    ]
  },
  {
    id: "toy-room",
    title: "Toy Room",
    subtitle: "Find and play.",
    subtitleZh: "找一找，玩一玩。",
    themeColor: "#4f9d69",
    background: "toy",
    items: [
      {
        id: "ball",
        label: "Ball",
        emoji: "⚽",
        color: "#3f7cac",
        hotspot: { x: 18, y: 62, width: 15, height: 15 },
        fallbackText: {
          word: "Ball.",
          phrase: "Big ball.",
          sentence: "Roll the ball.",
          phrases: ["Big ball.", "Round ball.", "Black and white ball.", "Bouncy ball.", "Fast ball.", "Little ball."],
          sentences: ["Roll the ball.", "Kick the ball.", "Find the ball.", "Ball, please.", "Catch the ball.", "The ball is round."]
        },
        animation: "bounce"
      },
      {
        id: "car",
        label: "Car",
        emoji: "🚗",
        color: "#e36a5c",
        hotspot: { x: 39, y: 66, width: 18, height: 13 },
        fallbackText: {
          word: "Car.",
          phrase: "Red car.",
          sentence: "Go, car!",
          phrases: ["Red car.", "Little car.", "Fast car.", "Toy car.", "Tiny car.", "Happy car."],
          sentences: ["Go, car!", "Push the car.", "Car goes beep.", "I see a car.", "Drive the car.", "Stop the car."]
        },
        animation: "wiggle"
      },
      {
        id: "blocks",
        label: "Blocks",
        emoji: "🧱",
        color: "#f6c65b",
        hotspot: { x: 58, y: 54, width: 16, height: 20 },
        fallbackText: {
          word: "Blocks.",
          phrase: "Color blocks.",
          sentence: "Put it in.",
          phrases: ["Color blocks.", "Wooden blocks.", "Big blocks.", "Little blocks.", "Blue block.", "Yellow block."],
          sentences: ["Put it in.", "Build up.", "Stack the blocks.", "Blocks up high.", "Knock them down.", "Make a tower."]
        },
        animation: "pulse"
      },
      {
        id: "teddy",
        label: "Teddy",
        emoji: "🧸",
        color: "#c98548",
        hotspot: { x: 75, y: 44, width: 15, height: 24 },
        fallbackText: {
          word: "Teddy.",
          phrase: "Soft teddy.",
          sentence: "Hug teddy.",
          phrases: ["Soft teddy.", "Brown teddy.", "Little teddy.", "Sleepy teddy.", "Happy teddy.", "Warm teddy."],
          sentences: ["Hug teddy.", "Good night, teddy.", "Teddy is soft.", "I love teddy.", "Pat the teddy.", "Teddy says hello."]
        },
        animation: "bounce"
      },
      {
        id: "train",
        label: "Train",
        emoji: "🚂",
        color: "#6a7fd1",
        hotspot: { x: 32, y: 42, width: 18, height: 14 },
        fallbackText: {
          word: "Train.",
          phrase: "Little train.",
          sentence: "Choo choo train.",
          phrases: ["Little train.", "Blue train.", "Toy train.", "Long train.", "Fast train.", "Happy train."],
          sentences: ["Choo choo train.", "Train goes fast.", "Push the train.", "I see a train.", "Train goes around.", "Stop the train."]
        },
        animation: "wiggle"
      },
      {
        id: "book",
        label: "Book",
        emoji: "📘",
        color: "#4f79bd",
        hotspot: { x: 51, y: 28, width: 14, height: 17 },
        fallbackText: {
          word: "Book.",
          phrase: "Little book.",
          sentence: "Open the book.",
          phrases: ["Little book.", "Blue book.", "Story book.", "New book.", "Big book.", "Favorite book."],
          sentences: ["Open the book.", "Turn the page.", "Let's read.", "Close the book.", "I like this story.", "Read with me."]
        },
        animation: "pulse"
      },
      {
        id: "robot",
        label: "Robot",
        emoji: "🤖",
        color: "#8a9baa",
        hotspot: { x: 88, y: 62, width: 13, height: 20 },
        fallbackText: {
          word: "Robot.",
          phrase: "Shiny robot.",
          sentence: "Hello, robot.",
          phrases: ["Shiny robot.", "Little robot.", "Silver robot.", "Funny robot.", "Dancing robot.", "Happy robot."],
          sentences: ["Hello, robot.", "Robot can dance.", "Walk like a robot.", "Beep beep robot.", "Turn around.", "Robot says hello."]
        },
        animation: "wiggle"
      },
      {
        id: "drum",
        label: "Drum",
        emoji: "🥁",
        color: "#df6a63",
        hotspot: { x: 65, y: 76, width: 15, height: 17 },
        fallbackText: {
          word: "Drum.",
          phrase: "Loud drum.",
          sentence: "Tap the drum.",
          phrases: ["Loud drum.", "Red drum.", "Round drum.", "Little drum.", "Music drum.", "Happy drum."],
          sentences: ["Tap the drum.", "Boom boom boom.", "Play it softly.", "Make some music.", "I can play.", "Listen to the drum."]
        },
        animation: "bounce"
      },
      {
        id: "kite",
        label: "Kite",
        emoji: "🪁",
        color: "#58a7c6",
        hotspot: { x: 18, y: 30, width: 13, height: 16 },
        fallbackText: {
          word: "Kite.",
          phrase: "Colorful kite.",
          sentence: "Fly the kite.",
          phrases: ["Colorful kite.", "Little kite.", "Blue kite.", "Flying kite.", "High kite.", "Happy kite."],
          sentences: ["Fly the kite.", "Hold the string.", "The kite goes up.", "Run with the kite.", "I like this kite.", "Look at the kite."]
        },
        animation: "wiggle"
      },
      {
        id: "puzzle",
        label: "Puzzle",
        emoji: "🧩",
        color: "#e6a54d",
        hotspot: { x: 40, y: 30, width: 13, height: 15 },
        fallbackText: {
          word: "Puzzle.",
          phrase: "Little puzzle.",
          sentence: "Find the piece.",
          phrases: ["Little puzzle.", "Color puzzle.", "Fun puzzle.", "New puzzle.", "Big puzzle.", "Happy puzzle."],
          sentences: ["Find the piece.", "Put it here.", "The piece fits.", "Let's do the puzzle.", "One more piece.", "Finish the puzzle."]
        },
        animation: "pulse"
      },
      {
        id: "doll",
        label: "Doll",
        emoji: "🪆",
        color: "#d97a88",
        hotspot: { x: 63, y: 31, width: 13, height: 17 },
        fallbackText: {
          word: "Doll.",
          phrase: "Little doll.",
          sentence: "Hug the doll.",
          phrases: ["Little doll.", "Pretty doll.", "Sleepy doll.", "Happy doll.", "Soft doll.", "Toy doll."],
          sentences: ["Hug the doll.", "Hello, doll.", "Good night, doll.", "The doll is sleepy.", "I like my doll.", "Pat the doll."]
        },
        animation: "bounce"
      },
      {
        id: "plane",
        label: "Plane",
        emoji: "✈️",
        color: "#6d9fd1",
        hotspot: { x: 85, y: 30, width: 14, height: 14 },
        fallbackText: {
          word: "Plane.",
          phrase: "Little plane.",
          sentence: "Fly the plane.",
          phrases: ["Little plane.", "Blue plane.", "Fast plane.", "Toy plane.", "Flying plane.", "High plane."],
          sentences: ["Fly the plane.", "The plane goes up.", "Zoom through the sky.", "The plane lands.", "I see a plane.", "Turn the plane around."]
        },
        animation: "wiggle"
      }
    ],
    prompts: [
      { id: "find-ball", targetItemId: "ball", fallbackText: "Find the ball.", difficulty: 1 },
      { id: "find-car", targetItemId: "car", fallbackText: "Touch the car.", difficulty: 1 },
      { id: "find-blocks", targetItemId: "blocks", fallbackText: "Find the blocks.", difficulty: 2 },
      { id: "find-teddy", targetItemId: "teddy", fallbackText: "Find teddy.", difficulty: 2 },
      { id: "find-train", targetItemId: "train", fallbackText: "Touch the train.", difficulty: 1 },
      { id: "find-book", targetItemId: "book", fallbackText: "Find the book.", difficulty: 1 },
      { id: "find-robot", targetItemId: "robot", fallbackText: "Touch the robot.", difficulty: 2 },
      { id: "find-drum", targetItemId: "drum", fallbackText: "Find the drum.", difficulty: 2 },
      { id: "find-kite", targetItemId: "kite", fallbackText: "Find the kite.", difficulty: 1 },
      { id: "find-puzzle", targetItemId: "puzzle", fallbackText: "Touch the puzzle.", difficulty: 2 },
      { id: "find-doll", targetItemId: "doll", fallbackText: "Find the doll.", difficulty: 1 },
      { id: "find-plane", targetItemId: "plane", fallbackText: "Touch the plane.", difficulty: 2 }
    ],
    phrases: [
      { id: "roll-ball", text: "Roll the ball.", parentHintZh: "拿真实球一起说：Roll the ball." },
      { id: "put-it-in", text: "Put it in.", parentHintZh: "收玩具时可以说：Put it in." },
      { id: "go-car", text: "Go, car!", parentHintZh: "推小车时说：Go, car!" },
      { id: "hug-teddy", text: "Hug teddy.", parentHintZh: "抱毛绒玩具时说：Hug teddy." },
      { id: "build-up", text: "Build up.", parentHintZh: "搭积木时说：Build up." },
      { id: "choo-choo", text: "Choo choo train.", parentHintZh: "推火车时说：Choo choo train." },
      { id: "stop-car", text: "Stop the car.", parentHintZh: "让小车停下来说：Stop the car." },
      { id: "good-night-teddy", text: "Good night, teddy.", parentHintZh: "睡前抱玩具时说：Good night, teddy." }
    ],
    playActivities: [
      {
        id: "toy-roll",
        title: "Roll It",
        promptEn: "Roll the ball.",
        parentScriptZh: "家长拿真实球滚一下，说 Roll the ball。",
        actionZh: "孩子点 ball 后，家长把球滚给孩子。",
        relatedItemIds: ["ball"]
      },
      {
        id: "toy-drive",
        title: "Drive Car",
        promptEn: "Go, car!",
        parentScriptZh: "家长用手在桌面推小车，说 Go, car!",
        actionZh: "孩子点 car 后，一起推车。",
        relatedItemIds: ["car"]
      },
      {
        id: "toy-build",
        title: "Build Up",
        promptEn: "Blocks up.",
        parentScriptZh: "家长叠两块积木，说 Blocks up。",
        actionZh: "孩子点 blocks 后，家长示范叠高。",
        relatedItemIds: ["blocks"]
      },
      {
        id: "toy-hug",
        title: "Soft Hug",
        promptEn: "Hug teddy.",
        parentScriptZh: "家长抱一下毛绒玩具，说 Hug teddy。",
        actionZh: "孩子点 teddy 后，可以抱真实玩具或抱家长。",
        relatedItemIds: ["teddy"]
      },
      {
        id: "toy-train",
        title: "Train Track",
        promptEn: "Choo choo train.",
        parentScriptZh: "家长用手画一条轨道，说 Choo choo train。",
        actionZh: "孩子点 train 后，家长推火车绕一圈。",
        relatedItemIds: ["train"]
      },
      {
        id: "toy-clean",
        title: "Clean Up",
        promptEn: "Put it in.",
        parentScriptZh: "家长拿盒子说 Put it in。",
        actionZh: "孩子点 blocks 或 car 后，把一个真实玩具放进盒子。",
        relatedItemIds: ["blocks", "car"]
      },
      {
        id: "toy-roll-ball",
        title: "Back and Forth",
        promptEn: "Roll the ball.",
        parentScriptZh: "家长把球滚过去，再伸手等孩子滚回来，说 Roll the ball。",
        actionZh: "没有真实球时，也可以点 ball 后用手在桌面画滚动路线。",
        relatedItemIds: ["ball"]
      },
      {
        id: "toy-put-it-in",
        title: "Put It In",
        promptEn: "Put it in.",
        parentScriptZh: "家长拿盒子、篮子或用手围出一个圈，说 Put it in。",
        actionZh: "孩子点玩具后，把真实玩具放进去，或假装放进去。",
        relatedItemIds: ["blocks", "car"]
      },
      {
        id: "toy-go-car",
        title: "Go and Stop",
        promptEn: "Go, car!",
        parentScriptZh: "家长推小车或用手当小车，说 Go, car!",
        actionZh: "停下时补一句 Stop the car，让孩子听到动作变化。",
        relatedItemIds: ["car"]
      },
      {
        id: "toy-good-night",
        title: "Good Night",
        promptEn: "Good night, teddy.",
        parentScriptZh: "家长抱 teddy 或抱枕头，轻声说 Good night, teddy。",
        actionZh: "孩子点 teddy 后，一起挥手或轻拍玩具。",
        relatedItemIds: ["teddy"]
      }
    ]
  }
];

export const scenes: SceneDefinition[] = [...coreScenes, ...additionalWordBookScenes];

export const getScene = (id: string) => scenes.find((scene) => scene.id === id) ?? scenes[0];
