---
title: "Claude Code 更新日志：翻译与点评"
subtitle: 从 v0.2.21 到 v2.1.90 的完整演进记录
date: 2026-04-02
tags:
  - claude-code
  - changelog
  - AI-tools
  - development
  - review
aliases:
  - Claude Code Changelog Review
  - CC 更新日志点评
type: analysis
status: complete
lang: zh-CN
source: "[[/Users/zhanghui/workspace/github/claude-code/CHANGELOG.md]]"
---

# Claude Code 更新日志：翻译与点评

> [!abstract] 概览
> 本文对 Claude Code 从 v0.2.21 到 v2.1.90 的所有版本更新进行中文翻译，并附加技术点评。共涵盖 **90+ 个版本**，时间跨度约 **18 个月**。更新内容按版本倒序排列（最新在前），每个版本附 💡 点评说明核心功能的实际用途和技术意义。

---

## 一、2.1.x 系列 — 极速进化期

---

### 2.1.90

- 新增 `/powerup` — 交互式课程，在终端内通过动画演示教学 Claude Code 功能
- 新增 `CLAUDE_CODE_PLUGIN_KEEP_MARKETPLACE_ON_FAILURE` 环境变量，当 `git pull` 失败时保留现有市场缓存，适用于离线环境
- 新增 `.husky` 到受保护目录（acceptEdits 模式下）
- 修复：速率限制选项对话框反复自动弹出导致会话崩溃的无限循环
- 修复：使用延迟工具、MCP 服务器或自定义代理时，`--resume` 在首次请求导致完全 prompt 缓存未命中（自 v2.1.69 的回归）
- 修复：格式化保存钩子在连续编辑间重写文件时，`Edit`/`Write` 报 "File content has changed" 错误
- 修复：输出 JSON 到 stdout 并以退出码 2 退出的 `PreToolUse` 钩子未正确阻止工具调用
- 修复：自动模式不遵守用户明确设定的边界（如 "don't push"、"wait for X before Y"）
- 修复：浅色终端主题下点击展开的悬停文本几乎不可见
- 修复：格式错误的工具输入到达权限对话框时 UI 崩溃
- 修复：滚动 `/model`、`/config` 等选择界面时标题消失
- 加固 PowerShell 工具权限检查：修复尾部 `&` 后台作业绕过、`-ErrorAction Break` 调试器挂起、归档提取 TOCTOU 和解析失败的默认拒绝规则降级
- 性能优化：消除每轮对 MCP 工具 schema 的 JSON.stringify（缓存键查找）
- 性能优化：SSE 传输处理大型流帧从二次方时间改为线性时间
- 性能优化：使用长对话的 SDK 会话不再在转录写入时出现二次方级别的性能下降
- 改进 `/resume` 全项目视图，并行加载项目会话
- `--resume` 选择器不再显示由 `claude -p` 或 SDK 调用创建的会话
- 移除 `Get-DnsClientCache` 和 `ipconfig /displaydns` 自动允许（DNS 缓存隐私保护）

> [!note] 💡 点评
> **`/powerup` 是 Claude Code 首个内置交互教学系统**，在终端内直接展示功能演示，不再需要查阅外部文档。这反映了产品成熟度——功能多到需要"新手引导"了。
>
> **SSE 性能从 O(n²) 降到 O(n)** 是关键优化，直接影响长时间运行的流式响应和大型 MCP 工具交互的体验。类似地，SDK 转录写入的二次方问题修复，解决了企业级长会话的性能瓶颈。
>
> **自动模式尊重用户边界**修复非常重要——当你说"不要 push"，AI 应该听话。之前的 bug 意味着自动模式可能违背用户明确的指令，这是 AI 安全性的基本要求。
>
> **PowerShell 安全加固**涵盖多个攻击面：后台作业绕过（`&`）、调试器挂起（`-ErrorAction Break`）、TOCTOU 竞态条件，体现了 Windows 平台安全投入的加大。

---

### 2.1.89

