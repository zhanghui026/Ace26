---
aliases: [Ace Skill Examples, OpenClaw Skill Guide]
tags: [skill, learning, openclaw, ace, discord]
skill: openclaw-skill-examples
category: automation
status: learning
source: self
learned: 2026-02-28
updated: 2026-02-28
---

# Ace Skill 使用指南

> [!info] 说明
> 本文档记录 OpenClaw Ace 已安装 skill 的**实际使用方式**，包括 CLI 命令速查和 Discord `@Ace` 使用示例。
> 状态标注：✅ 可用 / ✅✅ 已验证 / ⏳ 待配置

相关文档：[[openclaw-local-setup]] · [[openclaw-agent-swarm-elvis]]

---

## 知识管理

### obsidian ✅✅

> Vault 笔记的读写操作，直接操作 Obsidian 文件系统。

**CLI 命令速查**：
```
obsidian read <file-path>        # 读取笔记内容
obsidian write <file-path>       # 写入/创建笔记
obsidian search <keyword>        # 搜索 vault 内容
obsidian list <directory>        # 列出目录文件
```

**Discord @Ace 示例**：
- `@Ace 帮我读一下 Learning/openclaw-local-setup.md 的内容`
- `@Ace 在 Daily/ 目录下创建今天的工作日志，用标准 frontmatter`
- `@Ace 搜索 vault 里所有包含 "Claude Code" 的笔记`

---

### apple-notes ✅

> 读写 macOS Apple 备忘录，支持搜索和创建。

**CLI 命令速查**：
```
apple-notes list                 # 列出所有备忘录
apple-notes read <note-title>    # 读取指定备忘录
apple-notes create <title>       # 创建新备忘录
apple-notes search <keyword>     # 搜索备忘录内容
```

**Discord @Ace 示例**：
- `@Ace 列出我 Apple 备忘录里的所有笔记`
- `@Ace 帮我在 Apple Notes 里创建一个"周末 TODO"的备忘录，内容是：买菜、健身、整理书架`
- `@Ace 搜索 Apple Notes 里有没有关于"密码"的笔记`

---

### apple-reminders ✅✅

> 管理 macOS 提醒事项，创建/查看/完成提醒。

**CLI 命令速查**：
```
apple-reminders list             # 列出所有提醒
apple-reminders add <text>       # 添加新提醒
apple-reminders complete <id>    # 标记提醒完成
apple-reminders list-lists       # 列出提醒列表
```

**Discord @Ace 示例**：
- `@Ace 列出我所有未完成的提醒事项`
- `@Ace 帮我添加一个提醒：明天下午 3 点开会`
- `@Ace 把"买牛奶"那个提醒标记为已完成`

---

## 开发工具

### github ✅

> GitHub PR/Issue/CI 全流程操作，支持代码审查和 CI 状态查询。

**CLI 命令速查**：
```
github pr list <repo>            # 列出 PR
github pr review <repo> <pr#>    # 审查 PR
github issue list <repo>         # 列出 Issue
github issue create <repo>       # 创建 Issue
github ci status <repo>          # 查看 CI 状态
```

**Discord @Ace 示例**：
- `@Ace 列出 anthropics/claude-code 仓库最近的 5 个 open PR`
- `@Ace 查看 my-org/my-repo#42 这个 PR 的状态和 review 评论`
- `@Ace 给 my-org/my-repo 创建一个 issue，标题是"登录页 CSS 错位"，描述是在 Safari 下按钮位置不对`

---

### gh-issues ✅

> 自动修复 GitHub Issue 并开 PR，端到端的 bug 修复工作流。

**CLI 命令速查**：
```
gh-issues fix <repo> <issue#>    # 自动修复 issue 并开 PR
gh-issues analyze <repo> <issue#>  # 仅分析 issue，不修复
```

**Discord @Ace 示例**：
- `@Ace 帮我修复 my-org/my-repo#15 这个 issue，自动开 PR`
- `@Ace 分析一下 my-org/my-repo#23 这个 bug，给出修复建议但先别动手`

---

### coding-agent ✅

> 派发编码任务给 agent，支持复杂的多文件修改。

**CLI 命令速查**：
```
coding-agent task "<description>"       # 派发编码任务
coding-agent task "<desc>" --repo <url> # 指定仓库
```

**Discord @Ace 示例**：
- `@Ace 用 coding-agent 给 my-repo 添加一个 /health 接口，返回 {"status": "ok"}`
- `@Ace 用 coding-agent 把 my-repo 的 README 翻译成中文`
- `@Ace 用 coding-agent 给 my-repo/src/utils.ts 添加单元测试`

---

## 信息获取

### summarize ✅

> 总结 URL 内容、播客、长文，提取关键信息。

**CLI 命令速查**：
```
summarize <url>                  # 总结网页内容
summarize <url> --format bullet  # 以要点形式总结
```

**Discord @Ace 示例**：
- `@Ace 帮我总结这篇文章 https://example.com/blog/some-article`
- `@Ace 用中文总结这个 YouTube 视频的内容 https://youtube.com/watch?v=xxx`
- `@Ace 总结一下这个播客的关键观点 https://podcast.example.com/ep42`

---

### weather ✅✅

> 查询天气信息，支持当前天气和预报。

