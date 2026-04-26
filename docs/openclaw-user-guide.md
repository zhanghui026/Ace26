# OpenClaw 日常维护指南

> 适用版本: 2026.4.x
> 最后更新: 2026-04-17

---

## 📖 目录

1. [交互方式概述](#1-交互方式概述)
2. [命令行交互 (CLI)](#2-命令行交互-cli)
3. [TUI 交互模式](#3-tui-交互模式)
4. [网页交互 (Control UI)](#4-网页交互-control-ui)
5. [配置新模型](#5-配置新模型)
6. [添加 Claude Skill](#6-添加-claude-skill)
7. [常用维护命令](#7-常用维护命令)

---

## 1. 交互方式概述

OpenClaw 支持三种主要交互方式：

| 方式 | 命令 | 适用场景 |
|------|------|----------|
| **命令行 (CLI)** | `openclaw agent` | 快速单次任务、脚本集成 |
| **TUI 终端** | `openclaw tui` | 沉浸式对话、多轮交互 |
| **网页界面** | `openclaw dashboard` | 可视化管理、多会话 |

---

## 2. 命令行交互 (CLI)

### 2.1 基本命令

```bash
# 启动单次 agent 对话
openclaw agent "帮我写一个 hello world 程序"

# 使用指定模型
openclaw agent --model openai-codex/gpt-5.4 "任务描述"

# 查看当前状态
openclaw status

# 查看帮助
openclaw --help
```

### 2.2 常用子命令

```bash
# 消息管理
openclaw message send --channel telegram "消息内容"
openclaw message list

# 会话管理
openclaw sessions list
openclaw sessions show <session-id>

# 日志查看
openclaw logs --follow

# 健康检查
openclaw doctor
```

---

## 3. TUI 交互模式

### 3.1 启动 TUI

```bash
# 启动终端界面
openclaw tui

# 启动时指定思考模式
openclaw tui --thinking medium

# 启动时指定模型
openclaw tui --model minimax-portal/MiniMax-M2.7-highspeed
```

### 3.2 TUI 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+C` | 中断当前运行 |
| `Ctrl+L` | 清除屏幕 |
| `/help` | 显示帮助 |
| `/exit` | 退出 TUI |

### 3.3 斜杠命令 (Slash Commands)

OpenClaw 使用斜杠命令系统，分为三类：

#### 3.3.1 指令命令 (Directives)

指令命令会从消息中剥离，仅影响当前会话设置：

| 命令 | 说明 | 别名 |
|------|------|------|
| `/think <level>` | 设置思考级别 | `/thinking`, `/t` |
| `/verbose on|off|full` | 切换详细输出 | `/v` |
| `/trace on|off` | 切换插件跟踪输出 | |
| `/fast [status|on|off]` | 切换快速模式 | |
| `/reasoning [on|off|stream]` | 切换推理可见性 | `/reason` |
| `/elevated [on|off|ask]` | 切换提升模式 | `/elev` |
| `/model [name]` | 显示或设置模型 | |
| `/models [provider]` | 列出提供商或模型 | |
| `/queue <mode>` | 管理队列行为 | |

#### 3.3.2 核心内置命令

| 命令 | 说明 |
|------|------|
| `/new [model]` | 开始新会话 |
| `/reset` | 重置当前会话 |
| `/stop` | 中止当前运行 |
| `/compact [instructions]` | 压缩会话上下文 |
| `/session idle <duration>` | 管理会话绑定过期 |
| `/help` | 显示帮助摘要 |
| `/commands` | 显示命令目录 |
| `/tools [compact|verbose]` | 显示当前可用的工具 |
| `/status` | 显示运行时状态 |
| `/whoami` | 显示发送者 ID | `/id` |
| `/context [list|detail]` | 解释上下文如何组装 |
| `/export-session [path]` | 导出当前会话到 HTML | `/export` |
| `/btw <question>` | 提问而不改变会话上下文 | |
| `/restart` | 重启 OpenClaw |
| `/usage off|tokens|full|cost` | 控制使用量显示 | |
| `/tts on|off|status` | 控制 TTS | |

#### 3.3.3 快捷命令 (Inline Shortcuts)

以下命令可以嵌入普通消息中，会在模型看到之前被剥离：
- `/help` - 显示帮助
- `/commands` - 显示命令目录
- `/status` - 显示状态
- `/whoami` 或 `/id` - 显示发送者 ID

### 3.4 思考模式 (Thinking Mode)

#### 3.4.1 思考级别

| 级别 | 说明 | 适用场景 |
|------|------|----------|
| `off` | 关闭思考 | 简单快速任务 |
| `minimal` | 最小思考 | 简单查询 |
| `low` | 较少思考 | 日常对话 |
| `medium` | 中等思考 | 平衡速度和深度 ⭐ 推荐 |
| `high` | 深度思考 | 复杂任务 |
| `xhigh` | 超深度思考 | 非常复杂的推理任务 |

#### 3.4.2 切换思考模式

**在 TUI 中切换：**
```
/think medium          # 设置为中等思考
/thinking high          # 设置为深度思考
/t off                 # 关闭思考模式
```

**在消息中嵌入使用（仅指令模式）：**
```
/think: high           # 使用冒号格式
/think high             # 标准格式
```

**命令格式说明：**
- 指令命令可以使用可选的 `:` 分隔符，如 `/think: high`
- 在指令专用消息（仅包含指令的消息）中，设置会持久化到会话
- 在普通消息中，指令作为"内联提示"，不会持久化会话设置

#### 3.4.3 全局默认思考模式

通过配置文件设置默认思考级别：

```bash
# 设置默认思考级别
openclaw config set agents.defaults.thinkingDefault "medium"

# 查看当前配置
openclaw config get agents.defaults.thinkingDefault

# 重启网关生效
openclaw gateway restart
```

### 3.5 Discord 中的命令

在 Discord 中使用斜杠命令：

| 命令 | 说明 |
|------|------|
| `/think <level>` | 设置思考级别 |
| `/model <name>` | 切换模型 |
| `/status` | 查看状态 |
| `/new` | 开始新会话 |
| `/reset` | 重置会话 |
| `/verbose on` | 开启详细模式 |

**注意：**
- Discord 需要使用原生斜杠命令格式 `/command`
- 命令仅对授权发送者生效
- 群组中可能需要 @ 机器人

### 3.6 模型切换

```
/model                       # 显示当前模型
/model gpt-5.4              # 切换到 GPT-5.4
/model minimax-portal/MiniMax-M2.7-highspeed  # 切换到 MiniMax
/models                      # 列出所有可用模型
/models openai-codex        # 列出特定提供商的模型
```

### 3.7 会话管理

```
/new                        # 开始新会话
/reset                      # 重置当前会话
/session idle 30m           # 设置会话空闲超时
/session max-age 2h         # 设置会话最大年龄
/export-session             # 导出会话为 HTML
```

---

## 4. 网页交互 (Control UI)

### 4.1 启动 Dashboard

```bash
# 打开浏览器控制面板
openclaw dashboard
```

### 4.2 Control UI 功能

- **聊天界面**: 可视化对话界面
- **模型管理**: 查看/切换模型
- **会话历史**: 管理和搜索历史对话
- **通道状态**: Telegram、Discord 等频道状态
- **审批管理**: 执行审批请求
- **设置面板**: 配置管理

---

## 5. 配置新模型

### 5.1 查看当前模型

```bash
# 列出所有配置的模型
openclaw models list

# 查看模型状态
openclaw models status

# 探测模型可用性
openclaw models list --probe
```

### 5.2 添加新模型（交互式）

```bash
# 启动模型配置向导
openclaw configure --section model
```

### 5.3 手动添加模型

编辑配置文件 `~/.openclaw/openclaw.json`:

```json
{
  "models": {
    "providers": {
      "your-provider": {
        "provider": "your-provider",
        "baseUrl": "https://api.example.com/v1",
        "apiKey": "${YOUR_API_KEY}",
        "api": "anthropic-messages",
        "models": [
          {
            "id": "your-model-name",
            "name": "Your Model Display Name",
            "input": ["text", "image"],
            "contextWindow": 200000,
            "maxTokens": 128000,
            "reasoning": true
          }
        ]
      }
    }
  }
}
```

### 5.4 模型配置参数说明

| 参数 | 说明 | 示例 |
|------|------|------|
| `id` | 模型 ID (API 请求用) | `claude-sonnet-4-20250514` |
| `name` | 显示名称 | `Claude Sonnet 4` |
| `input` | 支持的输入类型 | `["text"]`, `["text", "image"]` |
| `contextWindow` | 上下文窗口大小 (tokens) | `200000` |
| `maxTokens` | 最大输出 tokens | `128000` |
| `reasoning` | 是否支持推理 | `true` / `false` |

### 5.5 设置默认模型

```bash
# 设置主模型
openclaw models set openai-codex/gpt-5.4

# 设置图片模型
openclaw models set-image your-provider/your-vision-model

# 管理降级模型列表
openclaw models fallbacks add zhipu/glm-5
openclaw models fallbacks list
openclaw models fallbacks remove <model-id>
```

### 5.6 添加 API Key

```bash
# 设置环境变量
export YOUR_API_KEY="sk-xxxx"

# 或通过 secrets 命令
openclaw secrets set YOUR_API_KEY "sk-xxxx"

# 配置引用
openclaw config set models.providers.your-provider.apiKey "\${YOUR_API_KEY}"
```

### 5.7 支持的 API 类型

| API 类型 | 说明 | 适用场景 |
|----------|------|----------|
| `anthropic-messages` | Anthropic Messages API | Claude 系列 |
| `openai-chat` | OpenAI Chat Completions | GPT 系列 |
| `openai-responses` | OpenAI Responses API | Codex, 新模型 |
| `openai-compatible` | OpenAI 兼容接口 | 第三方兼容 API |

---

## 6. 添加 Claude Skill

### 6.1 查看当前 Skills

```bash
# 列出所有可用 skills
openclaw skills list

# 查看 skill 详情
openclaw skills info <skill-name>

# 检查 skill 依赖
openclaw skills check
```

### 6.2 安装 Skill（从 ClawHub）

```bash
# 搜索 skill
openclaw skills search "browser"

# 安装 skill
openclaw skills install <skill-name>

# 更新已安装的 skill
openclaw skills update

# 安装特定版本
openclaw skills install <skill-name>@1.2.0
```

### 6.3 手动添加 Skill

将 Skill 文件夹添加到 skills 目录：

```bash
# 查看 skills 目录
ls -la ~/.openclaw/skills/

# 复制 skill 文件（推荐，避免软链接问题）
cp -r /path/to/your/skill ~/.openclaw/skills/your-skill
```

**注意：** OpenClaw 可能会阻止指向 `~/.openclaw/skills` 外部目录的软链接，建议直接复制文件。

### 6.4 Skill 目录结构

```
~/.openclaw/skills/
├── your-skill/
│   ├── SKILL.md          # Skill 定义文件
│   └── (其他资源文件)
└── another-skill/
```

### 6.5 启用/禁用 Skill

通过配置文件启用：

```json
{
  "skills": {
    "allowBundled": true,
    "entries": {
      "your-skill": {
        "enabled": true,
        "config": {}
      }
    }
  }
}
```

### 6.6 Skill 搜索命令

```bash
# 搜索 ClawHub 上的 skills
openclaw skills search "obsidian"
openclaw skills search "memory"

# 过滤搜索
openclaw skills search "browser" --tag automation
```

---

## 7. 常用维护命令

### 7.1 系统健康检查

```bash
# 运行诊断
openclaw doctor

# 检查更新
openclaw update check

# 查看日志
openclaw logs --tail 100
```

### 7.2 配置管理

```bash
# 编辑配置（交互式）
openclaw configure

# 编辑特定部分
openclaw configure --section model
openclaw configure --section channels
openclaw configure --section skills

# 导出配置
openclaw config file

# 验证配置
openclaw config validate
```

### 7.3 插件管理

```bash
# 列出插件
openclaw plugins list

# 安装插件
openclaw plugins install <plugin-name>

# 更新插件
openclaw plugins update

# 启用/禁用插件
openclaw plugins enable <plugin-name>
openclaw plugins disable <plugin-name>
```

### 7.4 网关管理

```bash
# 启动网关
openclaw gateway start

# 停止网关
openclaw gateway stop

# 重启网关
openclaw gateway restart

# 查看网关状态
openclaw health

# 查看网关日志
openclaw logs --component gateway
```

### 7.5 备份与恢复

```bash
# 创建备份
openclaw backup create

# 列出备份
openclaw backup list

# 恢复备份
openclaw backup restore <backup-id>
```

### 7.6 安全审计

```bash
# 运行安全审计
openclaw security audit

# 检查配置
openclaw security audit --config
```

---

## 快速参考卡片

### 日常操作

```bash
# 启动对话
openclaw tui

# 快速任务
openclaw agent "任务"

# 查看状态
openclaw status

# 健康检查
openclaw doctor
```

### 思考模式切换

```bash
# TUI 内切换
/think medium

# 命令行指定
openclaw tui --thinking high

# 配置文件全局设置
openclaw config set agents.defaults.thinkingDefault "medium"
```

### 模型操作

```bash
# 列出模型
openclaw models list

# 设置默认模型
openclaw models set <model-id>

# 添加模型
openclaw configure --section model
```

### Skill 操作

```bash
# 列出 skills
openclaw skills list

# 安装 skill
openclaw skills install <name>

# 更新 skills
openclaw skills update
```

---

## 故障排除

| 问题 | 解决方案 |
|------|----------|
| 模型不可用 | `openclaw doctor` 检查认证 |
| Skill 不生效 | `openclaw skills check` 检查依赖 |
| 网关连接失败 | `openclaw gateway restart` |
| 配置错误 | `openclaw config validate` |
| Discord 群组消息无响应 | 检查 `groupPolicy` 配置 |

---

*文档更新时间: 2026-04-17*
*参考: [OpenClaw 官方文档](https://docs.openclaw.ai)*
