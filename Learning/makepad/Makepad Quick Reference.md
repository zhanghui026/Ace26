# Makepad Quick Reference

> Common commands, links, and patterns for Makepad development

---

## 🔗 Quick Links

### Core Resources
- [Makepad GitHub](https://github.com/makepad/makepad) - Main repository
- [Makepad Examples](https://github.com/makepad/makepad/tree/main/examples) - Code examples
- [Makepad Skills](https://github.com/ZhangHanDong/makepad-skills) - Claude Code skills
- [Project Robius](https://github.com/project-robius) - Rust framework initiative

### Reference Projects
- [Robrix](https://github.com/project-robius/robrix) - Matrix chat client
- [Moly](https://github.com/moxin-org/moly) - AI model manager
- [makepad-skills-demo](https://github.com/ZhangHanDong/makepad-skills-demo) - Currency converter
- [makepad-component](https://github.com/ZhangHanDong/makepad-component) - Component library

### Documentation
- [Claude Code Skills](https://docs.anthropic.com/en/docs/claude-code/skills)
- [Makepad Wiki](https://github.com/makepad/makepad/wiki)

---

## 🚀 Common Commands

### Project Setup
```bash
# Create new project
cargo new my-app --lib
cd my-app

# Add Makepad dependency
cargo add makepad-widgets

# Run development
cargo run

# Run release build
cargo run --release
```

### Testing
```bash
# Run tests
cargo test

# Run with logging
RUST_LOG=debug cargo run
```

### Building for Platforms
```bash
# Desktop (default)
cargo run --release

# Android (requires SDK)
cargo makepad android build

# iOS (requires Xcode)
cargo makepad ios build

# WebAssembly
cargo build --target wasm32-unknown-unknown
```

---

## 🎯 Quick Patterns

### Basic Widget
```rust
#[derive(Live, LiveHook, Widget)]
pub struct MyWidget {
    #[deref]
    view: View,
}

impl Widget for MyWidget {
    fn handle_event(&mut self, cx: &mut Cx, event: &Event, scope: &mut Scope) {
        self.view.handle_event(cx, event, scope);
    }

    fn draw_walk(&mut self, cx: &mut Cx2d, scope: &mut Scope, walk: Walk) {
        self.view.draw_walk(cx, scope, walk);
    }
}
```

### Live Design
```rust
live_design! {
    use link::theme::*;
    use link::shaders::*;
    use link::widgets::*;

    App = {{App}} {
        ui: <Root> {
            main_window = <Window> {
                body = <View> {
                    flow: Down,
                    spacing: 10,
                    // Widgets here
                }
            }
        }
    }
}
```

### Event Handling
```rust
impl Widget for MyWidget {
    fn handle_event(&mut self, cx: &mut Cx, event: &Event, scope: &mut Scope) {
        if let Hit::FingerDown(_) = event.hits(cx, self.view.area()) {
            // Handle click
        }
        self.view.handle_event(cx, event, scope);
    }
}
```

---

## 📁 Project Structure

### Minimal
```
my-app/
├── Cargo.toml
├── src/
│   ├── main.rs
│   └── app.rs
└── resources/
```

### Production
```
my-app/
├── Cargo.toml
├── src/
│   ├── main.rs
│   ├── app.rs
│   ├── lib.rs
│   ├── home/
│   │   └── home_screen.rs
│   └── shared/
│       ├── styles.rs
│       └── widgets.rs
└── resources/
```

---

## 🎨 Common UI Elements

### Button
```rust
<Button> {
    text: "Click Me",
    draw_text: {
        text_style: <THEME_FONT_BUTTON_LABEL>
    }
}
```

### Input Field
```rust
<TextInput> {
    text: "Enter text...",
    draw_text: {
        text_style: <THEME_FONT_REGULAR>
    }
}
```

### Label
```rust
<Label> {
    text: "Hello, Makepad!",
    draw_text: {
        text_style: <THEME_FONT_HEADING>
    }
}
```

---

## 🔍 Debugging Tips

### Enable Logging
```bash
RUST_LOG=debug cargo run
```

### Check UI Layout
- Use `cx.debug_draw_area()` to visualize widget areas
- Check `walk.abs_size()` for dimensions
- Verify flow direction (Down/Right)

### Common Errors
- "no matching field: font" → Use `text_style` instead
- "UI not updating" → Check `live_design!` registration
- "Borrow checker error" → Clone `Arc` handles

---

## 📚 Skill Index

| Task | Use Skill |
|------|-----------|
| New project | [[Makepad Init]] |
| Create widget | [[Makepad Fundamentals]] |
| Handle events | [[Makepad Fundamentals]] |
| Rust patterns | [[Makepad Rust]] |
| Shaders | [[Makepad Shaders]] |
| UI patterns | [[Makepad Patterns]] |
| Responsive | [[Makepad Adaptive Layout]] |
| Build/Deploy | [[Makepad Packaging]] |
| Debug issues | [[Makepad Troubleshooting]] |
| Refactor code | [[Makepad Code Quality]] |

---

## 🎯 Learning Order

1. [[Makepad Init]] - Setup first project
2. [[Makepad Fundamentals]] - Core concepts
3. [[Makepad Rust]] - Rust patterns
4. [[Makepad Patterns]] - UI patterns
5. [[Makepad Shaders]] - Visual effects
6. [[Makepad Adaptive Layout]] - Responsive
7. [[Makepad Packaging]] - Deployment

Full roadmap: [[Makepad Learning Roadmap]]

---

## 💡 Pro Tips

- Use hot-reload for faster iteration
- Keep widgets small and focused
- Reuse components via shared modules
- Test on all target platforms early
- Follow Robrix/Moly patterns for production apps

---

**Tags**: `#makepad` `#reference` `#quick-start` `#cheatsheet`