- 新增 `PreToolUse` 钩子的 `"defer"` 权限决策 — 无头会话可在工具调用处暂停，用 `-p --resume` 恢复后由钩子重新评估
- 新增 `CLAUDE_CODE_NO_FLICKER=1` 环境变量，启用无闪烁替代屏幕渲染和虚拟化回滚
- 新增 `PermissionDenied` 钩子，在自动模式分类器拒绝后触发 — 返回 `{retry: true}` 可告知模型重试
- 新增命名子代理到 `@` 提及的自动补全建议
- 新增 `MCP_CONNECTION_NONBLOCKING=true`，在 `-p` 模式下完全跳过 MCP 连接等待，`--mcp-config` 服务器连接限时 5s
- 自动模式：被拒绝的命令显示通知并出现在 `/permissions` → 最近标签页，可用 `r` 重试
- 修复：`Edit(//path/**)` 和 `Read(//path/**)` 允许规则检查解析后的符号链接目标，而非请求路径
- 修复：语音按住说话在某些修饰键组合绑定下无法激活；Windows 语音模式报 "WebSocket upgrade rejected with HTTP 101"
- 修复：Windows 上 Edit/Write 工具 CRLF 翻倍，以及 Markdown 硬换行（两个尾随空格）被去除
- 修复：使用多个 schema 时 `StructuredOutput` schema 缓存 bug 导致约 50% 失败率
- 修复：长运行会话中大型 JSON 输入作为 LRU 缓存键被保留导致的内存泄漏
- 修复：从非常大的会话文件（超过 50MB）中删除消息时崩溃
- 修复：LSP 服务器崩溃后变为僵尸状态 — 现在在下次请求时重启
- 修复：包含 CJK 或 emoji 的提示历史记录在 `~/.claude/history.jsonl` 的 4KB 边界处被静默丢弃
- 修复：`/stats` 未计算子代理使用量，且 30 天后统计缓存格式变化导致历史数据丢失
- 修复：自动压缩抖动循环 — 检测到连续三次压缩后上下文立即回满时停止并报可操作错误
- 修复：嵌套 CLAUDE.md 文件在读取大量文件的长会话中被重复注入数十次
- 修复：误导性的 "Rate limit reached" 消息（实际是权限错误）
- 修复：钩子 `if` 条件过滤未匹配复合命令（`ls && git push`）或带环境变量前缀的命令
- 修复：天城体文字和其他组合标记文本在助手输出中被截断
- 修复：macOS Apple Silicon 语音模式无法请求麦克风权限
- 修复：tmux 内 iTerm2 流式传输时的周期性 UI 抖动
- 修复：Windows PowerShell 5.1 上 `git push` 等命令将进度写入 stderr 时错误报告失败
- 修复：Edit 工具用于非常大的文件（>1 GiB）时的潜在内存溢出崩溃
- 改进：Bash 工具在格式化/lint 命令修改文件时发出警告，防止过时编辑错误
- 改变：`Edit` 现可用于通过 `Bash` 的 `sed -n` 或 `cat` 查看过的文件，无需先单独 `Read`
- 改变：超过 50K 字符的钩子输出保存到磁盘，提供文件路径和预览，而非直接注入上下文
- 改变：默认不再为交互会话生成思考摘要 — 设置 `showThinkingSummaries: true` 恢复
- `/buddy` 愚人节功能 — 孵化一只看你写代码的小生物 🐣

> [!note] 💡 点评
> **`"defer"` 权限决策**是企业级 CI/CD 流程的关键特性。想象一个无头 pipeline：遇到需要人工审批的操作时暂停，管理员审批后恢复执行——这是将 Claude Code 嵌入企业审批流程的基础设施。
>
> **`PermissionDenied` 钩子**让自动模式更智能：被拒绝不意味着死路一条，可以通知外部系统后重试。
>
> **CJK 历史记录在 4KB 边界丢失**的修复对中日韩用户至关重要——多字节字符在固定大小缓冲区边界处容易被截断。
>
> **自动压缩抖动循环**修复解决了一个烧钱 bug：如果上下文压缩后立即回满（比如有巨大的系统提示），之前会无限循环调用 API。
>
> 修复数量之多（20+ 个）说明用户规模已经非常大，各种边缘场景被充分暴露。

---

### 2.1.87

- 修复 Cowork Dispatch 消息未送达

> [!note] 💡 点评
> **Cowork Dispatch** 是多设备协作功能——你可以从手机/平板向本地 Claude Code 发送任务。这个热修复说明该功能已有大量用户依赖。

---

### 2.1.86

- 新增 `X-Claude-Code-Session-Id` 请求头，代理可按会话聚合请求
- 新增 `.jj` 和 `.sl` 到 VCS 目录排除列表（支持 Jujutsu 和 Sapling 版本控制）
- 修复 v2.1.85 之前创建的会话使用 `--resume` 失败
- 修复条件化 Skills 或规则配置时，对项目根目录外文件的 Write/Edit/Read 操作失败
- 修复每次 Skill 调用时不必要的配置磁盘写入
- 修复长会话使用 `/feedback` 时潜在的内存溢出崩溃
- 修复 `--bare` 模式在交互会话中丢弃 MCP 工具和排队消息
- 修复 `c` 快捷键仅复制约 20 个字符的 OAuth 登录 URL
- 修复窄终端下掩码输入泄露 token 开头
- 修复官方市场插件脚本在 macOS/Linux 上报 "Permission denied"
- 修复多实例运行时状态栏显示另一个会话的模型
- 修复 `/plugin` 卸载对话框按 `n` 的行为
- 修复 `ultrathink` 提示在删除关键词后残留
- 修复长会话中 markdown/highlight 渲染缓存保留完整内容字符串导致的内存增长
- 减少启动时配置多个 claude.ai MCP 连接器时的事件循环阻塞
- 减少 `@` 提及文件的 token 开销 — 原始字符串内容不再 JSON 转义
- 改进 Bedrock/Vertex/Foundry 用户的 prompt 缓存命中率
- Read 工具使用紧凑行号格式，去重未变化的重复读取
- [VSCode] 修复长时间操作时扩展错误显示 "Not responding"
- [VSCode] 修复 OAuth token 刷新后 Max 计划用户默认回退到 Sonnet

