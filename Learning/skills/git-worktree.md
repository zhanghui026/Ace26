---
aliases: [worktree, git工作树]
tags: [skill, learning, git, development]
skill: git-worktree
category: development
status: learning
source: official
learned: 2026-02-03
updated: 2026-02-03
---

# Git Worktree

> 在同一个仓库中同时检出多个分支到不同目录，无需克隆多份代码

---

## Overview

| 属性 | 值 |
|------|-----|
| 名称 | `git-worktree` |
| 类别 | development |
| 来源 | official |
| 状态 | learning |

---

## 用途

**何时使用**：
- 正在开发功能 A，需要紧急修复主分支 bug
- 多个功能需要并行开发和测试
- Code Review 时需要对比不同分支代码
- 需要在不同分支运行测试但不想中断当前工作

**解决的问题**：
- 避免频繁的 `git stash` 和 `git checkout` 切换分支
- 节省磁盘空间（相比 clone 多份仓库）
- 保持工作状态不被打断
- 多个分支可以同时运行、测试、编辑

---

## Quick Reference

### 核心命令

```bash
# 基本用法
git worktree add <路径> <分支名>

# 常用选项
git worktree add ../hotfix main                    # 检出现有分支
git worktree add -b feature-B ../feature-B main    # 创建新分支
git worktree list                                  # 列出所有 worktree
git worktree remove <路径>                         # 删除 worktree
git worktree prune                                 # 清理已删除目录的记录
```

### 常用模式

| 模式 | 说明 | 示例 |
|------|------|------|
| 紧急修复 | 快速切换到主分支修复 bug | `git worktree add ../hotfix main` |
| 并行开发 | 同时开发多个功能 | `git worktree add -b feature-X ../feature-X main` |
| 代码审查 | 检出 PR 分支进行审查 | `git worktree add ../review-pr123 pr-123` |

---

## 详细说明

### 什么是 Worktree？

Git worktree 允许你**在同一个仓库中同时检出多个分支到不同目录**，所有 worktree 共享同一个 `.git` 目录和提交历史。

### 与 Clone 的区别

| 特性 | Worktree | Clone |
|------|----------|-------|
| 磁盘空间 | 共享 .git，节省空间 | 完整复制，占用更多 |
| 分支状态 | 共享（一个分支只能在一个 worktree 检出） | 独立 |
| 提交历史 | 共享 | 独立（需要 fetch） |
| 适用场景 | 同一仓库多分支并行 | 完全独立的开发环境 |

### 目录结构

```
~/projects/
├── myapp/              # 主 worktree (feature-A 分支)
│   ├── .git/           # 完整的 git 目录
│   └── src/
└── myapp-hotfix/       # 额外 worktree (main 分支)
    ├── .git            # 只是一个文件，指向主 .git
    └── src/
```

---

## 实践笔记

> [!example] 实践案例：紧急修复流程

**场景**：正在 feature-A 开发，需要紧急修复 main 分支 bug

**步骤**：
```bash
# 1. 当前在 feature-A 分支工作
cd ~/projects/myapp

# 2. 创建 hotfix worktree
git worktree add -b hotfix-bug123 ../myapp-hotfix main

# 3. 进入 hotfix 目录修复
cd ../myapp-hotfix
# 修复代码...
git add .
git commit -m "fix: 修复 bug123"
git push origin hotfix-bug123

# 4. 回到原目录继续开发
cd ../myapp
# feature-A 的工作状态完全保留！

# 5. hotfix 合并后删除 worktree
git worktree remove ../myapp-hotfix
```

**心得**：
- 提交是共享的，在 worktree 里的提交主目录也能看到
- `remove` 只删除工作目录，不会删除提交
- 同一分支不能同时检出到多个 worktree
- 删除目录后记得运行 `git worktree prune`

---

## 配置/安装

```bash
# Git 2.5+ 内置支持，无需安装

# 查看 Git 版本
git --version

# 查看 worktree 帮助
git worktree --help
```

---

## 常见问题

> [!warning] 注意事项
> - 同一分支不能同时在多个 worktree 中检出
> - 手动删除目录后要运行 `git worktree prune` 清理
> - 所有 worktree 共享 stash、分支、tag 等

### Q: Worktree 和 Stash 哪个更好？
A:
- **Stash**：临时保存修改，适合快速切换
- **Worktree**：需要长时间并行工作，或频繁在多个分支切换

### Q: 删除 worktree 会删除提交吗？
A: 不会。`git worktree remove` 只删除工作目录，提交已经保存在共享的 git 历史中。

### Q: 可以在 worktree 里再创建 worktree 吗？
A: 可以，但都是从主仓库创建的，worktree 之间是平级关系。

---

## Resources

- [Git Worktree 官方文档](https://git-scm.com/docs/git-worktree)
- [Pro Git Book - Git Worktree](https://git-scm.com/book/en/v2)
- 相关笔记: [[lazygit-workflow]]

---

## Related Skills

- [[lazygit-workflow]]
- [[git-workflow]]

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-02-03 | 初次学习，记录基本用法和实践案例 |

---

*Back to [[Learning/Skills Mastery]]*
