---
title: "Claude Code 多后端并行配置：kimi-claude 与 hs-claude 共存"
subtitle: 在同一台 Mac 上并行跑原版登录态 / Kimi Code / 火山方舟 Ark 三套后端
date: 2026-04-22
tags:
  - claude-code
  - kimi
  - volcengine-ark
  - workflow
  - configuration
aliases:
  - Claude Code 多后端
  - kimi-claude hs-claude
  - kc hc 配置
type: how-to
status: complete
lang: zh-CN
related:
  - "[[Claude-Code-实战技巧大全]]"
---

# Claude Code 多后端并行配置

> [!abstract] 本文定位
> 记录 2026-04-22 在 macOS 上为 Claude Code 新增 **火山方舟（Ark）** 后端，并与已有的 **Kimi Code** 后端、**原版 Anthropic 登录态** 实现三份独立共存的完整改动。
>
> 同时把三套环境的 `skills/agents/commands/CLAUDE.md` 通过软链接共享，避免在每个后端里重复安装。

---

## 一、核心思路

Claude Code 通过环境变量 `CLAUDE_CONFIG_DIR` 指定配置目录。只要每个后端分配一个独立目录，再配合不同的 `ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN / ANTHROPIC_MODEL` 即可并行运行。

| 入口 | 配置目录 | 后端 | 模型 |
|------|---------|------|------|
| `claude`（原版） | `~/.claude` | 官方 Anthropic 登录态 | opus / sonnet |
| `kc` / `kimi-claude` | `~/.claude-kimi` | Kimi Code | `kimi-k2.6` |
| `hc` / `hs-claude` | `~/.claude-hs` | 火山方舟 Ark | `ark-code-latest`（控制台切换） |

**per-profile 必须独立**的东西：`settings.json`、`.claude.json`、`sessions/`、`history.jsonl`、`projects/`、`telemetry/`、`cache/`、`backups/`、`file-history/`。
**可以共享**的东西：`skills/`、`agents/`、`commands/`、`CLAUDE.md`（内容型，纯读取）。

---

## 二、kimi-claude（已存在，作为参照）

### 启动脚本 `~/kimi-claude.sh`

```bash
#!/bin/bash
export CLAUDE_CONFIG_DIR="${HOME}/.claude-kimi"
export ENABLE_TOOL_SEARCH=false
export ANTHROPIC_BASE_URL=https://api.kimi.com/coding/
export ANTHROPIC_AUTH_TOKEN="${KIMI_CODE_API_KEY}"
unset ANTHROPIC_API_KEY
export ANTHROPIC_MODEL=kimi-k2.6
export ANTHROPIC_DEFAULT_OPUS_MODEL=kimi-k2.6
export ANTHROPIC_DEFAULT_SONNET_MODEL=kimi-k2.6
export ANTHROPIC_DEFAULT_HAIKU_MODEL=kimi-k2.6
export CLAUDE_CODE_SUBAGENT_MODEL=kimi-k2.6

exec claude "$@"
```

- 符号链接：`/usr/local/bin/kimi-claude -> ~/kimi-claude.sh`
- Alias：`alias kc='~/kimi-claude.sh --dangerously-skip-permissions'`
- API Key：`export KIMI_CODE_API_KEY=sk-kimi-...`

---

## 三、hs-claude（今天新增）

### 3.1 启动脚本 `~/hs-claude.sh`

```bash
#!/bin/bash
# Launch Claude Code with Volcengine Ark (火山方舟) subscription
export CLAUDE_CONFIG_DIR="${HOME}/.claude-hs"
export ENABLE_TOOL_SEARCH=false
export ANTHROPIC_BASE_URL=https://ark.cn-beijing.volces.com/api/coding
export ANTHROPIC_AUTH_TOKEN="${ARK_API_KEY}"
unset ANTHROPIC_API_KEY

MODEL_NAME="${ANTHROPIC_MODEL:-ark-code-latest}"
export ANTHROPIC_MODEL="${MODEL_NAME}"
export ANTHROPIC_DEFAULT_OPUS_MODEL="${MODEL_NAME}"
export ANTHROPIC_DEFAULT_SONNET_MODEL="${MODEL_NAME}"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="${MODEL_NAME}"
export CLAUDE_CODE_SUBAGENT_MODEL="${MODEL_NAME}"

exec claude "$@"
```

### 3.2 配套文件

```
~/.claude-hs/settings.json     # {"model":"ark-code-latest","skipDangerousModePermissionPrompt":true}
~/.claude-hs/.claude.json      # {"hasCompletedOnboarding":true}
```

### 3.3 符号链接与 alias

```bash
sudo ln -sf /Users/zhanghui/hs-claude.sh /usr/local/bin/hs-claude
```

`~/.zshrc` 新增：

```bash
alias hc='~/hs-claude.sh --dangerously-skip-permissions'
alias hs-claude='~/hs-claude.sh --dangerously-skip-permissions'

# Volcengine Ark (火山方舟) — Anthropic-compatible endpoint for hs-claude
# 控制台: https://console.volcengine.com/ark/  获取 API Key 后填到下方
export ARK_API_KEY=""
```

### 3.4 模型切换

