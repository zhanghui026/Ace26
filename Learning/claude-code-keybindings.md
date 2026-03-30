---
aliases: [Claude Code快捷键, 快捷键参考]
tags: [skill, reference, claude-code, productivity]
skill: claude-code-keybindings
category: claude-code
status: learned
source: ~/.claude/keybindings.json
learned: 2026-03-15
updated: 2026-03-15
---

# Claude Code Keybindings 快捷键参考

> **📌 官方文档**: https://code.claude.com/docs/en/keybindings

完整配置文件位置：`~/.claude/keybindings.json`

---

## 🌍 Global (全局)

| 快捷键 | 功能 |
|-------|------|
| `Ctrl+T` | 切换 Todos 面板 |
| `Ctrl+O` | 切换 Transcript（对话记录）|
| `Ctrl+Shift+O` | 切换 Teammate Preview |
| `Ctrl+R` | 搜索历史记录 |

---

## 💬 Chat (聊天模式)

### 提交与撤销
| 快捷键 | 功能 |
|-------|------|
| `Enter` | 提交消息 |
| `Ctrl+_` 或 `Ctrl+Shift+-` | 撤销 (Undo) |
| `Ctrl+S` | 暂存消息 (Stash) |

### 导航与历史
| 快捷键 | 功能 |
|-------|------|
| `↑` | 历史上一条 |
| `↓` | 历史下一条 |
| `Escape` | 取消当前操作 |

### 模式与工具
| 快捷键 | 功能 |
|-------|------|
| `Shift+Tab` | 循环切换模式 (Mode Cycle) |
| `Cmd+P` | 模型选择器 (Model Picker) |
| `Cmd+O` | 快速模式 (Fast Mode) |
| `Cmd+T` | 切换思考模式 (Thinking) |

### 编辑工具
| 快捷键 | 功能 |
|-------|------|
| `Ctrl+F` | 杀死Agent (Kill Agents) |
| `Ctrl+G` | 打开外部编辑器 |
| `Ctrl+V` | 粘贴图片 |
| `Ctrl+Q` | 代码片段选择器 (Snippet Picker) |

---

## 🔄 Autocomplete (自动补完)

| 快捷键 | 功能 |
|-------|------|
| `Tab` | 接受补完 |
| `Escape` | 关闭补完 |
| `↑` | 上一个选项 |
| `↓` | 下一个选项 |

---

## ⚙️ Settings (设置)

| 快捷键 | 功能 |
|-------|------|
| `↑` / `K` / `Ctrl+P` | 选择上一项 |
| `↓` / `J` / `Ctrl+N` | 选择下一项 |
| `Enter` / `Space` | 接受选择 |
| `/` | 搜索设置 |
| `R` | 重试 (Retry) |
| `Escape` | 取消 |

---

## ✅ Confirmation (确认对话)

| 快捷键 | 功能 |
|-------|------|
| `Y` | 确认是 (Yes) |
| `N` | 确认否 (No) |
| `Enter` | 确认是 |
| `Escape` | 确认否 |
| `↑` / `↓` | 上/下选项 |
| `Tab` | 下一个字段 |
| `Space` | 切换选项 |
| `Shift+Tab` | 循环模式 |
| `Ctrl+E` | 切换解释说明 |

---

## 📑 Navigation (导航类)

### Tabs (标签切换)
| 快捷键 | 功能 |
|-------|------|
| `Tab` / `→` | 下一个标签 |
| `Shift+Tab` / `←` | 上一个标签 |

### Message Selector (消息选择器)
| 快捷键 | 功能 |
|-------|------|
| `↑` / `K` | 上一条消息 |
| `↓` / `J` | 下一条消息 |
| `Ctrl+↑` / `Shift+K` / `Meta+↑` | 跳到顶部 |
| `Ctrl+↓` / `Shift+J` / `Meta+↓` | 跳到底部 |
| `Enter` | 选择消息 |

