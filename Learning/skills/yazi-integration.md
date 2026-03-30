---
aliases: [Yazi File Manager, yazi]
tags: [skill, learning, cli, productivity, terminal]
skill: yazi-integration
category: productivity
status: learning
source: self
learned: 2026-03-23
updated: 2026-03-23
---

# Yazi 工具链整合

> Yazi 是 Rust 编写的异步终端文件管理器，事件驱动架构，支持插件系统。配置路径：`~/.config/yazi/`

---

## 启动方式

```bash
y              # 用 y() wrapper 启动，退出后自动 cd 到最后浏览目录
y ~/2026       # 直接打开工作区
yazi           # 原始命令（不带目录跟随）
```

---

## 快捷键速记

### 目录书签（g + 字母）

| 按键 | 跳转目录 |
|------|---------|
| `g w` | `~/2026` 工作区根目录 |
| `g d` | `Daily/` 日记 |
| `g t` | `Daily/GitHub-Trending/` 报告 |
| `g l` | `Learning/skills/` 技能卡 |
| `g p` | `Projects/` |
| `g s` | `Skills/scripts/` Python 脚本 |
| `g i` | `Inbox/` |
| `g c` | `~/.claude/skills/` Claude 技能 |

### Claude Code 整合

| 按键 | 功能 |
|------|------|
| `Ctrl+A` | 在选中文件目录新开 tmux 窗口运行 Claude Code |
| `Ctrl+P` | 复制文件路径到剪贴板 |
| `Y` | 把路径发送到上一个 tmux pane |

### Python 脚本

| 按键 | 功能 |
|------|------|
| `Ctrl+R` | 运行选中 `.py` 文件（自动激活 venv） |
| `Ctrl+G` | 显示当前 git status |

### 通用操作

| 按键 | 功能 |
|------|------|
| `o` | 系统默认程序打开 |
| `O` | 在 Finder 中定位 |
| `n` | 新建文件/目录 |
| `Space` | 多选 |
| `y y` | 复制文件 |
| `p` | 粘贴 |
| `d` | 剪切 |
| `D` | 删除到回收站 |

---

## Tmux 整合

```bash
# Ctrl+b Y = 打开 yazi + Claude Code 并排布局
# 左边 yazi（40%），右边 Claude Code（60%）
```

典型工作流：
1. `Ctrl+b Y` 打开 yazi + Claude Code 布局
2. yazi 中浏览 `~/2026/Projects/`
3. 找到目标文件 → `Y` 发送路径到 Claude Code pane
4. Claude Code 自动接收文件路径

---

## Git 插件安装

```bash
# 安装 git.yazi 插件（显示 M/A/D/? 状态）
ya pack -a yazi-rs/plugins#git
```

安装后 `~/.config/yazi/yazi.toml` 中已配置 `prepend_fetchers`，无需额外操作。

---

## 配置文件位置

| 文件 | 作用 |
|------|------|
| `~/.config/yazi/yazi.toml` | 核心行为（排序、预览、opener） |
| `~/.config/yazi/keymap.toml` | 自定义快捷键 |
| `~/.config/yazi/theme.toml` | 主题（可选） |

---

## 注意事项

- yazi `shell` 命令中 `$0` = 当前文件路径（非脚本名）
- `$@` = 所有选中文件列表
- `y()` wrapper 在 `~/.zshrc` 中定义，替代直接调用 `yazi`
- tmux 布局绑定 `Ctrl+b Y`（大写），避免与默认 `Ctrl+b y` 冲突

---

## 相关资源

- [yazi 官方文档](https://yazi-rs.github.io/docs/)
- [yazi-rs/plugins](https://github.com/yazi-rs/plugins) - 官方插件集合
- 配置文件：`~/.config/yazi/`
- 本地工具架构：[[browser-tools-architecture]]
