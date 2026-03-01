---
aliases: [Discord 新手指南, Discord + Ace, Discord OpenClaw]
tags: [skill, learning, discord, openclaw, quickstart]
skill: discord-openclaw-quickstart
category: automation
status: learning
source: self
learned: 2026-02-27
updated: 2026-02-27
---

# Discord + OpenClaw 新手实操指南

> [!info] 本文定位
> 边学 Discord 概念，边用 Ace 实操。每个概念都有"试一试"环节。
> 技术配置细节 → 见 [[openclaw-local-setup]]

---

## 一、Discord 核心概念 → OpenClaw 映射

### 1.1 Server（服务器）= Guild

Discord 里你看到的每个"服务器"，API 层面叫 **Guild**。你的私人 Guild 就是 Ace 工作的家。

| Discord UI 里叫 | API / OpenClaw 配置里叫 | 你的值 |
|-----------------|----------------------|--------|
| 服务器 | Guild | ID: `1476234151685259304` |
| 服务器成员 | Guild Member | 你 + Ace Bot |

> [!tip] 试一试 #1
> 打开 Discord 桌面端/网页端，左侧边栏找到你的服务器图标。
> 右键 → **复制服务器 ID**（需先开启开发者模式，见下文）。

### 1.2 Channel（频道）

Guild 里的消息分区，类似聊天室。两种主要类型：

| 类型 | 图标 | 说明 |
|------|------|------|
| **Text Channel** | `#` | 文字聊天，Ace 在这里工作 |
| **Voice Channel** | 🔊 | 语音通话，当前 Ace 不涉及 |

常见频道命名：
- `#general` — 默认频道，所有人可见（你的多管家协作枢纽）
- `#random` — 随意聊天
- 可以自建任意频道（如 `#tasks`、`#logs`）

> [!tip] 试一试 #2
> 在你的 Guild 里看看有哪些 Text Channel。如果只有 `#general`，可以点左侧 `+` 创建一个新的（比如 `#ace-logs`）。

### 1.3 DM（私信）

不经过任何 Guild 的一对一对话。在 Discord 左侧最上方的"Home"图标下可以找到。

**对应 OpenClaw 配置**：`dmPolicy: pairing` — Ace 不接受陌生人 DM，需要你在终端批准配对。

> [!tip] 试一试 #3
> 在 Discord 左侧找到 Ace 的头像（成员列表或 Home → 搜索 Ace），点击 → 发一条消息。
> 如果是第一次 DM，你可能需要在终端执行配对：
> ```bash
> openclaw pairing approve discord <CODE>
> ```
> Ace 应该会回复你。

### 1.4 Mention（@提及）

在消息里输入 `@` + 用户名/角色名，会产生一个高亮的"提及"。

**这是你和 Ace 交互的核心方式**：
- 在频道里，**必须 `@Ace` 才会触发响应**（`requireMention: true`）
- 在 DM 里，不需要 @，因为是一对一

输入方式：
1. 打字 `@Ace` → Discord 会弹出自动补全列表，选择 Ace Bot
2. 或者直接打 `@Ace` 然后空格，如果名字匹配会自动变成蓝色高亮

> [!tip] 试一试 #4
> 在 `#general` 频道输入 `@Ace 你好`，发送。
> 观察：
> - Ace 是否先给你的消息加了 👀 反应（`ackReaction: eyes`）
> - 然后回复消息

### 1.5 Reaction（表情反应）

对任何消息可以添加 emoji 反应（鼠标悬停消息 → 出现笑脸图标 → 选择 emoji）。

**Ace 会用 reaction**：
- 收到消息后立刻加 👀（"我看到了，在处理"）
- 根据 AGENTS.md 的指引，Ace 也会主动给你的消息加反应（如 👍、😂）

> [!tip] 试一试 #5
> 给 Ace 的任意一条回复加个 👍 反应。这是 Discord 最轻量的交互方式。

---

## 二、开发者模式（必须开启）

很多操作需要复制 ID（Guild ID、用户 ID、消息 ID），需要开启开发者模式：

**桌面端**：
1. 左下角齿轮图标 → **用户设置**
2. 左侧菜单 → **高级设置 (Advanced)**
3. 开启 **开发者模式 (Developer Mode)**

**开启后你可以**：
- 右键任何服务器 → 复制服务器 ID
- 右键任何用户 → 复制用户 ID
- 右键任何消息 → 复制消息 ID
- 右键任何频道 → 复制频道 ID

