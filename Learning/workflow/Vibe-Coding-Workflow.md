---
aliases: [Vibe Coding, nvim-claude-tmux]
tags: [skill, learning, workflow, nvim, claude-code, tmux]
skill: vibe-coding-workflow
category: productivity
status: learning
source: self
learned: 2026-01-12
updated: 2026-01-12
---

# Vibe Coding Workflow

> 融合 Neovim + Claude Code + tmux 的高效开发工作流

---

## Overview

| 属性 | 值 |
|------|-----|
| 核心工具 | Neovim (Kickstart.nvim) + Claude Code + tmux |
| 配置位置 | `~/.config/nvim/`, `~/.tmux.conf` |
| 状态 | 学习中 |

```
┌─────────────────────────────────────────────────────────────┐
│                     Vibe Coding 架构                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────────┐        ┌─────────────────┐           │
│   │                 │  C-h/l │                 │           │
│   │    Neovim       │◄──────►│  Claude Code    │           │
│   │   (编辑/查看)    │        │   (AI 生成)     │           │
│   │                 │        │                 │           │
│   └────────┬────────┘        └────────┬────────┘           │
│            │                          │                     │
│            └──────────┬───────────────┘                     │
│                       ▼                                     │
│            ┌─────────────────┐                              │
│            │      tmux       │                              │
│            │   (会话管理)     │                              │
│            └─────────────────┘                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 学习路径

### 阶段 1: Neovim 基础 + 定制化 (Week 1-2)

> [!tip] 学习重点
> 先掌握 nvim 核心操作，再逐步添加定制化

#### 1.1 核心移动和编辑

**每日练习 (15分钟)**

| 目标 | 练习内容 | 验证方法 |
|------|----------|----------|
| 移动 | `hjkl`, `w/b/e`, `f/t`, `gg/G` | 不用方向键一天 |
| 编辑 | `d/c/y` + motion, `.` 重复 | 编辑3个文件不用鼠标 |
| 搜索 | `/pattern`, `n/N`, `*/#` | 找到并替换5处文本 |

**实践任务:**
```
□ Day 1-2: 只用 hjkl 导航
□ Day 3-4: 掌握 word motions (w, b, e, W, B, E)
□ Day 5-6: 练习 f/t/F/T 精确跳转
□ Day 7: 组合 operator + motion (d2w, ct", y$)
```

#### 1.2 Telescope 搜索

**核心快捷键:**
| 快捷键 | 功能 | 使用场景 |
|--------|------|----------|
| `<leader>sf` | 搜索文件名 | 快速打开文件 |
| `<leader>sg` | 全文搜索 | 搜索代码 |
| `<leader>sw` | 搜索当前词 | 光标下的词全局搜索 |
| `<leader>ss` | 文档符号 | 跳转到函数/变量 |
| `<leader>sr` | 恢复上次搜索 | 继续之前的搜索 |

**实践任务:**
```
□ 用 <leader>sf 打开10个不同文件
□ 用 <leader>sg 搜索一个函数名，跳转到定义
□ 用 <leader>sw 搜索光标下的变量
□ 在搜索结果中用 <C-q> 发送到 quickfix 列表
```

#### 1.3 LSP 导航

**核心快捷键:**
| 快捷键 | 功能 | 说明 |
|--------|------|------|
| `gd` | Go to Definition | 跳转到定义 |
| `gr` | Go to References | 查看所有引用 |
| `gI` | Go to Implementation | 跳转到实现 |
| `K` | Hover documentation | 显示文档 |
| `<leader>rn` | Rename | 重命名符号 |
| `<leader>ca` | Code Action | 代码操作 |

**实践任务:**
```
□ 打开一个项目，用 gd 跳转到函数定义
□ 用 gr 查看这个函数的所有调用位置
□ 用 <leader>rn 重命名一个变量
□ 用 K 查看函数文档
```

#### 1.4 自定义插件 (已配置)

**已安装插件速查:**
| 插件 | 功能 | 核心快捷键 |
|------|------|------------|
| diffview.nvim | 完整 diff 视图 | `<leader>gd` |
| harpoon | 文件标记跳转 | `<leader>a`, `<leader>1-4` |
| gitsigns | Git hunk 操作 | `]c`, `[c`, `<leader>hp` |
| vim-tmux-navigator | nvim/tmux 切换 | `C-h/j/k/l` |

---

### 阶段 2: Claude Code + nvim 协作 (Week 3-4)

> [!tip] 核心工作流
> Claude Code 修改 → nvim 查看变更 → 审查/微调 → 继续

#### 2.1 查看 Claude Code 变更

**工作流:**
```
1. Claude Code 修改文件
2. nvim 中按 <leader>gs 查看变更文件列表
3. 选择文件进入
4. 用 ]c / [c 跳转变更位置
5. 用 <leader>hp 预览 hunk
6. 如需完整对比: <leader>gd 打开 Diffview
```

