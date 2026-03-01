---
aliases: [Makepad Skills]
tags: [skill, learning, makepad, rust, ui, claude-code]
skill: makepad-skills
category: development
status: explored
source: community
learned: 2026-01-11
updated: 2026-01-11
---

# makepad-skills

> Makepad Rust UI 框架的 Claude Code 技能集

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `makepad-skills` |
| 类别 | development |
| 来源 | community (ZhangHanDong) |
| 状态 | explored |

---

## 技能列表 (12个)

### Getting Started

| Skill | 用途 |
|-------|------|
| `makepad-init` | 项目初始化和脚手架 |
| `makepad-project-structure` | 目录组织最佳实践 |

### Core Development

| Skill | 用途 |
|-------|------|
| `makepad-fundamentals` | `live_design!` 宏、widgets、events |
| `makepad-rust` | 所有权、derives、async/tokio |
| `makepad-shaders` | SDF 绘图、自定义着色器 |
| `makepad-patterns` | 模态框、列表、导航、主题 |
| `makepad-adaptive-layout` | 响应式布局、AdaptiveView |

### Deployment

| Skill | 用途 |
|-------|------|
| `makepad-packaging` | 构建 desktop/Android/iOS/WebAssembly |

### Quality & Debugging

| Skill | 用途 |
|-------|------|
| `makepad-troubleshooting` | 常见错误和修复 |
| `makepad-code-quality` | Makepad 感知的重构 |

### Self-Improvement

| Skill | 用途 |
|-------|------|
| `makepad-evolution` | 开发中捕获学习内容 |

---

## Quick Reference

### 创建新项目

```bash
# 使用 makepad-init skill
cargo new my-app
cd my-app
# Claude: "Initialize a Makepad project"
```

### live_design! 基本结构

```rust
live_design! {
    import makepad_widgets::base::*;
    import makepad_widgets::theme_desktop_dark::*;

    App = {{App}} {
        ui: <Root> {
            <Window> {
                body = <View> {
                    // widgets here
                }
            }
        }
    }
}
```

### 常用 Widget

```rust
<Button> { text: "Click" }
<Label> { text: "Hello" }
<TextInput> { text: "" }
<View> { flow: Down }
<ScrollView> { }
```

---

## 学习路线

参见：[[Learning/Makepad Learning Roadmap]]

| 阶段 | 目标 | 时间 |
|------|------|------|
| Phase 1 | 基础 + 第一个 App | Week 1 |
| Phase 2 | Widgets + Events | Week 2-3 |
| Phase 3 | Shaders + 动画 | Week 4 |
| Phase 4 | 跨平台部署 | Week 5 |
| Phase 5 | 高级主题 | Week 6+ |

---

## 安装

```bash
# Clone skills repo
git clone https://github.com/ZhangHanDong/makepad-skills.git

# Copy to project
cp -r makepad-skills/skills your-project/.claude/skills
```

---

## Resources

- [[Learning/Makepad Skills Catalog]] - 完整技能目录
- [[Learning/Makepad Learning Roadmap]] - 学习路线图
- [Makepad GitHub](https://github.com/makepad/makepad)
- [makepad-skills GitHub](https://github.com/ZhangHanDong/makepad-skills)

---

*Back to [[Learning/Skills Mastery]]*
