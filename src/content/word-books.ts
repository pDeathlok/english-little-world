import type { SceneDefinition, SceneId } from "../types/content";
import { getItemImageSrc } from "../lib/item-assets";

interface WordEntry {
  id: string;
  label: string;
  zh: string;
  emoji: string;
}

type ExpressionKind = "body" | "clothes" | "bath" | "animal" | "park" | "vehicle" | "home" | "bedtime";

interface WordBookSpec {
  id: SceneId;
  title: string;
  subtitle: string;
  subtitleZh: string;
  homeDescription: string;
  themeColor: string;
  background: string;
  coverEmoji: string;
  kind: ExpressionKind;
  words: WordEntry[];
}

type ExpressionPair = [string, string];

const distinctiveExpressions: Record<ExpressionKind, Record<string, ExpressionPair[]>> = {
  body: {
    head: [["My head is up high.", "我的头在最上面。"], ["Nod your head.", "点点头。"], ["Shake your head gently.", "轻轻摇摇头。"]],
    hair: [["My hair feels soft.", "我的头发软软的。"], ["Brush your hair.", "梳一梳头发。"], ["The wind moves my hair.", "风吹动了我的头发。"]],
    eyes: [["Two bright eyes.", "两只明亮的眼睛。"], ["Blink your eyes.", "眨眨眼睛。"], ["I can see you.", "我能看见你。"]],
    ears: [["I have two ears.", "我有两只耳朵。"], ["Listen with your ears.", "用耳朵听一听。"], ["I hear a little sound.", "我听到一个小声音。"]],
    nose: [["One little nose.", "一个小鼻子。"], ["Wiggle your nose.", "动动鼻子。"], ["Smell the flower.", "闻一闻花香。"]],
    mouth: [["Open your mouth wide.", "把嘴巴张大。"], ["Give me a big smile.", "给我一个大大的微笑。"], ["My mouth can say hello.", "我的嘴巴会说你好。"]],
    hands: [["Two helpful hands.", "两只能干的小手。"], ["Clap your hands.", "拍拍手。"], ["Wave hello with your hand.", "挥挥手说你好。"]],
    fingers: [["Ten little fingers.", "十根小手指。"], ["Wiggle your fingers.", "动动手指。"], ["Count your fingers with me.", "和我一起数手指。"]],
    tummy: [["My tummy is round.", "我的肚子圆圆的。"], ["Pat your tummy gently.", "轻轻拍拍肚子。"], ["My tummy says rumble, rumble.", "我的肚子咕噜咕噜叫。"]],
    knees: [["Bendy little knees.", "会弯曲的小膝盖。"], ["Bend your knees.", "弯弯膝盖。"], ["Knees help me jump.", "膝盖帮我跳起来。"]],
    feet: [["Two busy feet.", "两只忙碌的小脚。"], ["Stomp your feet.", "跺跺脚。"], ["My feet can walk and run.", "我的脚会走也会跑。"]],
    toes: [["Ten tiny toes.", "十个小脚趾。"], ["Wiggle your toes.", "动动脚趾。"], ["My toes hide in my socks.", "我的脚趾藏在袜子里。"]]
  },
  clothes: {
    shirt: [["A soft blue shirt.", "一件柔软的蓝衬衫。"], ["Put on your shirt.", "穿上衬衫。"], ["My shirt has two sleeves.", "我的衬衫有两只袖子。"]],
    pants: [["A pair of comfy pants.", "一条舒服的裤子。"], ["Pull up your pants.", "把裤子提起来。"], ["One leg goes in each side.", "两条腿分别穿进去。"]],
    dress: [["A twirly little dress.", "一条会转圈的小裙子。"], ["Put on the dress.", "穿上裙子。"], ["The dress swishes when I spin.", "我转圈时裙摆轻轻摆动。"]],
    socks: [["A matching pair of socks.", "一双配对的袜子。"], ["Pull on your socks.", "穿上袜子。"], ["One sock for each foot.", "每只脚穿一只袜子。"]],
    shoes: [["Two sturdy shoes.", "两只结实的鞋子。"], ["Step into your shoes.", "把脚伸进鞋子里。"], ["My shoes are ready to go.", "我的鞋子准备出发了。"]],
    hat: [["A hat for my head.", "一顶戴在头上的帽子。"], ["Put on your hat.", "戴上帽子。"], ["The hat keeps the sun away.", "帽子帮我遮太阳。"]],
    coat: [["A warm winter coat.", "一件暖和的冬外套。"], ["Put on your coat.", "穿上外套。"], ["My coat keeps me cozy.", "外套让我暖暖的。"]],
    scarf: [["A long, cozy scarf.", "一条长长的暖围巾。"], ["Wrap the scarf around.", "把围巾围起来。"], ["The scarf keeps my neck warm.", "围巾让我的脖子暖暖的。"]],
    pocket: [["A little hidden pocket.", "一个藏东西的小口袋。"], ["Put your hand in the pocket.", "把手伸进口袋。"], ["I found a tiny treasure inside.", "我在里面找到一个小宝贝。"]],
    button: [["A small round button.", "一颗圆圆的小纽扣。"], ["Button up your shirt.", "扣好衬衫。"], ["Push the button through the hole.", "把纽扣穿过扣眼。"]],
    zipper: [["A shiny little zipper.", "一条亮亮的小拉链。"], ["Zip it up.", "把拉链拉上。"], ["Pull the zipper down.", "把拉链拉下来。"]],
    bag: [["A bag for my things.", "一个装东西的包。"], ["Pack your bag.", "收拾好你的包。"], ["Carry the bag on your back.", "把包背在背上。"]]
  },
  bath: {
    bath: [["A warm, bubbly bath.", "一个暖暖的泡泡浴。"], ["Climb into the bath carefully.", "小心地进入浴缸。"], ["Splash, splash, bath time!", "哗啦哗啦，洗澡啦！"]],
    water: [["Warm, clear water.", "温暖清澈的水。"], ["Splash the water gently.", "轻轻拍一拍水。"], ["The water goes drip, drip.", "水滴答滴答地落下。"]],
    soap: [["Slippery little soap.", "滑溜溜的小香皂。"], ["Rub the soap in your hands.", "在手里搓一搓香皂。"], ["Soap makes us clean.", "香皂把我们洗干净。"]],
    bubbles: [["Shiny floating bubbles.", "亮晶晶飘起来的泡泡。"], ["Pop a bubble.", "戳破一个泡泡。"], ["The bubbles float up high.", "泡泡飘得高高的。"]],
    shampoo: [["A bottle of shampoo.", "一瓶洗发水。"], ["Wash your hair with shampoo.", "用洗发水洗头发。"], ["Make a foamy shampoo hat.", "做一顶泡沫帽子。"]],
    towel: [["A warm, fluffy towel.", "一条暖和蓬松的毛巾。"], ["Dry off with the towel.", "用毛巾擦干。"], ["Wrap up nice and warm.", "暖暖地裹起来。"]],
    brush: [["A little bath brush.", "一把小浴刷。"], ["Scrub, scrub, scrub.", "刷呀刷呀刷。"], ["The soft brush tickles.", "软刷子痒痒的。"]],
    cup: [["A small rinsing cup.", "一个漱洗用的小杯子。"], ["Scoop up some water.", "舀起一点水。"], ["Pour the water slowly.", "慢慢把水倒出来。"]],
    duck: [["A yellow rubber duck.", "一只黄色橡皮鸭。"], ["Squeeze the little duck.", "捏一捏小鸭子。"], ["Quack, quack in the bath!", "嘎嘎，浴缸里的小鸭子！"]],
    sponge: [["A soft, squishy sponge.", "一块柔软的海绵。"], ["Squeeze the sponge.", "挤一挤海绵。"], ["The sponge drinks up water.", "海绵吸满了水。"]],
    toothbrush: [["My little toothbrush.", "我的小牙刷。"], ["Brush up and down.", "上下刷一刷。"], ["Brush every tiny tooth.", "每颗小牙齿都要刷。"]],
    toothpaste: [["A tiny dot of toothpaste.", "一点点牙膏。"], ["Squeeze it onto the brush.", "把牙膏挤到牙刷上。"], ["The toothpaste tastes minty.", "牙膏有清凉的薄荷味。"]]
  },
  animal: {
    cat: [["A soft, sleepy cat.", "一只软软的困猫咪。"], ["The cat stretches its paws.", "小猫伸伸爪子。"], ["Meow, meow says the cat.", "小猫喵喵叫。"]],
    dog: [["A happy little dog.", "一只开心的小狗。"], ["The dog wags its tail.", "小狗摇摇尾巴。"], ["Woof, woof! Let's play.", "汪汪！一起玩吧。"]],
    rabbit: [["A fluffy white rabbit.", "一只毛茸茸的白兔。"], ["The rabbit hops away.", "小兔子蹦蹦跳跳。"], ["Its long ears stand up.", "它的长耳朵竖起来了。"]],
    bird: [["A tiny singing bird.", "一只会唱歌的小鸟。"], ["The bird flaps its wings.", "小鸟拍拍翅膀。"], ["Tweet, tweet in the tree.", "小鸟在树上啾啾叫。"]],
    fish: [["A shiny little fish.", "一条亮晶晶的小鱼。"], ["The fish swishes its tail.", "小鱼摆摆尾巴。"], ["It swims under the water.", "它在水下游来游去。"]],
    duck: [["A little yellow duck.", "一只黄色小鸭子。"], ["The duck waddles along.", "小鸭子摇摇摆摆地走。"], ["Quack, quack by the pond.", "小鸭子在池塘边嘎嘎叫。"]],
    cow: [["A black-and-white cow.", "一头黑白花奶牛。"], ["The cow munches green grass.", "奶牛嚼着青草。"], ["Moo, moo says the cow.", "奶牛哞哞叫。"]],
    pig: [["A round pink pig.", "一只圆圆的粉色小猪。"], ["The pig rolls in the mud.", "小猪在泥巴里打滚。"], ["Oink, oink, little pig.", "哼哼，小猪叫。"]],
    sheep: [["A woolly white sheep.", "一只白白的绵羊。"], ["The sheep follows the flock.", "绵羊跟着羊群走。"], ["Baa, baa says the sheep.", "绵羊咩咩叫。"]],
    horse: [["A strong brown horse.", "一匹强壮的棕色马。"], ["The horse gallops fast.", "马儿飞快地奔跑。"], ["Clip-clop go its hooves.", "马蹄嗒嗒响。"]],
    frog: [["A small green frog.", "一只绿色小青蛙。"], ["The frog jumps by the pond.", "青蛙在池塘边跳。"], ["Ribbit, ribbit! Hop with me.", "呱呱！和我一起跳。"]],
    butterfly: [["A colorful butterfly.", "一只彩色蝴蝶。"], ["The butterfly opens its wings.", "蝴蝶展开翅膀。"], ["It dances above the flowers.", "它在花朵上方飞舞。"]]
  },
  park: {
    slide: [["A tall, shiny slide.", "一个高高亮亮的滑梯。"], ["Climb up the steps.", "爬上台阶。"], ["Whee! Slide all the way down.", "哇！一路滑下来。"]],
    swing: [["A swing under the tree.", "树下有一个秋千。"], ["Hold on with both hands.", "两只手抓紧。"], ["Swing up to the sky.", "荡到高高的天空。"]],
    tree: [["A big, shady tree.", "一棵可以遮阴的大树。"], ["Touch the rough tree trunk.", "摸摸粗糙的树干。"], ["The leaves dance in the wind.", "树叶在风中跳舞。"]],
    flower: [["A bright yellow flower.", "一朵明亮的黄花。"], ["Smell the flower gently.", "轻轻闻一闻花香。"], ["A bee visits the flower.", "一只蜜蜂来拜访花朵。"]],
    grass: [["Soft green grass.", "柔软的绿色草地。"], ["Walk barefoot on the grass.", "光脚走在草地上。"], ["The grass tickles my toes.", "青草挠得脚趾痒痒的。"]],
    bench: [["A quiet wooden bench.", "一张安静的木长椅。"], ["Sit down and take a rest.", "坐下来休息一下。"], ["There is room for us both.", "这里够我们一起坐。"]],
    ball: [["A bouncy park ball.", "一个会弹跳的公园球。"], ["Kick the ball to me.", "把球踢给我。"], ["Catch it with both hands.", "用两只手接住它。"]],
    bike: [["A little red bike.", "一辆红色小自行车。"], ["Pedal the bike slowly.", "慢慢踩自行车。"], ["Ring the bell—ding ding!", "按响车铃——叮叮！"]],
    kite: [["A kite with a long tail.", "一只长尾巴风筝。"], ["Hold the string tightly.", "紧紧握住风筝线。"], ["The kite dances in the wind.", "风筝在风里跳舞。"]],
    bird: [["A bird on the branch.", "一只站在树枝上的鸟。"], ["Listen to the bird sing.", "听听小鸟唱歌。"], ["It flies across the park.", "它飞过了公园。"]],
    puddle: [["A shiny rain puddle.", "一个亮晶晶的雨水坑。"], ["Jump over the puddle.", "跳过水坑。"], ["Splash! My boots get wet.", "哗啦！我的雨靴湿了。"]],
    cloud: [["A fluffy white cloud.", "一朵蓬松的白云。"], ["Watch the cloud drift by.", "看着云朵慢慢飘过。"], ["What shape can you see?", "你看到了什么形状？"]]
  },
  vehicle: {
    car: [["A small red car.", "一辆红色小汽车。"], ["Buckle up before we go.", "出发前系好安全带。"], ["Beep beep! The car is ready.", "滴滴！小汽车准备好了。"]],
    bus: [["A big city bus.", "一辆大大的城市公交车。"], ["Step onto the bus.", "走上公交车。"], ["The bus stops for passengers.", "公交车停车接乘客。"]],
    train: [["A long, fast train.", "一列长长的快火车。"], ["All aboard the train!", "大家上火车！"], ["Choo choo along the track.", "火车沿着轨道呜呜前进。"]],
    plane: [["A plane with wide wings.", "一架有宽大翅膀的飞机。"], ["The plane takes off.", "飞机起飞了。"], ["Zoom! We are above the clouds.", "嗖！我们飞到云朵上面了。"]],
    boat: [["A little sailboat.", "一艘小帆船。"], ["The boat rocks on the water.", "小船在水上轻轻摇晃。"], ["Raise the sail and go.", "升起船帆，出发！"]],
    bike: [["A bike with two wheels.", "一辆有两个轮子的自行车。"], ["Put on your helmet first.", "先戴好头盔。"], ["Pedal, pedal down the path.", "踩呀踩，沿着小路前进。"]],
    truck: [["A strong delivery truck.", "一辆结实的送货卡车。"], ["Load the boxes on the truck.", "把箱子装上卡车。"], ["Rumble, rumble down the road.", "卡车轰隆轰隆开过马路。"]],
    taxi: [["A bright yellow taxi.", "一辆明黄色出租车。"], ["Wave for the taxi.", "挥手叫出租车。"], ["The taxi takes us home.", "出租车送我们回家。"]],
    scooter: [["A speedy little scooter.", "一辆轻快的小滑板车。"], ["Push off with one foot.", "用一只脚蹬地出发。"], ["Glide along nice and slow.", "慢慢地向前滑行。"]],
    subway: [["A fast city subway.", "一列快速的城市地铁。"], ["The subway runs underground.", "地铁在地下行驶。"], ["The subway doors open.", "地铁门打开了。"]],
    ambulance: [["An ambulance with flashing lights.", "一辆闪着灯的救护车。"], ["Make way for the ambulance.", "给救护车让路。"], ["Wee-woo! It is here to help.", "呜哇呜哇！它来帮助大家。"]],
    "fire-truck": [["A bright red fire truck.", "一辆鲜红的消防车。"], ["The ladder reaches up high.", "云梯升得高高的。"], ["Nee-naw! Firefighters are coming.", "呜哇！消防员赶来了。"]]
  },
  home: {
    door: [["A strong front door.", "一扇结实的大门。"], ["Open the door slowly.", "慢慢把门打开。"], ["Knock, knock! Who is there?", "咚咚！是谁呀？"]],
    window: [["A bright, sunny window.", "一扇洒满阳光的窗户。"], ["Look out of the window.", "向窗外看一看。"], ["Raindrops tap on the glass.", "雨滴敲着玻璃。"]],
    table: [["A sturdy family table.", "一张结实的家庭餐桌。"], ["Set the cups on the table.", "把杯子摆到桌上。"], ["We eat together here.", "我们在这里一起吃饭。"]],
    chair: [["A little wooden chair.", "一把小木椅。"], ["Pull out the chair.", "把椅子拉出来。"], ["Sit down with your feet below.", "坐好，把脚放下来。"]],
    sofa: [["A soft, cozy sofa.", "一个柔软舒服的沙发。"], ["Curl up on the sofa.", "蜷在沙发上休息。"], ["There is space for a cuddle.", "这里可以一起抱抱。"]],
    lamp: [["A warm bedside lamp.", "一盏温暖的小灯。"], ["Turn on the lamp.", "把灯打开。"], ["The lamp makes the room glow.", "小灯把房间照亮了。"]],
    clock: [["A round ticking clock.", "一个滴答作响的圆钟。"], ["Watch the clock hands move.", "看着钟表指针转动。"], ["Tick-tock, what time is it?", "滴答滴答，现在几点了？"]],
    cup: [["My favorite little cup.", "我最喜欢的小杯子。"], ["Hold the cup with two hands.", "用两只手拿好杯子。"], ["Take a careful sip.", "小心地喝一口。"]],
    plate: [["A clean round plate.", "一个干净的圆盘子。"], ["Put the snack on the plate.", "把点心放到盘子里。"], ["The plate goes on the table.", "盘子放在桌上。"]],
    spoon: [["A small silver spoon.", "一把银色小勺子。"], ["Scoop with the spoon.", "用勺子舀一舀。"], ["Stir it round and round.", "一圈一圈搅拌。"]],
    basket: [["A woven storage basket.", "一个编织收纳篮。"], ["Put the toys in the basket.", "把玩具放进篮子。"], ["The basket helps us tidy up.", "篮子帮助我们收拾整齐。"]],
    key: [["A tiny golden key.", "一把小小的金钥匙。"], ["Turn the key in the lock.", "把钥匙插进锁里转一转。"], ["Click! The door is unlocked.", "咔哒！门锁打开了。"]]
  },
  bedtime: {
    moon: [["A bright crescent moon.", "一弯明亮的月亮。"], ["Look at the moon outside.", "看看窗外的月亮。"], ["The moon watches over us.", "月亮静静守护着我们。"]],
    star: [["A tiny twinkling star.", "一颗闪烁的小星星。"], ["Count the stars in the sky.", "数一数天空中的星星。"], ["Twinkle, twinkle, little star.", "一闪一闪亮晶晶。"]],
    bed: [["A warm, cozy bed.", "一张温暖舒服的床。"], ["Climb into bed.", "爬到床上。"], ["The bed is ready for sleep.", "小床准备好睡觉了。"]],
    pillow: [["A soft, fluffy pillow.", "一个柔软蓬松的枕头。"], ["Rest your head on the pillow.", "把头靠在枕头上。"], ["Fluff the pillow before sleep.", "睡前拍拍枕头。"]],
    blanket: [["A warm, snuggly blanket.", "一条暖暖的毛毯。"], ["Pull the blanket up.", "把毯子拉上来。"], ["Tuck it under your chin.", "把它盖到下巴下面。"]],
    pajamas: [["My soft bedtime pajamas.", "我的柔软睡衣。"], ["Put on your pajamas.", "穿上睡衣。"], ["Pajamas mean it is sleep time.", "穿上睡衣就要睡觉啦。"]],
    slippers: [["A quiet pair of slippers.", "一双安静的小拖鞋。"], ["Slip your feet inside.", "把脚伸进拖鞋里。"], ["The slippers wait by the bed.", "拖鞋在床边等着。"]],
    lamp: [["A gentle night-light.", "一盏柔和的小夜灯。"], ["Dim the lamp down low.", "把灯调暗一点。"], ["The little light feels safe.", "小小的灯光让人安心。"]],
    book: [["A favorite bedtime book.", "一本最喜欢的睡前书。"], ["Turn one more page.", "再翻一页。"], ["Read the story softly.", "轻轻地读故事。"]],
    teddy: [["A sleepy teddy bear.", "一只困困的小熊。"], ["Hug teddy close.", "紧紧抱住小熊。"], ["Teddy is ready for bed.", "小熊准备睡觉了。"]],
    window: [["A quiet nighttime window.", "一扇安静的夜晚窗户。"], ["Close the curtains gently.", "轻轻拉上窗帘。"], ["The stars shine outside.", "星星在窗外闪亮。"]],
    night: [["A calm and quiet night.", "一个安静平和的夜晚。"], ["Listen to the nighttime hush.", "听听夜晚安静的声音。"], ["Good night, sleep tight.", "晚安，睡个好觉。"]]
  }
};