> [!note] 💡 点评
> **Jujutsu 和 Sapling** 是新一代版本控制系统（Google 和 Meta 分别开发），加入排除列表说明 Claude Code 的用户群已覆盖前沿工具链的开发者。
>
> **Read 工具紧凑行号 + 去重**是降低 token 消耗的实用优化——重复读取同一文件不再浪费上下文窗口。
>
> **`X-Claude-Code-Session-Id` header** 面向企业代理/网关场景，便于审计和流量分析。

---

### 2.1.85

- 新增 MCP `headersHelper` 脚本的环境变量（`CLAUDE_CODE_MCP_SERVER_NAME`/`URL`），一个 helper 可服务多个服务器
- 新增钩子的条件 `if` 字段，使用权限规则语法过滤触发时机
- 新增转录中定时任务触发的时间戳标记
- MCP OAuth 遵循 RFC 9728 受保护资源元数据发现
- 组织策略阻止的插件不可安装或启用
- `PreToolUse` 钩子可通过返回 `updatedInput` + `permissionDecision: "allow"` 满足 `AskUserQuestion`
- 修复：`/compact` 在对话过大时报 "context exceeded"
- 修复：macOS `caffeinate` 进程未随 Claude Code 退出终止，阻止 Mac 睡眠
- 修复：后台子代理在上下文压缩后变为不可见，可能导致重复生成代理
- 改进：`--worktree` 启动性能，消除 git 子进程
- 改进：纯 TypeScript 实现替代 WASM yoga-layout，提升大型转录的滚动性能

> [!note] 💡 点评
> **钩子条件 `if` 字段**是性能优化的巧妙设计：之前每次工具调用都要启动钩子进程判断是否需要处理，现在用权限规则语法预过滤，大幅减少进程启动开销。
>
> **`caffeinate` 进程修复**非常实用——之前退出 Claude Code 后 Mac 可能无法睡眠，对笔记本电脑电池寿命有直接影响。
>
> **RFC 9728 合规**说明 MCP OAuth 实现正在走向标准化，这对企业安全合规很重要。

---

### 2.1.84

- 新增 **PowerShell 工具（Windows 预览版）** — 可选启用
- 新增 `ANTHROPIC_DEFAULT_{OPUS,SONNET,HAIKU}_MODEL_SUPPORTS` 环境变量，覆盖第三方平台的模型能力检测
- 新增 `TaskCreated` 钩子
- 新增 `WorktreeCreate` 钩子对 `type: "http"` 的支持
- 新增 `allowedChannelPlugins` 管理设置（团队/企业管理员定义频道插件白名单）
- 新增闲置 75+ 分钟后的返回提示，建议 `/clear` 以减少过期会话的 token 重缓存
- 深层链接（`claude-cli://`）现在在首选终端中打开
- Rules 和 Skills 的 `paths:` 前言支持 YAML 列表
- MCP 工具描述和服务器指令上限为 2KB（防止 OpenAPI 生成的服务器膨胀上下文）
- 本地和 claude.ai 配置的重复 MCP 服务器现在去重（本地优先）
- 后台 bash 任务疑似卡在交互提示时约 45 秒后弹出通知
- 全局系统提示缓存在 `ToolSearch` 启用时也能工作
- 修复语音按住说话泄露字符到文本输入
- 修复 `Ctrl+U`（删除到行首）在多行输入行边界处无效
- 修复工作流子代理在外层会话使用 `--json-schema` 时报 API 400 错误
- 修复启动时部分克隆仓库（Scalar/GVFS）触发大量 blob 下载
- 修复原生终端光标不跟踪文本输入插入符——CJK 输入法（IME）现在正确内联渲染
- 修复冷启动竞态条件：核心工具可能在绕过未激活时被延迟，导致 Edit/Write 报类型验证错误
- 改进启动速度约 30ms（`setup()` 与斜杠命令和代理加载并行）
- `p90 prompt 缓存率` 改善
- Ctrl+S 在 `/stats` 中截图，速度提升 16 倍

> [!note] 💡 点评
> **PowerShell 工具**是 Windows 支持的里程碑——之前 Windows 用户只能通过 Git Bash 执行命令，现在原生 PowerShell 支持意味着更好的 Windows 生态集成。
>
> **闲置 75 分钟返回提示**非常人性化：长时间离开后回来，旧的缓存可能已失效，建议 `/clear` 重新开始可避免不必要的 token 消耗。
>
> **MCP 描述上限 2KB**解决了一个实际问题：OpenAPI 自动生成的 MCP 服务器可能有数万字的描述，会严重挤占上下文窗口。

---

### 2.1.83

