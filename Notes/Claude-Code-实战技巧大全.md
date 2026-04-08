---
title: "Claude Code 实战技巧大全：从入门到精通"
subtitle: 基于 90+ 版本更新提炼的高效使用方法
date: 2026-04-02
tags:
  - claude-code
  - tips
  - productivity
  - AI-coding
  - workflow
aliases:
  - Claude Code Tips
  - CC 实战技巧
type: guide
status: complete
lang: zh-CN
related:
  - "[[Claude-Code-更新日志翻译与点评]]"
  - "[[claude-code-claude-md-guide]]"
  - "[[claude-code-keybindings]]"
  - "[[claude-code-opus-guide]]"
---

# Claude Code 实战技巧大全

> [!abstract] 本文定位
> 本文从 Claude Code 90+ 个版本的更新日志中提炼实战技巧，**侧重"你可能不知道的功能"和"显著提升效率的工作流"**。不重复基础教程，也不重复 [[claude-code-opus-guide|Opus 使用指南]] 中已覆盖的规划方法论。
>
> 适合已有 Claude Code 基础使用经验、想解锁更多能力的开发者。

---

## 一、上下文管理 — 让 Claude 看得更多、记得更久

### 1.1 善用 `/effort` 控制推理深度

Claude Code 提供三档努力级别，直接影响响应速度和推理质量：

```
/effort low     ← ○ 简单任务：重命名、格式化、简单查询
/effort medium  ← ◐ 多数编码：功能实现、bug 修复（Opus 4.6 默认）
/effort high    ← ● 困难问题：架构设计、复杂调试
/effort auto    ← 重置为模型默认
```

> [!tip] 技巧
> 在提示中输入 **"ultrathink"** 可为单次回复临时启用最高推理模式，无需修改全局设置。
> 适合场景：遇到一个棘手 bug，需要模型深度推理一次，之后恢复正常速度。

### 1.2 用 `/context` 诊断上下文健康

```
/context
```

这个命令是内置的"上下文顾问"，会告诉你：
- 📊 当前上下文使用百分比和剩余量
- 🔍 哪些工具/MCP 占用最多上下文
- 💡 具体优化建议（如 "记忆文件过大，建议清理"）

**何时使用**：当你感觉 Claude 的回复质量在下降（变短、遗漏细节、重复之前的错误），通常是上下文快满了。

### 1.3 自动记忆：让 Claude 自己学习你的偏好

从 v2.1.59 开始，Claude 会**自动保存有用上下文到记忆文件**——构建命令、调试技巧、项目偏好。你不再需要每次手动更新 CLAUDE.md。

```
/memory          ← 管理自动记忆
```

自定义记忆存储位置：

```json
// settings.json
{
  "autoMemoryDirectory": "/path/to/custom/memory/dir"
}
```

> [!example] 实际效果
> 第一次告诉 Claude "这个项目用 pnpm 不用 npm"，它会记住。下次开新会话时自动使用 pnpm。
> 你调试发现某个 API 需要特定 header，Claude 自动保存到记忆，后续请求不再遗漏。

### 1.4 手动压缩与自动压缩

```
/compact          ← 立即压缩当前对话，释放上下文空间
/compact [指令]   ← 带自定义总结指令压缩
```

**自动压缩**：当上下文使用超过 ~80% 时自动触发。但注意——如果你有非常大的系统提示或 MCP 工具集，压缩后上下文可能立即回满。v2.1.89 加入了**断路器**：连续三次压缩后回满会自动停止并报错。

> [!warning] 陷阱
> 压缩会丢失细节。如果你正在做需要精确记住每一步的任务（如多文件重构），考虑在关键节点用 `/compact` 手动压缩，并在压缩指令中强调 "保留所有未完成的文件路径和修改状态"。

---

## 二、会话管理 — 永不丢失工作进度

### 2.1 命名、恢复与分叉

```bash
# 命名当前会话
/rename payment-integration

# 从终端恢复指定会话
claude --resume payment-integration

# 恢复最近一次会话
claude --continue

# 在 REPL 内恢复
/resume

# 分叉对话（保留原始会话，新开一路）
/branch
```

> [!tip] 技巧
> `/resume` 选择器支持快捷键：
> - **P** 预览会话内容
> - **R** 重命名会话
> - **搜索** 按分支名过滤

### 2.2 Remote Control — 在手机上继续编码

```bash
# 启动远程控制服务器
claude remote-control

# 或在已有会话中开启
/remote-control

# 带名称启动
claude --remote-control "My Feature"
```

