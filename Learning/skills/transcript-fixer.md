---
aliases: [Transcript Fixer, ASR Error Correction, claude-code-history-files-finder]
tags: [skill, learning, automation, transcription, python]
skill: transcript-fixer
category: automation
status: explored
source: community
learned: 2026-01-11
updated: 2026-01-11
---

# transcript-fixer

> 语音转文字错误修正工具，支持词典规则 + AI 校正 + 模式学习

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `transcript-fixer` |
| 类别 | automation |
| 来源 | daymade-skills |
| 状态 | explored |

---

## 用途

**何时使用**：
- 修正会议记录、讲座、访谈中的 ASR/STT 错误
- 构建领域特定的修正词典
- 修复中文/英文同音错误
- 处理混合语音转录内容

**解决的问题**：
- 语音识别的常见错误
- 技术术语识别错误
- 同音字混淆 (如 "巨升" → "具身")
- 个人化错误模式学习

---

## Quick Reference

### 前置要求

**必须使用 `uv` 运行 Python** (不使用系统 Python)

```bash
# 安装 uv (如果未安装)
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### 核心命令

```bash
# 首次使用：初始化数据库
uv run scripts/fix_transcription.py --init

# 添加常用修正 (5-10 个术语)
uv run scripts/fix_transcription.py --add "错误词" "正确词" --domain general

# 运行完整修正流程
uv run scripts/fix_transcription.py --input meeting.md --stage 3

# 查看学习到的模式 (运行 3-5 次后)
uv run scripts/fix_transcription.py --review-learned
```

### 增强版包装器 (推荐)

```bash
# 自动检测 API key，输出到指定目录，打开 HTML diff
uv run scripts/fix_transcript_enhanced.py input.md --output ./corrected
```

---

## 详细说明

### 三阶段流程

| 阶段 | 描述 | 速度 | 成本 |
|------|------|------|------|
| 1 | 词典修正 (瞬间) | Instant | 免费 |
| 2 | AI 仅修正 (GLM API) | ~10s | API 调用 |
| 3 | 完整流程 | ~10s | API 调用 |

### 输出文件

```
meeting_stage1.md    # 词典修正后
meeting_stage2.md    # AI 修正后 (最终版)
meeting_对比.html    # 可视化 diff (浏览器打开查看)
```

### 关键工作流：词典迭代

> [!important] 核心价值
> **每次修正后必须保存到词典** - 这是 skill 的核心价值

```bash
# 手动修复错误后，立即保存到词典
uv run scripts/fix_transcription.py --add "错误词" "正确词" --domain general
```

### 支持的领域

`general`, `embodied_ai`, `finance`, `medical`，或自定义名称 (包括中文)

### 学习机制

- 出现 ≥3 次 且置信度 ≥80% 的模式自动从 AI 移至词典
- 存储位置: `~/.transcript-fixer/corrections.db`

---

## 实践笔记

> [!example] 示例会话
>
> **输入** (`meeting.md`):
> ```
> 今天我们讨论了巨升智能的最新进展。
> 股价系统需要优化，目前性能不够好。
> ```
>
> **Stage 1** (词典):
> ```
> 今天我们讨论了具身智能的最新进展。  ← "巨升"→"具身" 已修正
> 股价系统需要优化，目前性能不够好。  ← 无变化
> ```
>
> **Stage 2** (AI):
> ```
> 今天我们讨论了具身智能的最新进展。
> 框架系统需要优化，目前性能不够好。  ← "股价"→"框架" AI 修正
> ```

### API 配置

```bash
# 设置 GLM API key (从 https://open.bigmodel.cn/ 获取)
export GLM_API_KEY="<api-key>"

# 增强版会自动从 shell 配置中检测 (查找 ANTHROPIC_BASE_URL 附近)
```

### AI 降级策略

当 GLM API 不可用时，输出 `[CLAUDE_FALLBACK]` 标记：
1. 直接分析文本中的 ASR 错误
2. 使用 Edit 工具修复
3. **必须保存修正到词典**

---

## 配置/安装

```bash
# 数据库位置
~/.transcript-fixer/
├── corrections.db    # SQLite 数据库
└── ...

# 查看 schema 版本
sqlite3 ~/.transcript-fixer/corrections.db "SELECT value FROM system_config WHERE key='schema_version';"
```

---

## 常见问题

> [!warning] 重要
> 操作数据库前必须阅读 `references/database_schema.md`

### Q: 如何验证设置?
A: 运行 `uv run scripts/fix_transcription.py --validate`

### Q: 缺少 API key?
A: `export GLM_API_KEY="<key>"` 或从 https://open.bigmodel.cn/ 获取

### Q: 如何查看所有修正?
A: `sqlite3 ~/.transcript-fixer/corrections.db "SELECT * FROM active_corrections;"`

---

## Resources

- [daymade-skills](https://github.com/daymade/claude-code-skills)
- [GLM API](https://open.bigmodel.cn/)
- 相关笔记: [[Learning/Skills Quick Reference]]

---

## Related Skills

- [[learning/skills/github-trending]] - 自动化脚本
- [[learning/skills/learning-output-style]] - 当前正在使用

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-11 | 初次学习并记录 |

---

*Back to [[Learning/Skills Mastery]]*
