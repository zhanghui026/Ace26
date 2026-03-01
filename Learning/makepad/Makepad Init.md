# Makepad Init

> **Category**: 🚀 Getting Started
> **Skill File**: `Learning/makepad-skills/skills/makepad-init/SKILL.md`

---

## 📋 Overview

Initialize new Makepad application projects with proper structure and boilerplate. Use when creating a new Makepad app, setting up project structure, or scaffolding a cross-platform Rust UI application.

---

## 🏗️ Project Templates

### Simple App Structure

For learning/prototyping:

```
my_app/
├── Cargo.toml
├── src/
│   ├── main.rs
│   ├── lib.rs
│   └── app.rs
├── resources/           # Optional: images, fonts
├── .gitignore
└── rust-toolchain.toml
```

### Production App Structure

For full-featured applications:

```
my_app/
├── Cargo.toml
├── src/
│   ├── main.rs
│   ├── lib.rs
│   ├── app.rs              # Main app entry, event routing
│   ├── home/               # Feature modules
│   │   ├── mod.rs
│   │   └── home_screen.rs
│   └── shared/             # Reusable widgets
│       ├── mod.rs
│       ├── styles.rs       # Theme, colors
│       └── widgets.rs
├── resources/              # Images, fonts
├── .gitignore
└── rust-toolchain.toml
```

---

## 📦 Dependencies

### Minimal Cargo.toml

```toml
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"
description = "A Makepad application"
license = "MIT"

[dependencies]
makepad-widgets = { git = "https://github.com/makepad/makepad", branch = "rik" }
```

---

## 🚀 Quick Start

1. Initialize new project:
   ```bash
   cargo new my-app --lib
   cd my-app
   ```

2. Add Makepad dependencies to `Cargo.toml`

3. Create project structure based on template

4. Implement main entry point

5. Test: `cargo run`

---

## 🔗 Related Skills

- [[Makepad Fundamentals]] - Core UI concepts
- [[Makepad Project Structure]] - Organization patterns

---

**Tags**: `#makepad` `#init` `#scaffolding` `#setup`