| 方式 | 做法 |
|------|------|
| 控制台切换（默认） | `ANTHROPIC_MODEL=ark-code-latest`，到火山方舟控制台选模型 |
| 启动时临时指定 | `ANTHROPIC_MODEL=kimi-k2.5 hc` |

---

## 四、三端共享 skills / agents / commands

> [!tip] 痛点
> 每次新开一个后端目录，里头都没有 skills，等于 superpowers 全丢。

### 4.1 做法：给子配置目录加软链接

```bash
for DIR in ~/.claude-kimi ~/.claude-hs; do
  for ITEM in skills agents commands CLAUDE.md; do
    ln -s ~/.claude/"$ITEM" "$DIR/$ITEM"
  done
done
```

### 4.2 验证

| 目录 | skills | agents | commands |
|------|--------|--------|----------|
| `~/.claude` | 57 | 5 | 8 |
| `~/.claude-kimi` | 57 | 5 | 8 |
| `~/.claude-hs` | 57 | 5 | 8 |

主目录里新增/修改一个 skill，`kc` 和 `hc` 立即生效，无需手动同步。

---

## 五、使用方式

```bash
# 原版登录态
cc            # alias of: claude --dangerously-skip-permissions

# Kimi Code
kc            # -> ~/kimi-claude.sh
cd my-proj && kc

# 火山方舟 Ark
hc            # -> ~/hs-claude.sh
cd my-proj && hc
# 进入后用 /status 确认：
#   endpoint: ark.cn-beijing.volces.com
#   model:    ark-code-latest
```

---

## 六、回退与排错

| 问题 | 处理 |
|------|------|
| 某一端要卸载 | 删掉对应脚本 + 符号链接 + alias + 配置目录 |
| skills 被主目录修改不想影响子端 | 删掉该目录里的软链接，再新建独立目录 |
| 401 / 鉴权错误 | 检查 `ARK_API_KEY` / `KIMI_CODE_API_KEY` 是否已 `source ~/.zshrc` |
| 不想与主登录混淆 | 脚本里已 `unset ANTHROPIC_API_KEY`，保证鉴权走 `AUTH_TOKEN` |

---

## 七、今日实际改动清单

- [x] 新建 `~/hs-claude.sh`（chmod +x）
- [x] 新建 `~/.claude-hs/settings.json`、`~/.claude-hs/.claude.json`
- [x] `sudo ln -sf ~/hs-claude.sh /usr/local/bin/hs-claude`
- [x] `~/.zshrc` 增加 `alias hc` / `alias hs-claude` / `export ARK_API_KEY=""`
- [x] 为 `~/.claude-kimi` 与 `~/.claude-hs` 各建 4 个软链接（skills / agents / commands / CLAUDE.md）共享主 `~/.claude`
- [x] 新建 `~/.pi/agent/extensions/ark-volcengine.ts` — pi-agent 通过自定义 provider 扩展接入火山方舟（`ark-coding` + `ark` 两个 provider），复用同一个 `ARK_API_KEY`；已联网验证 `ark-code-latest` 与 `kimi-k2.5` 可正常回包

---

## 八、pi-agent 接入火山方舟（扩展机制）

### 8.1 定位

| 属性 | 值 |
|------|-----|
| 路径 | `~/.pi/agent/extensions/ark-volcengine.ts`（auto-discover） |
| Provider 1 | `ark-coding` — Anthropic-compat 协议，baseUrl=`/api/coding`（与 hs-claude 同一端点） |
| Provider 2 | `ark` — OpenAI-compat 协议，baseUrl=`/api/v3`（走 Ark 控制台 endpoint_id） |
| 鉴权 | 共用 `ARK_API_KEY` 环境变量，`authHeader: true`（Bearer） |

### 8.2 使用

```bash
# coding 端点（Anthropic 协议）
pi --provider ark-coding --model ark-code-latest "hello"
pi --model ark-coding/kimi-k2.5 -p "write a haiku"

# v3 端点（OpenAI 协议，填自己的 endpoint_id）
pi --provider ark --model ep-xxxxxxxx "hello"

# 查看注册情况
pi --list-models | grep '^ark'
```

### 8.3 验证结果（2026-04-22）

| 模型 | 提示 | 回包 |
|------|------|------|
| `ark-coding/ark-code-latest` | 自报家门 | "我是Anthropic开发的Claude模型。" |
| `ark-coding/kimi-k2.5` | 1+1 | "1+1 等于 2" |

### 8.4 关键点

- pi 内置 provider 列表里没有 Ark，必须用扩展注册（`pi.registerProvider()`）。
- `anthropic-messages` 即可直连 `/api/coding`，**不需要** 自定义 `streamSimple`。
- `v3` 端点的 `models.id` 必须是 Ark 控制台创建的 **endpoint_id**（形如 `ep-xxxxxxxx`），示例里 `doubao-seed-1-6-250615` 是占位，按需替换。
- 扩展是 auto-discovery，改完保存即可；在会话内可 `/reload` 热更新。

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-04-22 | 新增 hs-claude（火山方舟 Ark）后端 + 三端 skills 共享软链接 |
| 2026-04-22 | pi-agent 扩展接入火山方舟（ark-coding / ark 两个 provider），实测通过 |

---

*Back to [[Claude-Code-实战技巧大全]]*
