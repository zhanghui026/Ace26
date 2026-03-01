---
aliases: [lazygit, git-tui]
tags: [skill, learning, git, productivity, tools]
skill: lazygit-workflow
category: productivity
status: learning
source: community
learned: 2026-02-03
updated: 2026-02-03
---

# Lazygit Workflow

> 现代化的 Git 终端 UI，支持 worktree 管理和可视化操作

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `lazygit-workflow` |
| 类别 | productivity |
| 来源 | community |
| 状态 | learning |

---

## 用途

**何时使用**：
- 需要可视化查看 Git 状态、提交历史
- 管理多个 Git worktree
- 快速进行 stage、commit、push 等操作
- 处理复杂的分支合并和变基

**解决的问题**：
- 避免记忆复杂的 Git 命令
- 可视化展示文件变更和提交历史
- 简化 worktree 的创建和管理
- 提高 Git 操作效率

---

## Quick Reference

### 核心快捷键

```
# 主面板切换
1      # 状态面板
2      # 文件面板
3      # 分支面板
4      # 提交面板
5      # 储藏面板
w      # worktree 面板

# 文件操作
space  # 暂存/取消暂存文件
a      # 暂存所有文件
c      # 提交
P      # push
p      # pull

# 分支操作
n      # 新建分支
space  # 切换分支
M      # 合并
r      # 变基
d      # 删除分支

# Worktree 操作
w      # 进入 worktree 面板
n      # 创建新 worktree
d      # 删除选中的 worktree
enter  # 切换到选中的 worktree

# 通用操作
?      # 帮助
q      # 退出当前面板
esc    # 返回上一级
/      # 搜索
```

### 常用模式

| 模式 | 快捷键 | 说明 |
|------|--------|------|
| 快速提交 | `space` → `c` → 输入消息 → `enter` | 暂存并提交 |
| 创建 worktree | `w` → `n` → 输入路径和分支 | 新建工作树 |
| 切换 worktree | `w` → 选择 → `enter` | 在 worktree 间切换 |
| 查看差异 | 选中文件 → `enter` | 查看详细变更 |

---

## 详细说明

### Worktree 管理

Lazygit 原生支持 Git worktree，提供可视化管理界面：

1. **创建 Worktree**：
   - 按 `w` 进入 worktree 面板
   - 按 `n` 创建新 worktree
   - 输入路径（如 `../hotfix`）
   - 选择基于的分支
   - 按 `enter` 确认

2. **切换 Worktree**：
   - 按 `w` 进入 worktree 面板
   - 方向键选择目标 worktree
   - 按 `enter` 切换（Lazygit 会自动重启并切换路径）

3. **删除 Worktree**：
   - 按 `w` 进入 worktree 面板
   - 选择要删除的 worktree
   - 按 `d` 删除

### 文件面板操作

- `space`: 暂存/取消暂存单个文件
- `a`: 暂存所有文件
- `d`: 查看差异（diff）
- `e`: 在编辑器中打开文件
- `o`: 打开文件
- `i`: 忽略文件（添加到 .gitignore）

### 提交历史操作

- `enter`: 查看提交详情
- `space`: 检出该提交
- `c`: 复制提交（cherry-pick）
- `r`: 重写提交消息
- `d`: 删除提交

---

## 实践笔记

> [!example] 实践案例：使用 Lazygit 管理多个 Worktree

**场景**：需要并行开发两个功能 + 紧急修复

**步骤**：

1. **在主目录启动 Lazygit**：
```bash
cd ~/myapp
lazygit
```

2. **创建 feature-A worktree**：
- 按 `w` 进入 worktree 面板
- 按 `n` 创建新 worktree
- 路径：`../myapp-feature-A`
- 分支：创建新分支 `feature-A` 基于 `main`

3. **创建 hotfix worktree**：
- 重复上述步骤
- 路径：`../myapp-hotfix`
- 分支：创建新分支 `hotfix-bug123` 基于 `main`

4. **在 worktree 间切换工作**：
- 按 `w` 查看所有 worktree
- 选择目标 worktree，按 `enter` 切换
- Lazygit 自动重启并加载新路径

5. **完成后清理**：
- 按 `w` 进入 worktree 面板
- 选择已完成的 worktree
- 按 `d` 删除

**心得**：
- Lazygit 的 worktree 面板一目了然，比命令行更直观
- 切换 worktree 时 Lazygit 会自动重启，无需手动 `cd`
- 可以在面板中看到每个 worktree 的状态（是否有未提交更改）
- 配合 worktree，可以在多个功能间无缝切换

---

## 配置/安装

```bash
# macOS 安装
brew install lazygit

# Linux 安装
sudo add-apt-repository ppa:lazygit-team/release
sudo apt-get update
sudo apt-get install lazygit

# 查看版本
lazygit --version

# 配置文件位置
~/.config/lazygit/config.yml
```

### 推荐配置

创建配置文件 `~/.config/lazygit/config.yml`：

```yaml
gui:
  theme:
    activeBorderColor:
      - green
      - bold
  showFileTree: true
  showRandomTip: false

git:
  paging:
    colorArg: always
  commit:
    signOff: false
  autoFetch: true
  autoRefresh: true

# worktree 相关
worktrees:
  # 默认 worktree 创建位置（使用分支名）
  defaultPath: "../{{.BranchName}}"
```

---

## 常见问题

> [!warning] 注意事项
> - Lazygit 的 worktree 切换会重启应用
> - 删除 worktree 前确保工作已提交
> - 配置文件使用 YAML 格式，注意缩进

### Q: Lazygit 中如何查看所有 worktree 状态？
A: 按 `w` 进入 worktree 面板，可以看到所有 worktree 的路径、分支和状态。

### Q: 切换 worktree 后为什么 Lazygit 重启了？
A: 因为 Lazygit 需要重新加载新路径的 Git 仓库，这是正常行为。

### Q: 如何自定义 worktree 默认创建路径？
A: 在 `~/.config/lazygit/config.yml` 中配置 `worktrees.defaultPath`，可以使用模板变量如 `{{.BranchName}}`。

---

## Resources

- [Lazygit GitHub](https://github.com/jesseduffield/lazygit)
- [Lazygit 官方文档](https://github.com/jesseduffield/lazygit/tree/master/docs)
- [配置参考](https://github.com/jesseduffield/lazygit/blob/master/docs/Config.md)
- 相关笔记: [[git-worktree]]

---

## Related Skills

- [[git-worktree]]
- [[git-workflow]]
- [[terminal-productivity]]

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-02-03 | 初次学习，记录基本快捷键和 worktree 工作流 |

---

*Back to [[Learning/Skills Mastery]]*