**CLI 命令速查**：
```
weather <location>               # 查询当前天气
weather <location> --forecast    # 查询天气预报
```

**Discord @Ace 示例**：
- `@Ace 深圳现在天气怎么样？`
- `@Ace 查一下东京这周末的天气预报`

---

## 通讯

### discord ✅

> Discord 消息操作，发送/读取/管理消息。

**CLI 命令速查**：
```
discord send <channel> <message>   # 发送消息
discord read <channel>             # 读取频道消息
discord list-channels              # 列出所有频道
```

**Discord @Ace 示例**：
- `@Ace 在 #general 频道发一条"今天天气真好"`
- `@Ace 读取 #ace-logs 频道最近 10 条消息`

---

### gog ⏳

> Google Workspace 集成（Gmail、Calendar、Drive 等）。待配置 OAuth 凭证。

**CLI 命令速查**：
```
gog gmail list                   # 列出邮件
gog gmail send <to> <subject>    # 发送邮件
gog calendar list                # 列出日程
gog drive list                   # 列出 Drive 文件
```

**Discord @Ace 示例**（配置完成后可用）：
- `@Ace 帮我查一下今天 Gmail 有哪些未读邮件`
- `@Ace 查看我明天的 Google Calendar 日程`

---

### himalaya ⏳

> 终端邮件客户端集成，支持多账户邮件管理。待配置 IMAP/SMTP。

**CLI 命令速查**：
```
himalaya list                    # 列出收件箱
himalaya read <id>               # 读取邮件
himalaya send                    # 发送邮件
himalaya search <query>          # 搜索邮件
```

**Discord @Ace 示例**（配置完成后可用）：
- `@Ace 用 himalaya 检查一下我的收件箱`
- `@Ace 搜索邮件里有没有关于"invoice"的内容`

---

## 系统工具

### peekaboo ✅

> macOS UI 截图和自动化，可以截取屏幕或特定窗口。

**CLI 命令速查**：
```
peekaboo screenshot              # 截取全屏
peekaboo screenshot --window     # 截取当前窗口
peekaboo screenshot --app <name> # 截取指定应用
peekaboo ocr <image>             # OCR 识别图片文字
```

**Discord @Ace 示例**：
- `@Ace 帮我截一张当前屏幕的图`
- `@Ace 截取 Safari 窗口的截图`
- `@Ace 用 peekaboo 识别一下这张截图里的文字`

---

### clawhub ✅

> OpenClaw Skill 市场，浏览/安装/管理 skill。

**CLI 命令速查**：
```
clawhub list                     # 列出所有可用 skill
clawhub search <keyword>         # 搜索 skill
clawhub install <skill-name>     # 安装 skill
clawhub info <skill-name>        # 查看 skill 详情
```

**Discord @Ace 示例**：
- `@Ace 用 clawhub 搜索有没有 Slack 相关的 skill`
- `@Ace 列出 clawhub 上所有可用的 skill`
- `@Ace 用 clawhub 查看 summarize 这个 skill 的详细信息`

---

### mcporter ✅

> MCP Server 管理，添加/移除/列出 MCP 服务器连接。

**CLI 命令速查**：
```
mcporter list                    # 列出已配置的 MCP server
mcporter add <name> <url>        # 添加 MCP server
mcporter remove <name>           # 移除 MCP server
mcporter status                  # 查看连接状态
```

**Discord @Ace 示例**：
- `@Ace 列出当前配置了哪些 MCP server`
- `@Ace 查看所有 MCP server 的连接状态`

---

## 测试频道：#ace-skill-check

> [!tip] 专用测试频道
> **频道 ID**：`1477203575732961331`
>
> 专门用于测试 Ace skill 的 Discord 频道。
>
> **好处**：
> - 测试消息不污染 `#general`（日常对话）和 `#ace-logs`（自动任务）
> - 每个 skill 可以逐一测试，失败不影响其他频道
> - 验证完后保留作为 "skill playground"
>
> **使用方式**：
> 在 `#ace-skill-check` 频道中按本文档的示例逐个 `@Ace` 测试

---

## Skill 状态总览

| 分类   | Skill           | 状态  | 备注            |
| ---- | --------------- | --- | ------------- |
| 知识管理 | obsidian        | ✅✅  | Vault 读写（已验证） |
| 知识管理 | apple-notes     | ✅   | 备忘录           |
| 知识管理 | apple-reminders | ✅✅  | 提醒事项（已验证）     |
| 开发工具 | github          | ✅   | PR/Issue/CI   |
| 开发工具 | gh-issues       | ✅   | 自动修 Issue     |
| 开发工具 | coding-agent    | ✅   | 编码任务派发        |
| 信息获取 | summarize       | ✅   | URL/播客总结      |
| 信息获取 | weather         | ✅✅  | 天气查询（已验证）     |
| 通讯   | discord         | ✅   | 消息操作          |
| 通讯   | gog             | ⏳   | 需配置 OAuth     |
| 通讯   | himalaya        | ⏳   | 需配置 IMAP/SMTP |
| 系统工具 | peekaboo        | ✅   | UI 截图/自动化     |
| 系统工具 | clawhub         | ✅   | Skill 市场      |
| 系统工具 | mcporter        | ✅   | MCP 管理        |
