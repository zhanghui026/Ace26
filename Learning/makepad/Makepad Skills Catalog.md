# Makepad Skills Catalog

> **Repository**: [ZhangHanDong/makepad-skills](https://github.com/ZhangHanDong/makepad-skills)
> **Version**: 1.10.0
> **License**: MIT
> **Local Path**: `Learning/makepad-skills/`

---

## 📚 Overview

Claude Code skills for building cross-platform UI applications with the [Makepad](https://github.com/makepad/makepad) framework in Rust.

### About Makepad
- **Cross-Platform**: Desktop (macOS, Windows, Linux), Mobile (Android, iOS), Web (WebAssembly)
- **GPU-Accelerated**: Custom shader-based rendering with SDF drawing
- **Live Design**: Hot-reloadable `live_design!` DSL for rapid UI development
- **High Performance**: Native compilation, no virtual DOM, minimal runtime overhead

---

## 🎯 Skills Index

### 🚀 Getting Started

| Skill | Description | When to Use | File |
|-------|-------------|-------------|------|
| [[Makepad Init]] | Project scaffolding and initialization | "Create a new Makepad app", "Set up project" | `skills/makepad-init/SKILL.md` |
| [[Makepad Project Structure]] | Directory organization best practices | "How should I organize my Makepad project?" | `skills/makepad-project-structure/SKILL.md` |

### 🔧 Core Development

| Skill | Description | When to Use | File |
|-------|-------------|-------------|------|
| [[Makepad Fundamentals]] | `live_design!` macro, widgets, events, timers | "How do I create a button?", "Handle click events" | `skills/makepad-fundamentals/SKILL.md` |
| [[Makepad Rust]] | Ownership, derives, async/tokio, state management | "Borrow checker error", "How to do async in Makepad?" | `skills/makepad-rust/SKILL.md` |
| [[Makepad Shaders]] | SDF drawing, custom shaders, visual effects | "Create a gradient background", "Animate a glow effect" | `skills/makepad-shaders/SKILL.md` |
| [[Makepad Patterns]] | Modals, lists, navigation, theming | "Add a modal dialog", "Implement infinite scroll" | `skills/makepad-patterns/SKILL.md` |
| [[Makepad Adaptive Layout]] | Responsive layouts, AdaptiveView, StackNavigation | "Support both desktop and mobile" | `skills/makepad-adaptive-layout/SKILL.md` |

### 📦 Deployment

| Skill | Description | When to Use | File |
|-------|-------------|-------------|------|
| [[Makepad Packaging]] | Build for desktop, Android, iOS, WebAssembly | "Build APK for Android", "Deploy to web" | `skills/makepad-packaging/SKILL.md` |

### 🔍 Quality & Debugging

| Skill | Description | When to Use | File |
|-------|-------------|-------------|------|
| [[Makepad Troubleshooting]] | Common errors and fixes | "Apply error: no matching field", "UI not updating" | `skills/makepad-troubleshooting/SKILL.md` |
| [[Makepad Code Quality]] | Makepad-aware refactoring | "Simplify this code" (knows what NOT to simplify) | `skills/makepad-code-quality/SKILL.md` |

### 🌱 Self-Improvement

| Skill | Description | When to Use | File |
|-------|-------------|-------------|------|
| [[Makepad Evolution]] | Capture learnings during development | Auto-triggered when discovering new patterns | `skills/makepad-evolution/SKILL.md` |

---

## 🛠️ Installation

Copy the `skills` folder to `.claude/skills` in your Makepad project:

```bash
# Clone this repo
git clone https://github.com/project-robius/makepad-skills.git

# Copy to your project
cp -r makepad-skills/skills your-project/.claude/skills
```

Your project structure should look like:

```
your-project/
├── .claude/
│   └── skills/
│       ├── .claude-plugin/
│       │   └── plugin.json
│       ├── makepad-init/
│       ├── makepad-fundamentals/
│       └── ... (other skills)
├── src/
└── Cargo.toml
```

---

## 📖 Learning Resources

### Related Projects
- [Makepad Repository](https://github.com/makepad/makepad)
- [Makepad Examples](https://github.com/makepad/makepad/tree/main/examples)
- [Project Robius](https://github.com/project-robius)
- [Robrix](https://github.com/project-robius/robrix) - Matrix chat client
- [Moly](https://github.com/moxin-org/moly) - AI model manager

### Demo Projects
- [makepad-skills-demo](https://github.com/ZhangHanDong/makepad-skills-demo) - Currency converter app (~20 min)
- [makepad-component](https://github.com/ZhangHanDong/makepad-component) - Reusable component library

---

## 🗂️ Tags

`#makepad` `#rust` `#ui` `#cross-platform` `#gpu` `#skills` `#claude-code` `#learning`

---

## 📝 Notes

- [ ] Review all 12 skills
- [ ] Build a sample project using these skills
- [ ] Practice with makepad-skills-demo
- [ ] Explore Robrix and Moly for real-world examples

---

**Created**: 2026-01-11
**Last Updated**: 2026-01-11