const palette = ["#e36a5c", "#f0ad4e", "#68a67d", "#5b91c7", "#9a78b5", "#d98291"];

const wordBookSpecs: WordBookSpec[] = [
  {
    id: "my-body",
    title: "My Body",
    subtitle: "Touch and move.",
    subtitleZh: "点一点，动一动。",
    homeDescription: "Body parts & simple actions",
    themeColor: "#ef9f8f",
    background: "body",
    coverEmoji: "👀",
    kind: "body",
    words: [
      ["head", "Head", "头", "🙂"],
      ["hair", "Hair", "头发", "💇"],
      ["eyes", "Eyes", "眼睛", "👀"],
      ["ears", "Ears", "耳朵", "👂"],
      ["nose", "Nose", "鼻子", "👃"],
      ["mouth", "Mouth", "嘴巴", "👄"],
      ["hands", "Hands", "手", "👐"],
      ["fingers", "Fingers", "手指", "🖐️"],
      ["tummy", "Tummy", "肚子", "🧍"],
      ["knees", "Knees", "膝盖", "🦵"],
      ["feet", "Feet", "脚", "🦶"],
      ["toes", "Toes", "脚趾", "👣"]
    ].map(toWord)
  },
  {
    id: "getting-dressed",
    title: "Getting Dressed",
    subtitle: "Pick and put on.",
    subtitleZh: "选一选，穿起来。",
    homeDescription: "Clothes & getting ready",
    themeColor: "#db8fb3",
    background: "dressed",
    coverEmoji: "👕",
    kind: "clothes",
    words: [
      ["shirt", "Shirt", "衬衫", "👕"],
      ["pants", "Pants", "裤子", "👖"],
      ["dress", "Dress", "裙子", "👗"],
      ["socks", "Socks", "袜子", "🧦"],
      ["shoes", "Shoes", "鞋子", "👟"],
      ["hat", "Hat", "帽子", "🧢"],
      ["coat", "Coat", "外套", "🧥"],
      ["scarf", "Scarf", "围巾", "🧣"],
      ["pocket", "Pocket", "口袋", "🪡"],
      ["button", "Button", "纽扣", "🔘"],
      ["zipper", "Zipper", "拉链", "🤐"],
      ["bag", "Bag", "包", "🎒"]
    ].map(toWord)
  },
  {
    id: "bath-time",
    title: "Bath Time",
    subtitle: "Wash and splash.",
    subtitleZh: "洗一洗，玩水花。",
    homeDescription: "Washing & clean-up words",
    themeColor: "#65b5cf",
    background: "bath",
    coverEmoji: "🛁",
    kind: "bath",
    words: [
      ["bath", "Bath", "浴缸", "🛁"],
      ["water", "Water", "水", "💧"],
      ["soap", "Soap", "香皂", "🧼"],
      ["bubbles", "Bubbles", "泡泡", "🫧"],
      ["shampoo", "Shampoo", "洗发水", "🧴"],
      ["towel", "Towel", "毛巾", "🧻"],
      ["brush", "Brush", "刷子", "🪥"],
      ["cup", "Cup", "杯子", "🥤"],
      ["duck", "Duck", "小鸭子", "🦆"],
      ["sponge", "Sponge", "海绵", "🧽"],
      ["toothbrush", "Toothbrush", "牙刷", "🪥"],
      ["toothpaste", "Toothpaste", "牙膏", "🧴"]
    ].map(toWord)
  },
  {
    id: "animal-friends",
    title: "Animal Friends",
    subtitle: "Meet and listen.",
    subtitleZh: "认识动物，听听声音。",
    homeDescription: "Animals, sounds & movement",
    themeColor: "#70ad70",
    background: "animals",
    coverEmoji: "🐰",
    kind: "animal",
    words: [
      ["cat", "Cat", "猫", "🐱"],
      ["dog", "Dog", "狗", "🐶"],
      ["rabbit", "Rabbit", "兔子", "🐰"],
      ["bird", "Bird", "小鸟", "🐦"],
      ["fish", "Fish", "鱼", "🐟"],
      ["duck", "Duck", "鸭子", "🦆"],
      ["cow", "Cow", "奶牛", "🐮"],
      ["pig", "Pig", "小猪", "🐷"],
      ["sheep", "Sheep", "绵羊", "🐑"],
      ["horse", "Horse", "马", "🐴"],
      ["frog", "Frog", "青蛙", "🐸"],
      ["butterfly", "Butterfly", "蝴蝶", "🦋"]
    ].map(toWord)
  },
  {
    id: "at-the-park",
    title: "At the Park",
    subtitle: "Run and explore.",
    subtitleZh: "跑一跑，探索公园。",
    homeDescription: "Outdoor play & nature",
    themeColor: "#78ad67",
    background: "park",
    coverEmoji: "🌳",
    kind: "park",
    words: [
      ["slide", "Slide", "滑梯", "🛝"],
      ["swing", "Swing", "秋千", "🛝"],
      ["tree", "Tree", "树", "🌳"],
      ["flower", "Flower", "花", "🌼"],
      ["grass", "Grass", "草地", "🌱"],
      ["bench", "Bench", "长椅", "🪑"],
      ["ball", "Ball", "球", "⚽"],
      ["bike", "Bike", "自行车", "🚲"],
      ["kite", "Kite", "风筝", "🪁"],
      ["bird", "Bird", "小鸟", "🐦"],
      ["puddle", "Puddle", "水坑", "💦"],
      ["cloud", "Cloud", "云", "☁️"]
    ].map(toWord)
  },
  {
    id: "on-the-go",
    title: "On the Go",
    subtitle: "Ready, set, go.",
    subtitleZh: "准备好，出发。",
    homeDescription: "Vehicles & moving around",
    themeColor: "#5b8fc8",
    background: "transport",
    coverEmoji: "🚌",
    kind: "vehicle",
    words: [
      ["car", "Car", "小汽车", "🚗"],
      ["bus", "Bus", "公交车", "🚌"],
      ["train", "Train", "火车", "🚂"],
      ["plane", "Plane", "飞机", "✈️"],
      ["boat", "Boat", "小船", "⛵"],
      ["bike", "Bike", "自行车", "🚲"],
      ["truck", "Truck", "卡车", "🚚"],
      ["taxi", "Taxi", "出租车", "🚕"],
      ["scooter", "Scooter", "滑板车", "🛴"],
      ["subway", "Subway", "地铁", "🚇"],
      ["ambulance", "Ambulance", "救护车", "🚑"],
      ["fire-truck", "Fire Truck", "消防车", "🚒"]
    ].map(toWord)
  },
  {
    id: "my-home",
    title: "My Home",
    subtitle: "Look around.",
    subtitleZh: "看看家里有什么。",
    homeDescription: "Everyday things at home",
    themeColor: "#d59b65",
    background: "home",
    coverEmoji: "🏠",
    kind: "home",
    words: [
      ["door", "Door", "门", "🚪"],
      ["window", "Window", "窗户", "🪟"],
      ["table", "Table", "桌子", "🪑"],
      ["chair", "Chair", "椅子", "🪑"],
      ["sofa", "Sofa", "沙发", "🛋️"],
      ["lamp", "Lamp", "灯", "💡"],
      ["clock", "Clock", "时钟", "🕰️"],
      ["cup", "Cup", "杯子", "🥤"],
      ["plate", "Plate", "盘子", "🍽️"],
      ["spoon", "Spoon", "勺子", "🥄"],
      ["basket", "Basket", "篮子", "🧺"],
      ["key", "Key", "钥匙", "🔑"]
    ].map(toWord)
  },
  {
    id: "bedtime",
    title: "Bedtime",
    subtitle: "Soft and sleepy.",
    subtitleZh: "轻声说，慢慢入睡。",
    homeDescription: "Quiet words before sleep",
    themeColor: "#746ea9",
    background: "bedtime",
    coverEmoji: "🌙",
    kind: "bedtime",
    words: [
      ["moon", "Moon", "月亮", "🌙"],
      ["star", "Star", "星星", "⭐"],
      ["bed", "Bed", "床", "🛏️"],
      ["pillow", "Pillow", "枕头", "🛏️"],
      ["blanket", "Blanket", "毯子", "🧶"],
      ["pajamas", "Pajamas", "睡衣", "👚"],
      ["slippers", "Slippers", "拖鞋", "🥿"],
      ["lamp", "Lamp", "小灯", "🛋️"],
      ["book", "Book", "书", "📘"],
      ["teddy", "Teddy", "小熊", "🧸"],
      ["window", "Window", "窗户", "🪟"],
      ["night", "Night", "夜晚", "🌌"]
    ].map(toWord)
  }
];

