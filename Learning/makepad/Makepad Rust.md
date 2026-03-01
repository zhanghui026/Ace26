# Makepad Rust

> **Category**: 🔧 Core Development
> **Skill File**: `Learning/makepad-skills/skills/makepad-rust/SKILL.md`

---

## 📋 Overview

Ownership, derives, async/tokio, state management in Makepad applications.

---

## 🔑 Key Concepts

### Ownership Patterns

```rust
// Shared state across widgets
#[derive(Live)]
pub struct AppState {
    #[live]
    counter: u32,
}
```

### Async with Tokio

```rust
use tokio::sync::RwLock;

#[derive(Live)]
pub struct AsyncWidget {
    #[deref]
    view: View,

    data: Arc<RwLock<Vec<String>>>,
}

impl Widget for AsyncWidget {
    fn draw_walk(&mut self, cx: &mut Cx2d, scope: &mut Scope, walk: Walk) {
        // Non-blocking async operations
    }
}
```

### State Management

```rust
// Use Arc<RwLock<T>> for shared mutable state
use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Live)]
pub struct App {
    state: Arc<RwLock<AppState>>,
}
```

---

## ⚠️ Common Issues

### Borrow Checker Errors

**Problem**: Multiple borrows in event handling

**Solution**: Clone Arc handles:
```rust
let state = self.state.clone();
```

### Async in UI Thread

**Problem**: Blocking UI with async operations

**Solution**: Use channels for communication:
```rust
use tokio::sync::mpsc;
let (tx, mut rx) = mpsc::channel(100);
```

---

## 🔗 Related Skills

- [[Makepad Fundamentals]] - Core UI concepts
- [[Makepad Patterns]] - State patterns

---

**Tags**: `#makepad` `#rust` `#ownership` `#async` `#tokio`