启动后会显示 **URL 和 QR 码**。在 claude.ai/code 或 Claude 手机 App 中打开即可接管。

**关键特性**：
- 会话在本地运行，Web/手机只是远程窗口
- MCP 服务器、工具、项目配置全部保留
- 笔记本合盖→网络恢复后自动重连

> [!example] 使用场景
> 在办公室启动一个大型重构任务，设为 remote-control。下班路上在手机上检查进度、回答权限请求、调整方向。到家后在另一台电脑的浏览器上继续操作。

### 2.3 Teleport — Web 和本地无缝切换

```
/teleport         ← 将 Web 会话传送到本地 CLI
```

在 claude.ai/code 上启动一个任务，做到一半需要访问本地文件或 MCP 工具。用 `/teleport` 把会话拉到本地继续。

---

## 三、多代理与并行开发

### 3.1 Git Worktree 隔离

```bash
# 启动隔离的 worktree 会话
claude --worktree feature-auth

# 自动生成随机名称
claude --worktree

# 同时启动另一个
claude --worktree bugfix-123
```

每个 worktree 会话有独立的工作目录和分支，互不干扰。适合：
- 同时开发多个功能
- 一边修 bug 一边做新 feature
- 让多个 Claude 代理并行工作

> [!info] 清理规则
> - 无修改的 worktree → 退出时自动清理
> - 有修改或提交 → 提示你选择保留或删除
> - 在 `.gitignore` 中添加 `.claude/worktrees/` 避免混乱

**配合 `.worktreeinclude`**：

```text
# 项目根目录/.worktreeinclude
.env
.env.local
config/secrets.json
```

Gitignore 的文件不会自动复制到 worktree，但 `.worktreeinclude` 中列出的会。

### 3.2 Agent Teams — 多代理协作

```bash
# 启用（需要设置环境变量）
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude
```

Agent Teams 让多个 Claude 代理像团队一样协作：
- **领导代理**协调工作分配
- **成员代理**各自在独立 worktree 中工作
- 成员之间可发送消息协调

> [!warning] 注意
> Agent Teams 是 token 密集型功能，消耗远高于单代理模式。适合大型任务，不适合日常小修改。

### 3.3 后台代理与任务管理

```
Ctrl+B     ← 将当前运行的任务放到后台
Ctrl+F     ← 终止所有后台代理（按两次确认）
```

**后台任务场景**：
- 启动开发服务器后台运行，Claude 继续其他工作
- 启动一个子代理做代码审查，同时你继续写新代码
- 长时间运行的测试在后台执行

```
/tasks           ← 查看所有后台任务状态
```

### 3.4 定时任务

```
/loop 5m check the deploy   ← 每 5 分钟检查部署状态
/loop 1h run security scan  ← 每小时运行安全扫描
```

更高级的 cron 调度可在会话内使用 cron 工具配置。

> [!tip] 实用场景
> ```
> /loop 10m check for new PR comments and summarize
> /loop 30m run tests and report failures
> ```

---

## 四、工具与集成

### 4.1 MCP 服务器管理

```bash
# 添加 MCP 服务器
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp
claude mcp add --transport stdio github -- npx @anthropic/mcp-github

# 管理
claude mcp list
/mcp              ← 在 REPL 内管理（含 OAuth 认证）
/mcp enable github
/mcp disable github
```

**Tool Search 自动模式**（默认开启）：当 MCP 工具描述超过上下文的 10%，工具定义被延迟加载。Claude 只在需要时通过 `ToolSearch` 搜索并加载工具——大幅降低多 MCP 场景的上下文消耗。

> [!tip] MCP 优化
> MCP 工具描述和服务器指令上限为 **2KB**。如果你的 OpenAPI 生成的 MCP 服务器描述很长，精简到 2KB 以内，把关键信息放在开头。

### 4.2 Sandbox 沙箱模式

```bash
claude --sandbox      ← 启用沙箱
claude --no-sandbox   ← 禁用沙箱
```

沙箱在隔离环境中执行 bash 命令，防止对系统的意外损害。适合：
- 执行不信任的代码
- 运行可能修改系统配置的命令
- 在 CI/CD 环境中增加安全层

```json
// settings.json
{
  "sandbox": {
    "failIfUnavailable": true,  // 沙箱不可用时退出而非无沙箱运行
    "excludedCommands": ["terraform"],  // 排除特定命令
    "enableWeakerNetworkIsolation": true  // 允许 TLS 验证（MITM 代理）
  }
}
```

### 4.3 Plugin 插件系统

