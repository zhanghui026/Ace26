# Makepad Shaders

> **Category**: 🔧 Core Development
> **Skill File**: `Learning/makepad-skills/skills/makepad-shaders/SKILL.md`

---

## 📋 Overview

SDF drawing, custom shaders, visual effects in Makepad.

---

## 🎨 Shader Basics

### SDF (Signed Distance Field)

```rust
live_design! {
    GradientBg = <View> {
        draw_bg: {
            fn pixel(self) -> vec4 {
                // Custom shader logic
                let color = mix(self.color_a, self.color_b, self.pos.y);
                return color;
            }
        }
    }
}
```

### Gradient Background

```rust
<View> {
    draw_bg: {
        fn pixel(self) -> vec4 {
            let gradient = mix(self.color_start, self.color_end, self.pos.y);
            return gradient;
        }
    }
}
```

---

## ✨ Visual Effects

### Glow Effect

```rust
fn glow(self, color: vec4, intensity: float) -> vec4 {
    let glow = color * intensity;
    return glow;
}
```

### Animation

```rust
live_design! {
    AnimatedBox = <View> {
        draw_bg: {
            fn pixel(self) -> vec4 {
                let anim = sin(d_time * self.speed);
                return self.color * (0.5 + 0.5 * anim);
            }
        }
    }
}
```

---

## 🔗 Related Skills

- [[Makepad Fundamentals]] - Core UI concepts
- [[Makepad Patterns]] - Animation patterns

---

**Tags**: `#makepad` `#shaders` `#sdf` `#gpu` `#effects`