> [!tip] 试一试 #6
> 开启开发者模式后，右键你自己的头像 → **复制用户 ID**。
> 确认和 OpenClaw 配置里的授权用户 ID 一致：`1115526983405805588`

---

## 三、频道里和 Ace 互动的实操

### 3.1 基本对话

```
你：@Ace 今天天气怎么样？
Ace：👀（反应）+ 回复消息
```

### 3.2 让 Ace 记住某件事

```
你：@Ace 记住：我下周三有个重要会议，需要提前准备材料
Ace：（确认并写入 MEMORY.md）
```

### 3.3 多轮对话

在频道里 @Ace 后，Ace 会拉取最近 20 条消息作为上下文（`historyLimit: 20`）。所以你可以：

```
你：@Ace 帮我想想这个项目的下一步
Ace：（回复建议）
你：@Ace 第二点展开说说
Ace：（看到上文，理解"第二点"指的是什么）
```

> [!important] 注意
> 每次都需要 `@Ace`。如果你不 @，Ace 不会响应（即使它能看到消息上下文）。

### 3.4 在 DM 里对话

DM 是私密的一对一，不需要 @。直接打字发送即可：

```
你：帮我看看今天有什么邮件
Ace：（直接回复）
```

---

## 四、终端侧常用操作

这些命令在你的 Mac 终端执行，用于管理 OpenClaw 和 Discord 的连接：

```bash
# 确认 Ace 在线
openclaw channels status --probe

# 查看活跃会话（最近 60 分钟）
openclaw sessions --active 60

# 查看 Gateway 实时日志（调试用）
openclaw logs --follow

# 如果 Ace 无响应，重启 Gateway
openclaw gateway stop && openclaw gateway install
```

> [!tip] 试一试 #7
> 在终端执行 `openclaw channels status --probe`，确认 Discord 渠道状态为连接中。
> 然后去 Discord 频道 `@Ace 你在吗？`，验证端到端通路。

---

## 五、Discord UI 速查

| 操作 | 方法 |
|------|------|
| 发消息 | 底部输入框打字，Enter 发送 |
| 换行不发送 | Shift + Enter |
| @提及某人 | 输入 `@` 后选择用户 |
| 加 Reaction | 鼠标悬停消息 → 笑脸图标 |
| 编辑自己的消息 | 鼠标悬停 → 铅笔图标，或双击消息 |
| 删除消息 | 鼠标悬停 → 三点菜单 → 删除 |
| 引用回复 | 鼠标悬停 → 箭头图标（↩） |
| 搜索 | 右上角搜索框，支持 `from:Ace` 等过滤器 |
| Pin 消息 | 右键消息 → Pin Message（重要消息置顶） |
| 上传文件 | 输入框左侧 `+` 图标，或直接拖拽文件到聊天区 |

---

## 六、概念对照总表

| Discord 概念 | OpenClaw 配置 | 说明 |
|-------------|--------------|------|
| Server / Guild | `guilds.<id>` | 你的私人服务器 |
| Guild 白名单 | `groupPolicy: allowlist` | 只有配置的 Guild 才能用 Ace |
| Text Channel | 无特殊配置 | Ace 在所有 Text Channel 都能被 @ |
| @Mention | `requireMention: true` | 频道中必须 @ 才触发 |
| DM | `dmPolicy: pairing` | 私信需配对验证 |
| 消息历史 | `historyLimit: 20` | @ 触发时 Ace 看最近 20 条 |
| Bot Reaction | `ackReaction: eyes` | Ace 用 👀 表示"收到" |
| 用户 ID | `guilds.<id>.users[]` | 白名单用户列表 |

---

## 七、练习清单

按顺序完成以下练习，从简单到进阶：

- [x] 开启 Discord 开发者模式
- [x] 确认你的用户 ID 和 Guild ID
- [x] 在 `#general` 频道 `@Ace 你好`，确认收到 👀 + 回复
- [x] 给 Ace 的回复加一个 Reaction
- [x] 在频道里让 Ace 记住一件事（`@Ace 记住：...`）
- [x] 用 Shift+Enter 发一条多行消息给 Ace
- [x] 在终端 `openclaw channels status --probe` 确认连接
- [x] 在终端 `openclaw logs --follow` 观察 Ace 收到消息时的日志

---

## Related

- [[openclaw-local-setup]] - 操作手册（配置、命令、文件路径）
- [[openclaw-design-philosophy]] - 设计理念（为什么这样配置）
- [[openclaw-memory-guide]] - 记忆系统指南