```
/plugin install       ← 安装插件
/plugin marketplace   ← 浏览插件市场
/plugin enable/disable
/plugin validate      ← 验证插件结构
```

插件可以提供：命令、代理、钩子、MCP 服务器。插件发现页面：https://code.claude.com/docs/en/plugins

### 4.4 Chrome 集成

需要安装 Chrome 扩展：https://claude.ai/chrome

安装后在 Claude Code 中可以：
- 控制浏览器导航
- 截取网页截图
- 填写表单
- 提取网页数据
- 调试 Web 应用

### 4.5 LSP 代码智能

Claude Code 内置 LSP（语言服务协议）工具：
- **跳转到定义** — 不再猜测，直接跳转
- **查找引用** — 精确找到所有使用位置
- **悬停文档** — 查看类型和文档信息

安装语言对应的 LSP 服务器后自动可用。比通过 grep 搜索更精确。

---

## 五、Hooks — 自动化工作流

### 5.1 基本概念

Hooks 是在 Claude 操作前后自动执行的自定义逻辑。配置在 `settings.json` 的 `hooks` 字段。

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "prettier --write $CLAUDE_FILE_PATH"
          }
        ]
      }
    ]
  }
}
```

### 5.2 常用 Hook 场景

| 事件 | 场景 | 示例 |
|------|------|------|
| `PreToolUse` | 编辑前自动备份 | 拷贝文件到 `.backup/` |
| `PostToolUse` (Edit/Write) | **保存后自动格式化** | `prettier --write` |
| `PostToolUse` (Bash) | 命令后自动检查 | lint / type-check |
| `Stop` | **任务完成后通知** | 发 Slack 消息 |
| `SessionStart` | 会话启动时初始化环境 | 加载 `.env`、激活 venv |
| `UserPromptSubmit` | 提交前预处理 | 记录提示日志 |
| `CwdChanged` | 切换目录时切换环境 | 配合 direnv |
| `FileChanged` | 文件变更时自动操作 | 配置文件变更后重启服务 |

### 5.3 HTTP Hooks — 连接任何 Web 服务

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "http",
            "url": "https://hooks.slack.com/services/xxx/yyy/zzz",
          }
        ]
      }
    ]
  }
}
```

HTTP 钩子 POST JSON 到指定 URL，无需写 shell 脚本。直接集成 Slack、Jira、PagerDuty 等。