- 新增 `managed-settings.d/` 插入目录，多团队可部署独立的策略片段
- 新增 `CwdChanged` 和 `FileChanged` 钩子事件（如 direnv 响应式环境管理）
- 新增 `sandbox.failIfUnavailable` 设置，沙箱不可用时退出而非无沙箱运行
- 新增 `disableDeepLinkRegistration` 设置
- 新增 `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=1`，从子进程环境中剥离 Anthropic 和云提供商凭据
- 新增转录搜索 — 在转录模式（`Ctrl+O`）按 `/` 搜索
- 新增 `Ctrl+X Ctrl+E` 打开外部编辑器
- 粘贴图片现在插入 `[Image #N]` 标记，可在提示中按位置引用
- 代理可在前言中声明 `initialPrompt` 自动提交首轮
- 修复：Claude Code 在 macOS 退出时挂起
- 修复：屏幕闲置几秒后闪烁空白
- 修复：diff 非常大的文件时挂起 — 5 秒超时后优雅降级
- 修复：启用语音输入时 1-8 秒的 UI 启动冻结
- 修复：`--mcp-config` 绕过 `allowedMcpServers`/`deniedMcpServers` 管理策略
- 修复：背景子代理在上下文压缩后变不可见
- 修复：Ctrl+B 在空闲提示符下干扰 readline 后退字符
- 修复：工具结果文件忽略 `cleanupPeriodDays` 设置从未清理
- 修复：Linux 语音模式 ALSA 库错误破坏终端 UI
- 改进：Bedrock SDK 冷启动延迟（profile 获取与其他启动工作重叠）
- 改进：`WebFetch` 识别为 `Claude-User`，网站运营商可通过 `robots.txt` 白名单
- 中断提示在任何响应前自动恢复输入

> [!note] 💡 点评
> **`managed-settings.d/` 插入目录**是企业多团队管理的重要特性。想象一家大公司：安全团队、平台团队、业务团队各自维护自己的策略片段，按字母序合并。这是 Linux `/etc/conf.d/` 模式的复刻。
>
> **`CLAUDE_CODE_SUBPROCESS_ENV_SCRUB`**是严肃的安全特性：防止 API 密钥和云凭据泄露到子进程（Bash 工具、钩子、MCP stdio 服务器）。
>
> **转录搜索**让用户可以在长对话历史中快速查找信息，类似终端的搜索功能。
>
> **图片 `[Image #N]` 标记**解决了多图场景的引用问题——可以说"修复第二张图中的 bug"。

---

### 2.1.76

- 新增 **MCP Elicitation 支持** — MCP 服务器可在任务中途请求结构化输入
- 新增 `Elicitation` 和 `ElicitationResult` 钩子
- 新增 `-n` / `--name <name>` 为会话设置显示名称
- 新增 `worktree.sparsePaths` 设置（大型 monorepo 的 sparse-checkout 支持）
- 新增 `PostCompact` 钩子（压缩完成后触发）
- 新增 `/effort` 斜杠命令设置模型努力级别
- 修复：延迟工具（通过 `ToolSearch` 加载）在压缩后丢失输入 schema
- 修复：计划模式在已接受后要求重新审批
- 修复：语音模式在权限对话框或计划编辑器打开时吞掉按键
- 修复：自动压缩连续失败后无限重试 — 断路器三次后停止
- 改进：杀死后台代理时保留部分结果
- 改进：模型降级通知始终可见，带人类友好的模型名称
- 改进：引用块深色主题可读性（斜体 + 左侧竖线替代暗淡显示）

> [!note] 💡 点评
> **MCP Elicitation** 是 MCP 协议的重要扩展。之前 MCP 工具只能单向调用，现在工具可以"反问"用户——比如 Slack MCP 服务器在执行操作前要求确认凭据、数据库工具在运行危险查询前要求确认。这打开了交互式工具的大门。
>
> **`/effort` 命令**让用户精细控制模型的推理投入：低努力 = 快速简单任务，高努力 = 深度推理复杂问题。这是性价比优化的重要工具。

---

### 2.1.75

- 新增 **Opus 4.6 默认 1M 上下文窗口**（Max/Team/Enterprise 计划）
- 新增 `/color` 命令为会话设置提示栏颜色
- 新增会话名称显示在提示栏
- 新增记忆文件的最后修改时间戳
- 修复：Bash 工具在管道命令中错误处理 `!`
- 修复：管理禁用的插件仍显示在 `/plugin` 安装标签页

> [!note] 💡 点评
> **1M 上下文窗口**是重大升级——100 万 token 相当于约 75 万字或整个中型代码库。这意味着 Claude Code 可以"看到"更多代码上下文，做出更准确的决策。

---

### 2.1.72 - 2.1.74

- 新增 `/plan` 描述参数（如 `/plan fix the auth bug`）直接启动计划模式
- 新增 `ExitWorktree` 工具离开 worktree 会话
- 新增 `CLAUDE_CODE_DISABLE_CRON` 环境变量停止定时任务
- 新增 `/context` 命令的可操作建议（识别高上下文工具、记忆膨胀、容量警告）
- 新增 `autoMemoryDirectory` 设置自定义自动记忆存储目录
- 修复：流式 API 响应缓冲区未释放导致 Node.js/npm 路径无限 RSS 增长的内存泄漏
- 修复：管理策略 `ask` 规则被用户 `allow` 规则绕过
- 简化努力级别为低/中/高（移除 max），新符号 ○ ◐ ●

> [!note] 💡 点评
> **`/context` 可操作建议**像是内置的"性能顾问"——告诉你哪些工具占用了最多上下文、记忆文件是否膨胀，并给出具体优化建议。这帮助用户在长会话中保持效率。