**核心快捷键:**
| 快捷键 | 功能 | 说明 |
|--------|------|------|
| `<leader>gs` | Git Status | 查看所有变更文件 |
| `<leader>gd` | Diffview | 打开完整 diff 视图 |
| `<leader>gc` | Close Diffview | 关闭 diff 视图 |
| `<leader>gh` | File History | 当前文件历史 |
| `]c` / `[c` | 跳转 hunk | 下/上一个变更 |
| `<leader>hp` | Preview hunk | 预览变更内容 |
| `<leader>hs` | Stage hunk | 暂存这个 hunk |
| `<leader>hr` | Reset hunk | 还原这个 hunk |

**实践任务:**
```
□ 让 Claude Code 修改一个文件
□ 在 nvim 中用 <leader>gs 找到变更
□ 用 ]c 跳转到变更位置
□ 用 <leader>hp 预览变更
□ 用 <leader>gd 打开完整 diff
□ 用 <leader>hs 只暂存部分 hunk
```

#### 2.2 自动刷新机制

**已配置行为:**
- 文件在磁盘上变化后自动重载
- 重载时显示通知提示
- 触发场景: 获得焦点、进入 buffer、光标停止

**无需手动操作，但可以:**
```vim
:checktime        " 手动检查文件变化
:e!               " 强制重载当前文件
```

#### 2.3 Harpoon 快速切换

**使用场景:** Claude Code 经常修改多个相关文件，用 Harpoon 快速在它们之间跳转

**工作流:**
```
1. 打开第一个重要文件 → <leader>a 添加
2. 打开第二个重要文件 → <leader>a 添加
3. 用 <leader>1 回到第一个文件
4. 用 <leader>2 回到第二个文件
5. 用 <leader>e 查看/管理所有标记
```

**实践任务:**
```
□ 标记 3 个相关文件 (如 component.tsx, hook.ts, types.ts)
□ 用 <leader>1-3 在它们之间快速切换
□ 用 <leader>e 重新排序或删除标记
```

---

### 阶段 3: 加入 tmux (Week 5-6)

> [!tip] 核心价值
> 一个终端窗口 = nvim + Claude Code + 测试/日志

#### 3.1 基础会话管理

**核心命令:**
```bash
tmux new -s project      # 创建会话
tmux attach -t project   # 连接会话
tmux ls                  # 列出会话
tmux kill-session -t project  # 关闭会话
```

**会话内快捷键 (prefix = Ctrl+b):**
| 快捷键 | 功能 |
|--------|------|
| `C-b d` | 分离会话 (后台运行) |
| `C-b s` | 列出所有会话 |
| `C-b $` | 重命名会话 |
| `C-b w` | 窗口列表 (可预览) |

#### 3.2 面板操作

**分割和切换:**
| 快捷键 | 功能 |
|--------|------|
| `C-b \|` | 垂直分割 |
| `C-b -` | 水平分割 |
| `C-h/j/k/l` | 切换面板 (已配置) |
| `C-b z` | 最大化/恢复面板 |

**调整大小:**
| 快捷键 | 功能 |
|--------|------|
| `C-b H/L` | 左右调整 |
| `C-b J/K` | 上下调整 |

#### 3.3 Vibe Coding 布局

**快速创建布局:**
```bash
C-b C    # 创建 Claude Code 工作布局
```

**布局结构:**
```
+---------------------------+------------------+
|                           |                  |
|        Neovim             |   Claude Code    |
|        (60%)              |   (40%)          |
|                           |                  |
+---------------------------+                  |
|      Git/Tests (25%)      |                  |
+---------------------------+------------------+
```

**实践任务:**
```
□ 创建一个 tmux 会话
□ 用 C-b C 创建工作布局
□ 左上: nvim 打开项目
□ 右边: 运行 claude-code
□ 左下: 运行 git status --watch 或测试
□ 用 C-h/l 在 nvim 和 Claude Code 面板间切换
```

#### 3.4 复制模式 (查看长输出)

**进入和导航:**
| 快捷键 | 功能 |
|--------|------|
| `C-b [` | 进入复制模式 |
| `hjkl` | vim 风格移动 |
| `/` | 搜索 |
| `v` | 开始选择 |
| `y` | 复制 |
| `q` | 退出 |

**使用场景:** Claude Code 输出太长，需要向上滚动查看

---

## Quick Reference / Cheatsheet

### nvim 核心

```
━━━ 移动 ━━━
h/j/k/l     基础移动
w/b         下/上一个词
e           词尾
0/$         行首/尾
gg/G        文件首/尾
f<char>     跳到字符
%           匹配括号

━━━ 编辑 ━━━
i/a         插入/追加
o/O         下/上方新行
d + motion  删除
c + motion  修改
y + motion  复制
p/P         粘贴后/前
u/C-r       撤销/重做
.           重复上次

━━━ 搜索 ━━━
/pattern    向下搜索
?pattern    向上搜索
n/N         下/上一个匹配
*/#         搜索当前词
```