### 5.4 条件钩子 — 减少不必要的进程启动

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "if": "Bash(git push*)",
        "hooks": [
          {
            "type": "command",
            "command": "/path/to/pre-push-check.sh"
          }
        ]
      }
    ]
  }
}
```

`if` 字段使用权限规则语法预过滤，只在匹配时才启动钩子进程——显著减少开销。

---

## 六、效率快捷键速查

### 6.1 最有价值的快捷键

| 快捷键 | 功能 | 场景 |
|--------|------|------|
| `Ctrl+B` | **后台化当前任务** | 启动 dev server 后继续其他工作 |
| `Ctrl+F` | 终止所有后台代理 | 代理失控时紧急刹车 |
| `Ctrl+O` | 切换转录模式（完整对话历史） | 回顾之前的工具输出和推理 |
| `Ctrl+G` | 在外部编辑器编辑提示 | 编写复杂的多行提示 |
| `Ctrl+R` | 搜索历史记录 | 找回之前用过的提示 |
| `Ctrl+S` | 暂存当前输入 | 中途想发另一条消息 |
| `Ctrl+X Ctrl+E` | 外部编辑器（readline 别名） | 同 Ctrl+G |
| `Ctrl+X Ctrl+K` | 终止所有后台代理 | 同 Ctrl+F |
| `Shift+Tab` | 循环切换权限模式 | 快速切到 auto-accept |
| `Option/Alt+P` | 切换模型 | 不用 `/model`，写提示时直接切 |
| `Option/Alt+T` | 切换思考模式 | 临时开关深度推理 |
| `!` | **进入 Bash 模式** | 直接输入 shell 命令 |
| `Tab` | Bash 模式命令补全 | 使用历史命令 |

### 6.2 自定义快捷键

```json
// ~/.claude/keybindings.json
{
  "chat:newline": ["shift+enter"],
  "voice:pushToTalk": ["meta+k"],
  "chat:submit": ["enter"]
}
```

---

## 七、省 Token 和省钱技巧

### 7.1 上下文优化清单

- [ ] **用 `/effort low` 处理简单任务**：重命名、格式化不需要深度推理
- [ ] **@提及精确文件而非目录**：`@src/auth.js` 优于 `@src/`
- [ ] **PDF 指定页面范围**：`pages: "1-5"` 不要加载整个 100 页 PDF
- [ ] **及时 `/compact`**：在关键节点手动压缩，带上定制总结指令
- [ ] **清理自动记忆**：定期用 `/memory` 检查，删除过期记忆
- [ ] **MCP 工具描述 ≤ 2KB**：精简描述，关键信息前置
- [ ] **使用 Tool Search**：保持默认开启，让 MCP 工具延迟加载

### 7.2 模型选择策略

| 任务 | 推荐模型 | 努力级别 | 原因 |
|------|---------|---------|------|
| 简单代码修改 | Sonnet 4.6 | low | 快速、便宜 |
| 常规功能开发 | Opus 4.6 | medium | 质量-速度平衡 |
| 架构设计/复杂调试 | Opus 4.6 | high / ultrathink | 最深度推理 |
| Plan 模式规划 | Opus 4.6 | auto | 模型自动判断 |
| 子代理执行 | Sonnet 4.6 | medium | 成本可控的执行 |
| 快速探索/搜索 | Haiku 4.5 | low | 最低成本 |

### 7.3 长会话生存指南

1. **不要 6 小时不间断对话**。当 `/context` 显示 >70%，主动 `/compact`
2. **闲置 75 分钟后回来**，Claude 会提示 `/clear` — 听它的建议
3. **分叉而非死磕**：如果对话偏离方向，用 `/branch` 分叉，保留原始进度
4. **子代理做脏活**：探索性搜索、大量文件读取交给子代理，保持主线上下文干净

---

## 八、Plan Mode 进阶

### 8.1 快速进入和退出

```
/plan                 ← 进入计划模式
/plan fix the auth bug ← 带描述直接启动
Shift+Tab             ← 快速选择 "auto-accept edits"
```

### 8.2 计划模式 + 子代理混合策略

```
1. /plan 描述整体任务
2. Claude 生成计划 → 审查并反馈
3. 接受计划后 → Claude 自动拆分子任务
4. 每个子任务可以分配给不同的子代理
5. 子代理可在独立 worktree 中并行执行
```

> [!tip] 计划模式中的反馈
> 拒绝计划时可以**输入反馈文本**告诉 Claude 为什么不行、想要什么改变。支持 Shift+Enter 多行输入。

---

## 九、语音模式

```
/voice          ← 开关语音模式
```

- **按住说话（Push-to-Talk）**：默认空格键，可在 `keybindings.json` 中重绑
- **20 种语言**支持（包括中文）
- 配置口述语言：设置 `language` 字段

> [!tip] 适合场景
> 在做代码审查时口述思路，比打字快 3 倍。
> "看一下 auth.js 的第 45 行，这里有个竞态条件，session 刷新和 token 验证可能重叠。帮我加个锁。"

---

## 十、CI/CD 与自动化集成

### 10.1 Headless 模式（-p）

```bash
# 单次执行
claude -p "分析 build-error.txt 的根因" < build-error.txt

# 流式输出
claude -p --output-format stream-json "review this PR"

# 带 JSON schema 结构化输出
claude -p --json-schema schema.json "extract API endpoints"

# 预算限制
claude -p --max-budget-usd 5 "refactor the auth module"
```

### 10.2 SDK 集成

```bash
# TypeScript
npm install @anthropic-ai/claude-agent-sdk

# Python
pip install claude-code-sdk
```

### 10.3 实用 CI 场景

```bash
# PR 审查
git diff main --name-only | claude -p "review these changed files for security issues"

# 翻译
claude -p "translate new strings into French and raise a PR for review"

# 日志分析
tail -200 app.log | claude -p "Slack me if you see any anomalies"

# 定时安全扫描（GitHub Actions）
claude -p "run a dependency audit and create issues for critical vulnerabilities"
```

---

## 十一、企业场景

### 11.1 Managed Settings（管理设置）

组织管理员可通过以下方式统一配置策略：

```
/etc/claude-code/managed-settings.json       ← Linux
C:\Program Files\ClaudeCode\managed-settings.json  ← Windows
macOS plist                                  ← macOS MDM