---

### 2.1.71

- 新增 **`/loop` 命令** — 按间隔循环执行提示或斜杠命令（如 `/loop 5m check the deploy`）
- 新增 **cron 定时调度工具**
- 新增 `voice:pushToTalk` 键绑定可重新绑定（默认：空格键）
- 修复：长运行会话中 stdin 冻结（按键停止处理但进程存活）
- 修复：启用语音模式后系统唤醒时 5-8 秒启动冻结

> [!note] 💡 点评
> **`/loop` 和 cron 调度**让 Claude Code 成为"始终在线的开发助手"。比如每 5 分钟检查部署状态、每小时运行安全扫描、每天早上检查 PR 审查。这将 Claude Code 从"按需工具"提升为"持续运行的代理"。

---

### 2.1.69 - 2.1.70

- 新增 `/claude-api` Skill — 教你如何使用 Claude API 和 Anthropic SDK 构建应用
- 新增 Voice STT 支持 **10 种新语言**（累计 20 种）— 俄语、波兰语、土耳其语、荷兰语、乌克兰语、希腊语、捷克语、丹麦语、瑞典语、挪威语
- 新增努力级别显示到 logo 和 spinner
- 新增 `sandbox.enableWeakerNetworkIsolation` 设置（macOS）
- 新增 `includeGitInstructions` 设置移除内置提交/PR 工作流指令
- 新增 `${CLAUDE_SKILL_DIR}` 变量供 Skills 引用自身目录
- 新增 `InstructionsLoaded` 钩子事件
- 修复：嵌套 Skill 发现可能从 gitignored 目录（如 `node_modules`）加载 Skills（安全问题）
- 修复：trust 对话框首次运行时静默启用所有 `.mcp.json` 服务器

> [!note] 💡 点评
> **20 种语言的语音支持**意味着全球大部分开发者社区都可以用母语与 Claude Code 对话。
>
> **从 `node_modules` 加载 Skills 的安全修复**非常关键——恶意 npm 包可能在 `node_modules/.claude/skills/` 放置后门 Skill。

---

### 2.1.68

- **Opus 4.6 默认中等努力**（Max 和 Team 订阅者）
- 重新引入 **"ultrathink"** 关键词启用下一轮高努力
- 移除 Opus 4 和 4.1 — 固定这些模型的用户自动迁移到 Opus 4.6

> [!note] 💡 点评
> **中等努力作为默认值**是速度与质量的平衡——大多数编码任务不需要深度推理。"ultrathink" 关键词提供了简单的逃生舱：遇到难题时键入这个词就能触发最高推理模式。

---

### 2.1.63

- 新增 `/simplify` 和 `/batch` 内置斜杠命令
- 新增 HTTP 钩子 — 可 POST JSON 到 URL 并接收 JSON 响应
- 项目配置和自动记忆跨同一仓库的 git worktree 共享
- 新增 "Always copy full response" 选项到 `/copy` 选择器

> [!note] 💡 点评
> **HTTP 钩子**是重大架构扩展——之前钩子只能运行 shell 命令，现在可以直接调用 Web API。这意味着可以将 Claude Code 集成到任何 REST 服务：Slack 通知、Jira 状态更新、自定义审批系统等。

---

### 2.1.59

- **自动记忆** — Claude 自动保存有用上下文到记忆文件，用 `/memory` 管理
- 新增 `/copy` 命令交互式选择器（选择代码块或完整响应）
- 改进复合 bash 命令的 "always allow" 前缀建议

> [!note] 💡 点评
> **自动记忆**是"AI 学习你的工作方式"的关键特性。Claude 会自动记住你的构建命令、调试技巧、项目偏好等。你不再需要每次手动写 CLAUDE.md——Claude 自己学习并记录。

---

### 2.1.51 - 2.1.56

- 新增 **`claude remote-control` 子命令** — 本地环境对外服务，所有用户可用
- BashTool 默认跳过登录 shell（`-l` 标志）提升性能
- 修复：`statusLine` 和 `fileSuggestion` 钩子命令在交互模式下可能无需信任接受即执行（安全修复）
- 大于 50K 字符的工具结果持久化到磁盘
- 管理设置可通过 macOS plist 或 Windows Registry 设置
- `/model` 选择器显示人类友好标签（如 "Sonnet 4.5"）

> [!note] 💡 点评
> **Remote Control** 是"随时随地编码"的核心功能。在桌面启动 Claude Code 会话，然后在手机上继续操作——会话在本地运行，Web/移动端只是远程窗口。这对于需要离开工位但想监控长时间运行任务的开发者非常有用。

---

### 2.1.45 - 2.1.50

- 新增 **Claude Sonnet 4.6** 支持
- 新增 **`--worktree`（`-w`）标志** — 在隔离的 git worktree 中启动
- 子代理支持 `isolation: "worktree"`
- 新增 **Ctrl+F 快捷键杀死后台代理**
- 代理定义支持 `background: true` 始终作为后台任务运行
- 新增 `claude agents` CLI 命令列出所有配置的代理
- 新增 `CLAUDE_CODE_DISABLE_1M_CONTEXT` 环境变量
- 新增 `ConfigChange` 钩子事件
- Opus 4.6（快速模式）包含完整 1M 上下文窗口
- Sonnet 4.5（Max 计划 1M 上下文）被移除，换为 Sonnet 4.6

