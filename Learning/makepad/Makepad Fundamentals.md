# Makepad Fundamentals

> **Category**: 🔧 Core Development
> **Skill File**: `Learning/makepad-skills/skills/makepad-fundamentals/SKILL.md`

---

## 📋 Overview

Create and edit Makepad UI applications with `live_design!` macro, widgets, events, and app architecture.

---

## 🎨 Core Concepts

### live_design! Macro

The heart of Makepad UI definition:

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
                    // Your widgets here
                }
            }
        }
    }
}
```

### Widget Composition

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

### Event Handling

```rust
#[derive(Live, Widget)]
pub struct ButtonWidget {
    #[deref]
    view: View,

    #[live]
    action: Option<Action>,
}

impl Widget for ButtonWidget {
    fn handle_event(&mut self, cx: &mut Cx, event: &Event, scope: &mut Scope) {
        if let Some(action) = self.action {
            match event.hits(cx, self.view.area()) {
                Hit::FingerDown(_) => {
                    cx.widget_action(self.view.uid(), &scope.path, action);
                }
                _ => {}
            }
        }
        self.view.handle_event(cx, event, scope);
    }
}
```

---

## 🏗️ App Architecture

```
src/
├── main.rs              # Entry point
├── lib.rs              # Module declarations, live_register
├── app.rs              # Main app struct, event routing
├── home/               # Feature modules
│   ├── mod.rs
│   └── home_screen.rs
└── shared/             # Reusable widgets
    ├── mod.rs
    ├── styles.rs       # Theme, colors
    └── widgets.rs
```

---

## 🎯 Common Patterns

### Create a Button
```rust
<Button> {
    text: "Click Me",
    draw_text: {
        text_style: <THEME_FONT_BUTTON_LABEL>
    }
}
```

### Handle Click Events
```rust
if let ButtonEvent::Clicked = event {
    // Handle click
}
```

### Timer for Updates
```rust
let _ = cx.start_timeout(1.0); // 1 second
```

---

## 🔗 Related Skills

- [[Makepad Init]] - Project setup
- [[Makepad Patterns]] - Common UI patterns
- [[Makepad Rust]] - Rust-specific patterns

---

**Tags**: `#makepad` `#fundamentals` `#widgets` `#events` `#live-design`