export const additionalWordBookSpeech: Partial<
  Record<
    SceneId,
    Record<
      string,
      {
        labelZh: string;
        expressions: Array<{ en: string; zh: string }>;
        simpleExpressions: Array<{ en: string; zh: string }>;
      }
    >
  >
> = {};

function toWord([id, label, zh, emoji]: string[]): WordEntry {
  return { id, label, zh, emoji };
}

function createExpressions(kind: ExpressionKind, word: WordEntry) {
  const lower = word.label.toLowerCase();
  const definiteNoun = `the ${lower}`;
  const beVerb = isPluralWord(word.id) ? "are" : "is";
  const topicPrompts: Record<ExpressionKind, ExpressionPair[]> = {
    body: [
      [`Can you find your ${lower}?`, `你能找到自己的${word.zh}吗？`],
      [`Point to your ${lower}.`, `指一指你的${word.zh}。`],
      [`Look at your ${lower} in the mirror.`, `在镜子里看看你的${word.zh}。`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    clothes: [
      [`Can you find ${definiteNoun}?`, `你能找到${word.zh}吗？`],
      [`What color ${beVerb} ${definiteNoun}?`, `${word.zh}是什么颜色？`],
      [`We see ${definiteNoun} when we get dressed.`, `我们穿衣服时会看到${word.zh}。`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    bath: [
      [`Can you find ${definiteNoun}?`, `你能找到${word.zh}吗？`],
      [`We see ${definiteNoun} in the bathroom.`, `我们在浴室里会看到${word.zh}。`],
      [`Bath time is splashy fun.`, `洗澡时间真有趣。`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    animal: [
      [`Can you find ${definiteNoun}?`, `你能找到${word.zh}吗？`],
      [`How does ${definiteNoun} move?`, `${word.zh}怎样运动？`],
      [`What sound does ${definiteNoun} make?`, `${word.zh}会发出什么声音？`],
      [`Say hello to ${definiteNoun}.`, `向${word.zh}问好。`]
    ],
    park: [
      [`Can you find ${definiteNoun} in the park?`, `你能在公园里找到${word.zh}吗？`],
      [`Point to ${definiteNoun}.`, `指一指${word.zh}。`],
      [`Let's explore the park together.`, `我们一起探索公园吧。`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    vehicle: [
      [`Can you find ${definiteNoun}?`, `你能找到${word.zh}吗？`],
      [`Where will ${definiteNoun} go?`, `${word.zh}要去哪里？`],
      [`Ready, set, go!`, `准备，出发！`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    home: [
      [`Can you find ${definiteNoun} at home?`, `你能在家里找到${word.zh}吗？`],
      [`This belongs in our home.`, `这是我们家里的物品。`],
      [`Point to ${definiteNoun}.`, `指一指${word.zh}。`],
      [`Say it with me: ${lower}.`, `和我一起说：${word.zh}。`]
    ],
    bedtime: [
      [`Can you find ${definiteNoun}?`, `你能找到${word.zh}吗？`],
      [`Bedtime is calm and quiet.`, `睡前安安静静的。`],
      [`Everything is getting sleepy.`, `所有东西都慢慢困了。`],
      [`Say it softly: ${lower}.`, `轻轻地说：${word.zh}。`]
    ]
  };
  return [...distinctiveExpressions[kind][word.id], ...topicPrompts[kind]].map(([en, zh]) => ({ en, zh }));
}

const PLURAL_WORD_IDS = new Set([
  "pants",
  "socks",
  "shoes",
  "bubbles",
  "pajamas",
  "slippers"
]);

function isPluralWord(itemId: string) {
  return PLURAL_WORD_IDS.has(itemId);
}

function createSimpleExpressions(kind: ExpressionKind, word: WordEntry) {
  const lower = word.label.toLowerCase();
  const distinctive = distinctiveExpressions[kind][word.id];
  const bodyDescriptor = getBodyDescriptor(word.id);
  const descriptor = bodyDescriptor?.[0] ?? simplifyDescriptor(distinctive[0][0]);
  const sharedModifiers: Record<ExpressionKind, ExpressionPair[]> = {
    body: [["My", "我的"], ["Your", "你的"], ["Little", "小小的"], ["Happy", "开心的"]],
    clothes: [["My", "我的"], ["Nice", "漂亮的"], ["New", "新的"], ["Little", "小小的"]],
    bath: [["Bath", "洗澡用的"], ["Clean", "干净的"], ["Shiny", "亮亮的"], ["Little", "小小的"]],
    animal: [["Little", "小小的"], ["Happy", "开心的"], ["Cute", "可爱的"], ["Big", "大大的"]],
    park: [["Park", "公园里的"], ["Big", "大大的"], ["Little", "小小的"], ["Green", "绿色的"]],
    vehicle: [["Fast", "快速的"], ["Big", "大大的"], ["Little", "小小的"], ["Red", "红色的"]],
    home: [["My", "我的"], ["Home", "家里的"], ["Nice", "漂亮的"], ["Little", "小小的"]],
    bedtime: [["Bedtime", "睡前的"], ["Quiet", "安静的"], ["Little", "小小的"], ["Soft", "柔软的"]]
  };
  const repeatedDescriptors = sharedModifiers[kind].map(([en, zh]) => ({
    en: `${en} ${lower}.`,
    zh: `${zh}${word.zh}。`
  }));

  return [
    { en: descriptor, zh: bodyDescriptor?.[1] ?? distinctive[0][1] },
    ...repeatedDescriptors
  ]
    .filter(
      (expression, index, expressions) =>
        expressions.findIndex((candidate) => candidate.en === expression.en) === index
    )
    .slice(0, 4);
}

function simplifyDescriptor(expression: string) {
  const descriptor = expression
    .replace(/^(A|An|The|My)\s+/i, "")
    .replace(/[.!?]+$/, "");
  return `${descriptor.charAt(0).toUpperCase()}${descriptor.slice(1)}.`;
}

export const additionalWordBookScenes: SceneDefinition[] = wordBookSpecs.map((spec) => {
  const speech: Record<
    string,
    {
      labelZh: string;
      expressions: Array<{ en: string; zh: string }>;
      simpleExpressions: Array<{ en: string; zh: string }>;
    }
  > = {};
  const items = spec.words.map((word, index) => {
    const expressions = createExpressions(spec.kind, word);
    const simpleExpressions = createSimpleExpressions(spec.kind, word);
    speech[word.id] = { labelZh: word.zh, expressions, simpleExpressions };
    const english = expressions.map((expression) => expression.en);
    return {
      id: word.id,
      label: word.label,
      emoji: word.emoji,
      image: getItemImageSrc(spec.id, word.id),
      color: palette[index % palette.length],
      hotspot: { x: 0, y: 0, width: 12, height: 12 },
      fallbackText: {
        word: `${word.label}.`,
        phrase: english[1],
        sentence: english[2],
        phrases: english,
        sentences: english
      },
      animation: (["bounce", "wiggle", "pulse"] as const)[index % 3]
    };
  });
  additionalWordBookSpeech[spec.id] = speech;
  return {
    id: spec.id,
    title: spec.title,
    subtitle: spec.subtitle,
    subtitleZh: spec.subtitleZh,
    homeDescription: spec.homeDescription,
    themeColor: spec.themeColor,
    background: spec.background,
    coverEmoji: spec.coverEmoji,
    items,
    prompts: spec.words.map((word, index) => ({
      id: `find-${word.id}`,
      targetItemId: word.id,
      fallbackText: `Find the ${word.label.toLowerCase()}.`,
      difficulty: index < 6 ? 1 : 2
    })),
    phrases: [],
    playActivities: []
  };
});

function getBodyDescriptor(itemId: string) {
  const descriptors: Record<string, ExpressionPair> = {
    head: ["Little head.", "小脑袋。"],
    hair: ["Soft hair.", "柔软的头发。"],
    eyes: ["Bright eyes.", "明亮的眼睛。"],
    ears: ["Two ears.", "两只耳朵。"],
    nose: ["Little nose.", "小鼻子。"],
    mouth: ["Happy mouth.", "开心的小嘴巴。"],
    hands: ["Helpful hands.", "能干的小手。"],
    fingers: ["Ten fingers.", "十根手指。"],
    tummy: ["Round tummy.", "圆圆的肚子。"],
    knees: ["Bendy knees.", "会弯曲的膝盖。"],
    feet: ["Busy feet.", "忙碌的小脚。"],
    toes: ["Tiny toes.", "小小的脚趾。"]
  };
  return descriptors[itemId];
}