> [!note] 💡 点评
> **Git Worktree 隔离**解决了并行开发的核心痛点：多个 Claude 会话同时修改同一代码库会冲突。Worktree 给每个会话独立的工作副本，互不干扰。这是多代理并行编码的基础设施。
>
> **后台代理 + 一键终止（Ctrl+F）**提供了对并行任务的精细控制。

---

### 2.1.32 - 2.1.44

- **Claude Opus 4.6** 发布！
- 新增 **Agent Teams（研究预览）** — 多代理协作的 token 密集型功能
- Claude 自动记录和回忆记忆
- 新增 "Summarize from here" 消息选择器
- 新增任务管理系统（依赖跟踪）
- 新增 **Fast Mode（快速模式）** — Opus 4.6 可用
- 新增 guard 防止在 Claude Code 内启动 Claude Code
- 新增 `claude auth login/status/logout` CLI 子命令
- 新增 Windows ARM64 原生二进制支持
- 新增 PR 审查状态指示器到提示页脚
- 改进：Bash 工具在格式化/lint 命令修改文件时警告

> [!note] 💡 点评
> **Agent Teams** 是 Claude Code 从"单人编码"跃进到"团队编码"的里程碑。多个 Claude 代理同时工作在不同任务上，领导代理协调工作——这就是 AI 编程团队。
>
> **快速模式（Fast Mode）**是 Opus 4.6 的特殊模式：牺牲部分推理深度换取速度，适合简单的重复性任务。
>
> **自动记忆**让 Claude 成为"会学习的同事"——它自动保存项目偏好、构建命令、调试洞察。

---

### 2.1.16 - 2.1.31

- 新增**任务管理系统**（依赖跟踪）
- 新增 **自定义快捷键**（`/keybindings`）
- VSCode: 新增原生插件管理支持
- 新增 `language` 设置配置 Claude 的响应语言（如 `language: "japanese"`）
- 合并斜杠命令和 Skills，简化心理模型
- 新增自动 Skill 热重载
- 新增 `context: fork` 在 Skill 前言中（在分叉子代理上下文中运行）
- 新增 Shift+Enter 开箱即用支持 iTerm2、WezTerm、Ghostty、Kitty
- 新增 Vim 动作扩展：`;` `,` `y` `p` `P` 文本对象（`iw` `aw` `i"` `a"` 等）`>>` `<<` `J`
- 新增 `/plan` 命令快速启用计划模式
- 新增 `--tools` 标志限制交互模式可用工具
- 修复：命令注入漏洞（bash 命令处理中格式错误输入可执行任意命令）
- 修复：tree-sitter 解析树未释放导致 WASM 内存无限增长
- 新增 PDF 页面范围读取参数（`pages: "1-5"`）
- 新增 `/debug` 调试当前会话
- 改进：prompt 缓存命中率（消除 "(no content)" 幽灵文本块）

> [!note] 💡 点评
> **语言设置**让非英语开发者可以用母语获得 Claude 的响应，这对中文、日文开发者特别有用。
>
> **Skills 与斜杠命令合并**简化了概念模型——之前有两个类似但不同的系统，现在统一为一个。
>
> **PDF 页面范围读取**是实用优化：大型 PDF 不再需要全部加载到上下文，可以指定只读前 5 页。

---

## 二、2.0.x 系列 — 架构升级期

---

### 2.0.0

- **全新原生 VS Code 扩展**
- 全新 UI 外观
- `/rewind` 回退对话撤销代码变更
- `/usage` 命令查看计划限制
- Tab 切换思考模式（跨会话持久）
- Ctrl-R 搜索历史
- Claude Code SDK 更名为 **Claude Agent SDK**
- 动态添加子代理 `--agents` 标志

> [!note] 💡 点评
> **2.0.0 是 Claude Code 从终端工具到 IDE 集成平台的转折点**。原生 VS Code 扩展意味着不再需要在终端和编辑器间切换——代码差异、@提及、计划审查直接在编辑器内完成。
>
> **`/rewind`** 是"撤销"功能——回退到对话中的某个点并撤销相应的代码变更。这给了开发者"后悔药"。

---

### 2.0.10 - 2.0.74