# 多团队独立策略
managed-settings.d/security.json
managed-settings.d/platform.json
```

### 11.2 安全配置清单

```json
{
  "sandbox": { "failIfUnavailable": true },
  "permissions": { "defaultMode": "plan" },
  "disableDeepLinkRegistration": true,
  "deniedMcpServers": ["untrusted-server"],
  "allowedMcpServers": ["approved-*"],
  "CLAUDE_CODE_SUBPROCESS_ENV_SCRUB": "1"
}
```

### 11.3 OTEL 遥测

Claude Code 支持 OpenTelemetry，可导出到 Datadog、New Relic 等。关键指标：
- 每次工具使用的 token 消耗
- 会话时长和活跃时间
- 模型降级和速率限制事件

---

## 十二、常见问题速查

| 症状 | 解决方案 |
|------|---------|
| 回复质量变差 | `/context` 检查上下文 → `/compact` 压缩 |
| 启动慢 | 检查 MCP 服务器数量，用 `MCP_CONNECTION_NONBLOCKING=true` |
| 内存占用高 | 定期 `/clear` 或重启会话 |
| 文件编辑报错 "File changed" | 格式化钩子冲突，升级到 v2.1.90+ |
| 权限对话框太多 | 用 `/permissions` 配置 always-allow 规则 |
| Windows 命令失败 | 启用 PowerShell 工具（v2.1.84+） |
| CJK 输入法不工作 | 升级到最新版（v2.1.84+ 修复原生光标跟踪）|
| SSH 下粘贴图片失败 | 用 `scp` 传输图片文件后 @提及 |
| tmux 中 UI 闪烁 | 设置 `CLAUDE_CODE_NO_FLICKER=1` |
| Mac 无法睡眠 | 升级到 v2.1.83+（修复 caffeinate 进程泄漏）|

---

## 十三、必知环境变量

| 变量 | 作用 |
|------|------|
| `CLAUDE_CODE_NO_FLICKER=1` | 无闪烁渲染 |
| `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=1` | 子进程剥离凭据 |
| `CLAUDE_CODE_DISABLE_CRON=1` | 禁用定时任务 |
| `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` | 禁用后台任务 |
| `CLAUDE_CODE_SIMPLE=1` | 极简模式（禁用 MCP/钩子/记忆） |
| `CLAUDE_CODE_DISABLE_1M_CONTEXT=1` | 禁用 1M 上下文 |
| `CLAUDE_CODE_FILE_READ_MAX_OUTPUT_TOKENS` | 自定义文件读取 token 上限 |
| `BASH_DEFAULT_TIMEOUT_MS` | Bash 命令默认超时 |
| `CLAUDE_STREAM_IDLE_TIMEOUT_MS` | 流式空闲超时（默认 90s）|
| `MCP_CONNECTION_NONBLOCKING=true` | `-p` 模式跳过 MCP 连接等待 |
| `IS_DEMO=1` | 演示模式（隐藏邮箱和组织信息） |

---

## 十四、推荐工作流模板

### 14.1 日常 Feature 开发

```
1. claude --worktree feature-xxx
2. /plan implement user avatar upload
3. 审查计划 → 反馈 → 接受
4. Claude 执行（自动模式或逐步确认）
5. 完成后 Claude 自动提交
6. 退出 → worktree 自动清理或保留
```

### 14.2 大型重构

```
1. claude （主会话）
2. 用 /plan 分析影响范围
3. 拆成 3-5 个独立阶段
4. 每个阶段开独立 worktree 或子代理
5. /loop 10m run tests   ← 持续监控测试
6. 每个阶段完成后 /compact 释放上下文
7. 最终合并各 worktree 的提交
```

### 14.3 Bug 修复

```
1. 粘贴错误日志或描述症状
2. "ultrathink" ← 一次性启用深度推理
3. Claude 分析根因 → 定位文件和行号
4. 修复 → 运行测试验证
5. /commit-push-pr   ← 一键提交并创建 PR
```

### 14.4 代码审查自动化

```bash
# .github/workflows/claude-review.yml
- name: Claude Code Review
  run: |
    git diff ${{ github.event.pull_request.base.sha }} --name-only \
      | claude -p "Review these files for security issues, bugs, and style violations. Be concise."
```

---

> [!success] 核心心法
>
> 1. **控制上下文** — 所有技巧的根本。上下文满了什么都不好使
> 2. **分而治之** — 子代理 + Worktree 并行，比单线程快 N 倍
> 3. **让 Claude 学习** — 自动记忆 + CLAUDE.md + Skills，不要重复自己
> 4. **匹配努力等级** — 简单任务低努力，复杂任务 ultrathink
> 5. **持续集成** — Hooks + MCP + CI/CD，让 Claude 成为团队基础设施

---

*本文基于 Claude Code v2.1.90 编写 | 2026-04-02*
*关联笔记：[[Claude-Code-更新日志翻译与点评]] | [[claude-code-opus-guide]] | [[claude-code-keybindings]]*