### Telescope 搜索

```
<leader>sf    搜索文件名
<leader>sg    全文搜索 (grep)
<leader>sw    搜索当前词
<leader>ss    文档符号
<leader>sr    恢复上次搜索
<leader>s/    搜索打开的 buffer

━━━ 搜索结果中 ━━━
<C-n/p>       上下移动
<CR>          打开
<C-x>         水平分割打开
<C-v>         垂直分割打开
<C-q>         发送到 quickfix
```

### LSP 导航

```
gd            跳转定义
gr            查看引用
gI            跳转实现
gD            跳转声明
K             悬浮文档
<leader>rn    重命名
<leader>ca    代码操作
<leader>D     类型定义
[d / ]d       上/下一个诊断
```

### Git (gitsigns + diffview)

```
━━━ 查看变更 ━━━
<leader>gs    Git Status (变更文件)
<leader>gd    打开 Diffview
<leader>gc    关闭 Diffview
<leader>gh    当前文件历史
<leader>gH    仓库历史
<leader>gb    Git 分支
<leader>gl    Git 日志

━━━ Hunk 操作 ━━━
]c / [c       下/上一个变更
<leader>hp    预览 hunk
<leader>hs    暂存 hunk
<leader>hr    还原 hunk
<leader>hS    暂存整个文件
<leader>hR    还原整个文件
<leader>hd    Diff 当前文件
```

### Harpoon 文件标记

```
<leader>a     添加当前文件
<leader>e     打开标记菜单
<leader>1     跳转到标记 1
<leader>2     跳转到标记 2
<leader>3     跳转到标记 3
<leader>4     跳转到标记 4
```

### tmux

```
━━━ 会话 ━━━
tmux new -s name    创建会话
tmux attach -t name 连接会话
C-b d               分离会话
C-b s               会话列表
C-b $               重命名会话

━━━ 面板 ━━━
C-b |               垂直分割
C-b -               水平分割
C-h/j/k/l           切换面板 (与 nvim 无缝)
C-b z               最大化/恢复
C-b H/L             左右调整大小
C-b J/K             上下调整大小
C-b x               关闭面板

━━━ 布局 ━━━
C-b C               Claude Code 工作布局
C-b V               Vibe 布局
C-b Space           切换布局

━━━ 复制模式 ━━━
C-b [               进入复制模式
/                   搜索
v                   开始选择
y                   复制
q                   退出

━━━ 其他 ━━━
C-b r               重载配置
C-b G               Git diff 面板
C-b S               同步面板输入
```

### Claude Code 协作流程

```
━━━ Claude 修改后查看 ━━━
1. <leader>gs    查看变更文件
2. 选择文件进入
3. ]c / [c       跳转变更位置
4. <leader>hp    预览 hunk
5. <leader>gd    (可选) 完整 diff

━━━ 快速定位代码 ━━━
1. <leader>sg    搜索函数名
2. gd            跳转定义
3. gr            查看引用
4. <leader>a     添加到 harpoon

━━━ 多文件审查 ━━━
1. <leader>a     标记相关文件
2. <leader>1-4   快速切换
3. <leader>e     管理标记
```

---

## 配置文件位置

```bash
# Neovim
~/.config/nvim/init.lua                    # 主配置
~/.config/nvim/lua/custom/plugins/init.lua # 自定义插件
~/.config/nvim/lua/kickstart/plugins/      # Kickstart 插件

# tmux
~/.tmux.conf                               # tmux 配置

# Claude Code
~/.claude/settings.json                    # 全局设置
```

---

## 常见问题

> [!warning] 注意事项
> 插件更新后需要重启 nvim

### Q: C-h/j/k/l 在 nvim 里不工作?
A: 确保 vim-tmux-navigator 已安装，运行 `:Lazy` 检查

### Q: 文件变更后没有自动刷新?
A: 确认 `autoread` 已启用，可以手动运行 `:checktime`

### Q: Diffview 显示空白?
A: 确保在 git 仓库中，且有未提交的变更

### Q: Harpoon 标记丢失?
A: Harpoon 标记按项目存储，切换项目后标记不同

---

## Resources

- [Kickstart.nvim](https://github.com/nvim-lua/kickstart.nvim)
- [LazyVim 文档](https://lazyvim.org/)
- [ThePrimeagen Harpoon](https://github.com/ThePrimeagen/harpoon)
- [vim-tmux-navigator](https://github.com/christoomey/vim-tmux-navigator)
- [diffview.nvim](https://github.com/sindrets/diffview.nvim)
- [[Learning/Skills Quick Reference]] - 其他 Skills 速查

---

## Related Skills

- [[Learning/skills/claude-code-basics]]
- [[Learning/skills/git-advanced-workflows]]
- [[Learning/skills/telescope-mastery]]

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-01-12 | 创建学习计划，完成配置 |

---

*Back to [[Learning/Skills Mastery]]*