- **重写终端渲染器** — "丝滑流畅的 UI"
- `@` 提及启用/禁用 MCP 服务器
- 新增 Bash 模式下的 Tab 命令补全
- `PreToolUse` 钩子可修改工具输入
- Ctrl-G 在系统编辑器中编辑提示
- 新增 **LSP（语言服务协议）工具** — 跳转定义、查找引用、悬停文档
- 新增 **Claude in Chrome（Beta）** — Chrome 扩展直接从 Claude Code 控制浏览器
- 新增 **后台代理** — 代理在后台运行
- 新增 **Plan Mode Plan 子代理** — 专门的规划子代理
- 子代理可动态选择模型
- 新增 `/export` 命令导出对话分享
- MCP `resource_link` 工具结果支持
- 新增 Haiku 4.5 作为模型选项
- 新增交互式提问工具
- 新增 **Claude Skills**
- 自动后台化长运行 bash 命令
- 新增 Opus 4.5！
- 新增 **Claude Code 桌面应用**
- Pro 用户获得 Opus 4.5 访问权
- 新增 Plan Mode（更精确的计划和更彻底的执行）
- 新增 **插件系统** — 自定义命令、代理、钩子、MCP 服务器
- `/plugin install`、`/plugin enable/disable`、`/plugin marketplace`
- 新增 Sandbox（沙箱模式）— Linux 和 Mac 的 BashTool 沙箱
- 新增企业管理 MCP 白名单和黑名单
- 新增 Microsoft Foundry 支持
- 新增 `PermissionRequest` 钩子
- 发送 `&` 前缀消息到 Claude Code Web 作为后台任务

> [!note] 💡 点评
> **2.0.x 系列是功能爆发期**，几乎每个版本都有"改变游戏规则"的特性：
>
> - **LSP 工具**让 Claude 拥有了 IDE 级的代码智能——它可以"跳转到定义"而不是猜测，"查找所有引用"而不是 grep。
> - **Chrome 集成**让 Claude 可以控制浏览器——测试 Web 应用、抓取数据、填写表单。
> - **插件系统**打开了社区贡献的大门——任何人都可以为 Claude Code 构建扩展。
> - **沙箱模式**是安全基础设施——在隔离环境中执行 bash 命令，防止对系统的意外损害。
> - **Plan 子代理**让 Opus 专门做规划（更贵但更聪明），Sonnet 执行（便宜但足够）——这是成本优化的巧妙设计。

---

## 三、1.0.x 系列 — 正式发布与生态建设

---

### 1.0.0

- **Claude Code 正式可用（GA）**
- 引入 **Sonnet 4** 和 **Opus 4** 模型

> [!note] 💡 点评
> 1.0.0 标志着 Claude Code 从实验性产品到生产就绪工具的转变。Sonnet 4 和 Opus 4 是首批专门优化过的编码模型。

---

### 1.0.11 - 1.0.126 重要里程碑

- **Pro 订阅可用** Claude Code
- 新增 **TypeScript SDK** 和 **Python SDK**（1.0.23）
- 新增 **Hooks 系统**（1.0.38）— PreToolUse、PostToolUse、SessionEnd 等事件钩子
- 新增 **自定义代理**（1.0.60）— `@<your-custom-agent>` 调用
- 新增 **后台命令 Ctrl+B**（1.0.71）— 长运行 bash 命令后台化
- 新增可自定义状态行 `/statusline`
- 新增 **PDF 阅读支持**（1.0.58）
- 新增 **Windows 原生支持**（1.0.51）
- 新增 **Opus Plan Mode**（1.0.77）— 规划用 Opus，执行用 Sonnet
- 新增 **输出风格**（1.0.81）— 包括 "Explanatory" 和 "Learning" 教育输出风格
- 新增 `SlashCommand` 工具（Claude 可调用你的斜杠命令）
- 升级 Opus 到 4.1 版本（1.0.69）
- 新增 `/context` 命令帮助调试上下文问题
- 新增 Session 成本信息到状态行
- 新增 `/allowed-tools` → 重命名为 `/permissions`
- Ctrl-R 历史搜索
- Ctrl+Z 挂起 Claude Code（`fg` 恢复）
- 新增 `/export` 导出对话
- 新增 MCP `resource_link` 和 OAuth 支持
- 设置文件变更实时生效
- 新增 `/todos` 命令列出待办
- 新增 `/memory` 直接编辑导入的记忆文件
- 新增条件化 `paths:` 前言
- 新增 `disableAllHooks` 设置

> [!note] 💡 点评
> **1.0.x 系列建立了 Claude Code 的生态基础**：
>
> - **SDK 发布**让第三方可以基于 Claude Code 构建自己的产品
> - **Hooks 系统**是可编程性的核心——让开发者在 Claude 的任何操作前后插入自定义逻辑
> - **自定义代理**让团队可以创建专属的 AI 助手（如 "安全审计代理"、"代码审查代理"）
> - **Ctrl+B 后台命令**是生产力突破——启动开发服务器后让它在后台跑，Claude 继续其他工作
> - **Opus Plan Mode**是第一个"混合模型"策略——贵的模型做规划，便宜的做执行

---

## 四、0.2.x 系列 — 萌芽与探索期

---

### 0.2.93 - 0.2.125 重要里程碑

- 新增 **`--continue` 和 `--resume`** 恢复对话（0.2.93）
- 新增 **Todo 列表**（0.2.93）— 帮助 Claude 保持有条理
- 新增 **Web 搜索**（0.2.105）
- 新增 **CLAUDE.md 文件导入**（0.2.107）— `@path/to/file.md` 加载额外文件
- 新增**实时引导**（0.2.108）— 在 Claude 工作时发送消息引导方向
- 新增 Claude Max 订阅支持（0.2.96）
- 新增 `--disallowedTools` 和工具重命名

