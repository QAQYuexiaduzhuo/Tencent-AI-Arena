# 王者荣耀电竞

一个基于 Next.js 14 App Router 的比赛展示型聊天网页，用于通过服务端 API Route 调用腾讯元器智能体。

## 功能

- 用户输入问题后，通过 `/api/chat` 调用腾讯元器智能体
- 支持流式输出，回复会逐字显示
- 支持多轮对话，服务端会自动截断最近若干条历史消息
- App Key 只保存在服务端环境变量中，不会暴露到前端
- 支持综合模式、赛事故事、情绪鼓劲、英雄精神、应援文案、电竞文旅模式切换
- AI 回复支持一键复制，并在回复结束后展示推荐追问
- 空对话时展示欢迎引导区、能力说明和示例问题入口
- 适配桌面端和移动端，适合比赛现场演示

## 安装依赖

```bash
npm install
```

## 配置环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

在 `.env.local` 中填写你在腾讯元器后台创建好的智能体信息：

```env
YUANQI_APP_ID=your_agent_appid
YUANQI_APP_KEY=your_agent_appkey
```

说明：

- `YUANQI_APP_ID` 填腾讯元器智能体的 App ID，代码中会作为 `assistant_id` 使用
- `YUANQI_APP_KEY` 填腾讯元器智能体的 App Key，服务端会作为 `Authorization: Bearer ...` 使用
- 不要把 `.env.local` 提交到公开仓库

## 启动开发环境

```bash
npm run dev
```

打开浏览器访问：

```text
http://localhost:3000
```

## 目录结构

```text
.
├── app
│   ├── api
│   │   └── chat
│   │       └── route.ts        # 服务端转发接口，调用腾讯元器并转发流式响应
│   ├── globals.css             # 全局样式与基础动画
│   ├── layout.tsx              # 页面根布局和 metadata
│   └── page.tsx                # 单页入口
├── components
│   ├── app-header.tsx          # 顶部标题区
│   ├── chat-window.tsx         # 聊天区、输入框、流式读取逻辑
│   ├── copy-button.tsx         # AI 回复复制按钮
│   ├── example-prompts.tsx     # 示例问题按钮
│   ├── follow-up-suggestions.tsx # 推荐追问按钮
│   ├── message-bubble.tsx      # 用户和 AI 消息气泡
│   ├── mode-switcher.tsx       # 能力模式切换
│   ├── welcome-panel.tsx       # 空对话欢迎引导区
│   └── sidebar.tsx             # 左侧介绍区
├── lib
│   ├── chat-modes.ts           # 模式、能力卡片和追问建议配置
│   ├── types.ts                # 前后端共享类型
│   └── yuanqi.ts               # 腾讯元器请求组装和流式解析工具
├── .env.example                # 环境变量示例
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## 后端接口

前端只请求本项目自己的接口：

```text
POST /api/chat
```

请求体：

```json
{
  "message": "给我讲一个热血赛事故事",
  "mode": "story",
  "history": [
    {
      "role": "user",
      "content": "推荐一句应援文案"
    },
    {
      "role": "assistant",
      "content": "为热爱上场，为胜利呐喊。"
    }
  ],
  "userId": "web-user-id"
}
```

服务端会组装为腾讯元器接口需要的结构：

- `assistant_id` 来自 `YUANQI_APP_ID`
- `user_id` 来自前端传入或服务端生成
- `messages` 使用腾讯元器要求的 `content: [{ type: "text", text: "..." }]` 格式
- `mode` 会被服务端兼容接收，后续可映射到 `custom_variables` 或系统提示词
- `stream` 默认为 `true`
- `custom_variables` 已预留为空对象，后续可以扩展

返回给前端的是标准 SSE 文本流，每个事件形如：

```text
data: {"type":"delta","content":"新的内容"}

data: {"type":"done"}
```

如果出错，会返回：

```text
data: {"type":"error","message":"友好的错误提示"}
```

## 如何替换页面内容

### 替换智能体名称和简介

修改 `components/app-header.tsx`：

- 标题：`王者荣耀电竞`
- 副标题：`懂赛事、懂情绪、懂表达的对话式智能体`
- 状态标签：`基于腾讯元器构建`

### 替换欢迎语

修改 `components/chat-window.tsx` 中的 `welcomeMessage`。

### 替换示例问题

修改 `components/example-prompts.tsx` 中的 `prompts` 数组。

### 替换能力模式和追问建议

修改 `lib/chat-modes.ts` 中的：

- `chatModes`：能力模式名称与说明
- `capabilityCards`：欢迎区能力说明卡片
- `followUpSuggestions`：不同模式下的推荐追问

### 替换左侧介绍内容

修改 `components/sidebar.tsx` 中的 `features` 数组、使用说明和比赛展示说明。

## 注意事项

- 前端不会直接请求腾讯元器接口
- App Key 只会在 `app/api/chat/route.ts` 的服务端代码中读取
- 修改 `.env.local` 后需要重启 `npm run dev`
- 腾讯元器流式响应如果出现字段差异，`lib/yuanqi.ts` 会尽量从常见字段中提取文本
- 如果接口返回空内容、超时、网络失败或上游报错，页面会显示友好的错误提示