### Diff Dialog (差异对话)
| 快捷键 | 功能 |
|-------|------|
| `←` / `→` | 上/下一个源文件 |
| `↑` / `↓` | 上/下一个文件 |
| `Enter` | 查看详情 |
| `Escape` | 关闭差异 |

### Footer (页脚)
| 快捷键 | 功能 |
|-------|------|
| `→` / `←` | 下/上一项 |
| `Enter` | 打开选中项 |
| `Escape` | 清除选择 |

### Attachments (附件)
| 快捷键 | 功能 |
|-------|------|
| `→` / `←` | 下/上一个附件 |
| `Backspace` / `Delete` | 删除附件 |
| `↓` / `Escape` | 退出附件模式 |

---

## 🔍 History & Transcript (历史与记录)

### History Search (历史搜索)
| 快捷键 | 功能 |
|----───────────|
| `Ctrl+R` | 搜索下一条 |
| `Tab` / `Escape` | 接受搜索 |
| `Enter` | 执行历史命令 |

### Transcript (对话记录)
| 快捷键 | 功能 |
|-------|------|
| `Ctrl+E` | 切换显示全部 |
| `Escape` | 退出记录 |

---

## 🛠️ Specialized (特殊模式)

### Task (任务)
| 快捷键 | 功能 |
|-------|------|
| `Ctrl+B` | 后台运行 |

### Model Picker (模型选择)
| 快捷键 | 功能 |
|-------|------|
| `←` | 降低能力等级 |
| `→` | 提升能力等级 |

### Theme Picker (主题选择)
| 快捷键 | 功能 |
|-------|------|
| `Ctrl+T` | 切换代码高亮 |

### Select (通用选择)
| 快捷键 | 功能 |
|-------|------|
| `↑` / `K` / `Ctrl+P` | 上一个 |
| `↓` / `J` / `Ctrl+N` | 下一个 |
| `Enter` | 接受 |
| `Escape` | 取消 |

### Plugin (插件)
| 快捷键 | 功能 |
|-------|------|
| `Space` | 切换插件 |
| `I` | 安装插件 |

### Help (帮助)
| 快捷键 | 功能 |
|-------|------|
| `Escape` | 关闭帮助 |

---

## 💡 使用建议

### 最常用的快捷键
```
Chat 模式下最高频：
- Cmd+P (模型选择) — 在 Opus/Sonnet 间快速切换
- Cmd+O (Fast Mode) — 启用快速输出
- Ctrl+F (Kill Agents) — 停止长时间运行的 agent
- Enter (提交) — 基础操作
```

### 工作流优化
1. **快速切换模型**: `Cmd+P` → 选择更强的模型用于复杂任务
2. **提高响应速度**: `Cmd+O` 启用快速模式，牺牲部分推理深度换速度
3. **停止冗余运行**: `Ctrl+F` 立即中止低效的 agent 执行
4. **查看历史**: `Ctrl+R` 快速找到相似的过去对话
5. **暂存草稿**: `Ctrl+S` 保存未提交的消息

### Vim 导航风格
如果习惯 Vim，以下快捷键在多个上下文都可用：
- `J` / `K` — 下/上导航
- `Ctrl+N` / `Ctrl+P` — 下/上选择

---

## 📝 自定义快捷键

编辑 `~/.claude/keybindings.json` 来自定义快捷键：

```json
{
  "$schema": "https://www.schemastore.org/claude-code-keybindings.json",
  "$docs": "https://code.claude.com/docs/en/keybindings",
  "bindings": [
    {
      "context": "Chat",
      "bindings": {
        "ctrl+enter": "chat:submit",
        "cmd+shift+p": "chat:modelPicker"
      }
    }
  ]
}
```

修改后重启 Claude Code 生效。

---

## 🔗 关联资源

- [[claude-code-claude-md-guide|CLAUDE.md 最佳实践]]
- [[cli-tools-recommendations|CLI 工具推荐]]
- 官方文档: https://code.claude.com/docs