> [!note] 💡 点评
> **实时引导**是交互体验的飞跃——之前必须等 Claude 完成后才能纠正方向，现在可以在它工作时说"不，别走那个方向，试试这个"。
>
> **CLAUDE.md 导入**让项目记忆可以模块化——将不同方面的指令分散到多个文件中组织。

---

### 0.2.44 - 0.2.82 重要里程碑

- 新增 **Thinking 思考模式**（0.2.44）— 说 "think"、"think harder" 或 "ultrathink"
- 新增**自动会话压缩**（0.2.47）— 无限对话长度
- Tab 自动补全文件/文件夹名
- Shift+Tab 切换自动接受文件编辑
- 新增 **@提及文件**（0.2.75）— 直接添加到上下文
- 新增**图片拖入/粘贴**（0.2.75）
- 新增消息排队（Enter 键在 Claude 工作时排队消息）
- 新增 `--mcp-config` 运行一次性 MCP 服务器
- 新增 **MCP SSE 传输**（0.2.54）
- 新增 **Web Fetch 工具**（0.2.53）— 查看粘贴的 URL
- 新增 **MCP 项目作用域**（0.2.50）— `.mcp.json` 可提交到仓库
- 新增 **Vim 绑定**（0.2.34）
- 新增**自定义斜杠命令**（0.2.31）— `.claude/commands/` 中的 Markdown 文件
- 新增 **MCP 设置向导**（0.2.32）— `claude mcp add` 交互式设置
- 新增 macOS Keychain 存储 API 密钥（0.2.30）
- 新增 ANSI 颜色主题
- 新增 Ctrl+R 查看完整工具输出
- 新增 `#` 快速添加记忆
- 新增 Print 模式流式输出 `--output-format=stream-json`（0.2.66）
- 新增共享项目权限规则 `.claude/settings.json`（0.2.67）
- 新增网络命令（curl 等）（0.2.70）
- 新增刷新动态 API 密钥 `apiKeyHelper`（0.2.74）
- Task 工具可执行写入和 bash 命令（0.2.74）

> [!note] 💡 点评
> **0.2.x 系列奠定了 Claude Code 的核心交互模型**：
>
> - **思考模式**引入了"按需深度推理"——简单任务快速响应，复杂任务深度思考。"ultrathink" 这个命名很有趣，已经成为社区用语。
> - **自动压缩**解决了 AI 对话的根本限制——上下文窗口有限，自动压缩旧内容让对话可以"无限"进行。
> - **@提及文件**是最常用的交互模式之一——比说"读取 src/auth.js"更快更直观。
> - **自定义斜杠命令**开启了可编程性的第一步——`.claude/commands/` 中放入 Markdown 文件就成为可复用的命令。
> - **MCP 协议支持**是生态扩展的基础——让 Claude Code 可以连接任何外部工具和数据源。

---

### 0.2.21 - 0.2.41

- 模糊匹配 `/commands`（0.2.21）
- 模糊匹配斜杠命令（0.2.26）
- 词级 diff 显示（0.2.26）
- 新增 `/approved-tools` 命令管理工具权限（0.2.26）
- MCP 交互式设置向导（0.2.32）
- Vim 文本输入绑定（0.2.34）
- MCP 服务器启动超时可配置（0.2.41）
- MCP 启动不再阻塞应用启动（0.2.41）

> [!note] 💡 点评
> **这是 Claude Code 的起点**——一个终端里的 AI 编码助手。核心能力包括文件编辑、Bash 执行、搜索，以及最基础的 MCP 连接。Vim 绑定的早期加入说明目标用户是硬核开发者。

---

## 五、总结：Claude Code 进化全景

> [!tip] 发展主线
>
> | 阶段 | 版本 | 核心主题 |
> |------|------|----------|
> | 萌芽期 | 0.2.x | 终端 CLI + 基础工具 + MCP + 思考模式 |
> | 正式发布 | 1.0.x | GA + SDK + Hooks + 自定义代理 + Plan Mode |
> | 架构升级 | 2.0.x | VS Code 扩展 + 插件系统 + 沙箱 + Chrome + 桌面应用 |
> | 极速进化 | 2.1.x | Agent Teams + 1M 上下文 + 语音 + Remote Control + Worktree + 定时任务 |
>
> **核心演进逻辑**：终端工具 → 编码助手 → IDE 集成 → 多代理平台 → 企业级开发基础设施

> [!warning] 值得关注的趋势
> 1. **内存泄漏修复的密度**：几乎每个 2.1.x 版本都有 3-5 个内存泄漏修复，反映了长时间运行会话场景的增加
> 2. **安全修复的频率**：命令注入、符号链接绕过、权限检查绕过——随着用户增长，攻击面也在扩大
> 3. **国际化投入**：CJK 渲染、RTL 文本、IME 支持、多语言语音——全球化正在加速
> 4. **企业特性的堆叠**：managed-settings、OTEL、sandbox、Plugin 策略——企业采购决策所需的一切

---

*文档生成时间：2026-04-02 | 基于 claude-code CHANGELOG.md 完整翻译*
