export const chatModes = [
  {
    id: "general",
    label: "综合模式",
    description: "赛事、情绪、英雄、表达、陪伴都可以聊。"
  },
  {
    id: "story",
    label: "赛事精神",
    description: "讲对局、逆风、翻盘和职业赛场的精神力量。"
  },
  {
    id: "hero",
    label: "英雄精神",
    description: "解析英雄气质、信念内核与精神表达。"
  },
  {
    id: "history",
    label: "历史英雄",
    description: "讲英雄原型、历史背景与人物档案，解读王者角色背后的正史与文化来源。"
  },
  {
    id: "team",
    label: "战队选手",
    description: "聚焦战队风格、选手标签与赛场印象。"
  },
  {
    id: "cheer",
    label: "热血表达",
    description: "生成应援语、打气文案和热血短句。"
  },
  {
    id: "culture",
    label: "电竞文旅",
    description: "连接赛事城市、观赛体验与线下打卡推荐。"
  },
  {
    id: "bond",
    label: "玩家羁绊",
    description: "围绕开黑记忆、搭子关系与共同经历展开陪伴式对话。"
  }
] as const;

export type ChatModeId = (typeof chatModes)[number]["id"];

export const defaultChatModeId: ChatModeId = "general";

export const examplePromptsByMode: Record<ChatModeId, string[]> = {
  general: [
    "给我讲一个最热血的王者赛事故事",
    "我今天有点丧，鼓励我一下",
    "说说一个英雄的精神内核",
    "帮我写一句比赛应援文案",
    "推荐一座适合王者玩家线下打卡的城市"
  ],
  story: [
    "给我讲一个最能体现电竞精神的王者赛事故事",
    "为什么逆风翻盘的比赛总是最打动人",
    "王者职业赛场最值得敬佩的精神是什么",
    "帮我总结一下王者赛事里的热血与信念",
    "如果我要向别人介绍电竞精神，你会怎么说"
  ],
  hero: [
    "说说李白这个英雄的精神内核",
    "哪个王者英雄最能代表“不服输”的精神",
    "帮我解析一下曜这个英雄的少年感和信念",
    "如果用一句话概括花木兰的精神气质，你会怎么说",
    "给我推荐一个适合我当前状态的王者英雄，并说说原因"
  ],
  history: [
    "讲讲李白在历史上的真实人物形象",
    "花木兰的历史原型和文化来源是什么",
    "帮我介绍一下武则天背后的历史背景"
  ],
  team: [
    "说说这支战队的整体风格和赛场气质",
    "帮我分析一下某位选手给观众的印象",
    "这名选手的打法特点是什么",
    "如果我要向新观众介绍这支战队，你会怎么写",
    "哪些选手属于操作型，哪些更偏指挥型"
  ],
  cheer: [
    "帮我写一句热血一点的应援口号",
    "给我来一段赛前打气的话",
    "写一句适合发弹幕的加油短句",
    "帮我生成一段适合短视频的热血文案",
    "把“为荣耀而战”改写得更燃一点"
  ],
  culture: [
    "推荐一座适合王者玩家去线下观赛和打卡的城市",
    "哪些城市的电竞氛围比较强",
    "如果我想来一次电竞主题旅行，你会怎么推荐路线",
    "帮我规划一个结合王者赛事和城市打卡的周末行程",
    "电竞文旅为什么会吸引年轻人"
  ],
  bond: [
    "帮我写一段关于开黑搭子的走心表达",
    "为什么一起打游戏的人容易建立很深的羁绊",
    "用温暖一点的语气写一段关于并肩作战的文字",
    "如果我要纪念一段开黑回忆，你会怎么写",
    "游戏里的陪伴为什么会让人难忘"
  ]
};

export const followUpSuggestions: Record<ChatModeId, string[]> = {
  general: ["再展开说说", "给我一个更短的版本", "换成更适合比赛展示的表达"],
  story: ["再讲一个类似场面", "把它改写成热血短文案", "突出这场对局最打动人的精神点"],
  hero: ["换一个英雄来解析", "提炼成一句精神表达", "改成更适合展示的文案"],
  history: ["换一个历史英雄讲讲", "补充他的正史背景", "对比一下游戏设定和历史原型"],
  team: ["换一支战队看看", "突出选手标签和打法特征", "写得更像赛前介绍"],
  cheer: ["写得再燃一点", "改成适合现场应援", "缩成一句热血短句"],
  culture: ["加一点城市观赛氛围", "改成线下打卡推荐", "写成电竞文旅介绍"],
  bond: ["换成更走心一点", "围绕一起开黑的回忆展开", "写得更像朋友之间的陪伴"]
};

export function isChatModeId(value: unknown): value is ChatModeId {
  return typeof value === "string" && chatModes.some((mode) => mode.id === value);
}

export function normalizeChatMode(value: unknown): ChatModeId {
  return isChatModeId(value) ? value : defaultChatModeId;
}
