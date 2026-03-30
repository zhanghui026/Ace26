---
tags: [cli, tools, productivity, terminal]
created: 2026-03-10
updated: 2026-03-10
status: learning
category: productivity
source: community
---

# 2025-2026 年度最值得安装的终端与 CLI 工具推荐

> 本报告整理自社区讨论、技术博客和 GitHub Trending，涵盖现代化命令替代品、Shell 增强、AI 工具和专项领域工具。

---

## 一、现代化的基础命令替代品

用 Rust/Go 重写的核心命令，性能和体验远超传统 Unix 命令。

| 工具 | 替代 | GitHub | 简介 |
| :--- | :--- | :--- | :--- |
| **eza** | `ls` | [eza-community/eza](https://github.com/eza-community/eza) | 现代 `ls`，支持颜色高亮、树状视图、Git 状态、图标，速度更快 |
| **bat** | `cat` | [sharkdp/bat](https://github.com/sharkdp/bat) | 语法高亮、Git 集成、自动分页、行号显示 |
| **ripgrep** (rg) | `grep` | [BurntSushi/ripgrep](https://github.com/BurntSushi/ripgrep) | 极快搜索，默认递归，尊重 `.gitignore`，比 grep 快 10x+ |
| **fd** | `find` | [sharkdp/fd](https://github.com/sharkdp/fd) | 语法简洁，默认忽略隐藏文件和 `.gitignore` |
| **zoxide** | `cd` | [ajeetdsouza/zoxide](https://github.com/ajeetdsouza/zoxide) | 智能目录跳转，模糊匹配，用 `z dirname` 快速跳转 |
| **dust** | `du` | [bootandy/dust](https://github.com/bootandy/dust) | 直观显示目录大小，树状图展示 |
| **btop** | `top` | [aristocratos/btop](https://github.com/aristocratos/btop) | 漂亮资源监控器，CPU/内存/网络/进程，支持鼠标操作 |
| **sd** | `sed` | [chmln/sd](https://github.com/chmln/sd) | 更直观的查找替换工具，语法比 sed 简单 |

---

## 二、终端与 Shell 环境增强

### 2.1 终端模拟器

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **Ghostty** | [ghostty-org/ghostty](https://github.com/ghostty-org/ghostty) | Zig 语言编写，极致性能，原生体验，跨平台，配置简单 |
| **WezTerm** | [wez/wezterm](https://github.com/wez/wezterm) | GPU 加速，跨平台，Lua 配置，多路复用，字体连字支持 |
| **Alacritty** | [alacritty/alacritty](https://github.com/alacritty/alacritty) | 极简高性能，OpenGL 渲染，追求速度首选 |
| **Warp** | [warp.dev](https://warp.dev/) | 集成 AI 的现代终端，智能命令建议，工作流共享 |

### 2.2 终端复用器

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **tmux** | [tmux/tmux](https://github.com/tmux/tmux) | 经典终端复用器，庞大用户基础和插件生态 |
| **Zellij** | [zellij-org/zellij](https://github.com/zellij-org/zellij) | 更友好的 UI，布局管理，插件系统，比 tmux 更容易上手 |

### 2.3 Shell 与提示符

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **Fish Shell** | [fish-shell/fish-shell](https://github.com/fish-shell/fish-shell) | 智能自动建议，语法高亮，开箱即用 |
| **Nushell** | [nushell/nushell](https://github.com/nushell/nushell) | 命令输出视为结构化数据，像操作数据库一样查询 |
| **Starship** | [starship/starship](https://github.com/starship/starship) | 极简快速，跨 Shell 提示符，自动显示 Git 分支、语言版本 |
| **Atuin** | [atuinsh/atuin](https://github.com/atuinsh/atuin) | SQLite 替代 Shell 历史，跨设备同步，智能搜索 |
| **Zsh + Oh My Zsh** | [ohmyzsh/ohmyzsh](https://github.com/ohmyzsh/ohmyzsh) | 功能强大的 Shell + 插件生态 |

---

## 三、AI 赋能的智能工具

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **Aider** | [Aider-AI/aider](https://github.com/Aider-AI/aider) | 终端 AI 编程助手，自然语言指示修改代码、编写测试 |
| **GitHub Copilot CLI** | [docs.github.com](https://docs.github.com/en/copilot/github-copilot-in-the-cli) | 自然语言翻译成 Shell 命令，解释复杂命令 |
| **Claude Code** | [anthropics/claude-code](https://github.com/anthropics/claude-code) | Anthropic 编码工具，理解代码库，执行编辑和命令 |
| **OpenCode** | [opencode-ai/opencode](https://github.com/opencode-ai/opencode) | 开源 AI 编码助手，终端运行 |
| **OpenAI Codex CLI** | [openai/codex](https://github.com/openai/codex) | OpenAI 轻量级编码代理 |

---

## 四、专项领域的强力工具

### 4.1 Git 与代码审查

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **lazygit** | [jesseduffield/lazygit](https://github.com/jesseduffield/lazygit) | Git TUI，可视化分支/提交/冲突解决 |
| **delta** | [dandavison/delta](https://github.com/dandavison/delta) | Git diff 语法高亮分页器，更美观易读 |
| **difftastic** | [Wilfred/difftastic](https://github.com/Wilfred/difftastic) | 理解语法的结构化差异比较，感知代码结构变化 |
| **gh** | [cli/cli](https://github.com/cli/cli) | GitHub 官方 CLI，PR、issue、action 管理 |

### 4.2 文件管理与模糊搜索

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **yazi** | [sxyazi/yazi](https://github.com/sxyazi/yazi) | Rust 编写的极快文件管理器，异步 I/O，文件预览 |
| **fzf** | [junegunn/fzf](https://github.com/junegunn/fzf) | 通用命令行模糊搜索，可与各种命令集成 |
| **lf** | [gokcehan/lf](https://github.com/gokcehan/lf) | Go 编写的终端文件管理器，简洁高性能 |
| **duf** | [muesli/duf](https://github.com/muesli/duf) | 磁盘使用情况，比 `df` 更好看 |
| **ncdu** | [djcacout/ncdu](https://dev.yorhel.nl/ncdu) | 交互式磁盘使用分析，定位大文件 |
| **tree** | [tree/tree](https://github.com/tree/tree) | 以树状图展示目录结构 |

### 4.3 网络与数据处理

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **xh** | [ducaale/xh](https://github.com/ducaale/xh) | Rust 编写，比 curl 更快，友好 UI，JSON 原生支持 |
| **httpie** | [httpie/httpie](https://github.com/httpie/httpie) | 人类友好的 HTTP 客户端，语法简洁美观 |
| **jq** | [jqlang/jq](https://github.com/jqlang/jq) | JSON 处理瑞士军刀 |
| **yq** | [mikefarah/yq](https://github.com/mikefarah/yq) | 类似 jq 语法处理 YAML/XML |
| **lazydocker** | [jesseduffield/lazydocker](https://github.com/jesseduffield/lazydocker) | Docker TUI，管理容器/镜像/日志 |

### 4.4 其他实用工具

| 工具 | GitHub | 简介 |
| :--- | :--- | :--- |
| **glow** | [charmbracelet/glow](https://github.com/charmbracelet/glow) | 命令行渲染 Markdown |
| **hyperfine** | [sharkdp/hyperfine](https://github.com/sharkdp/hyperfine) | 命令行基准测试工具 |
| **mise** | [jdx/mise](https://github.com/jdx/mise) | 多语言版本管理器，替代 nvm/pyenv |
| **tldr** | [tldr-pages/tldr](https://github.com/tldr-pages/tldr) | 简化版 man pages |
| **direnv** | [direnv/direnv](https://github.com/direnv/direnv) | 按目录自动加载环境变量 |
| **k9s** | [derailed/k9s](https://github.com/derailed/k9s) | Kubernetes 集群管理 TUI |
| **neovim** | [neovim/neovim](https://github.com/neovim/neovim) | 现代终端编辑器，扩展性极强 |
| **uv** | [astral-sh/uv](https://github.com/astral-sh/uv) | 超快 Python 包管理器 |
| **opencode** | [opencode-ai/opencode](https://github.com/opencode-ai/opencode) | 开源 AI 编码助手 |

---

## 五、趋势总结

1. **性能革命** — Rust 带来内存安全和高并发，`ripgrep`、`eza`、`yazi` 引领速度升级
2. **体验至上** — `lazygit`、`btop` 等 TUI 应用降低认知负荷
3. **AI 原生** — `Aider`、`Copilot CLI` 实现人机协作
4. **生态整合** — `mise`、`Starship` 解决跨语言环境一致性

---

## 参考资源

- [awesome-cli-apps](https://github.com/agarrharr/awesome-cli-apps) — 数百个 CLI 工具合集
- [awesome-tuis](https://github.com/rothgar/awesome-tuis) — TUI 工具合集
- [Terminal Trove](https://terminaltrove.com/) — 终端资源站

---

## 已安装检查

- [x] eza
- [x] bat
- [x] ripgrep (rg)
- [x] fd
- [x] zoxide
- [x] btop
- [x] starship
- [x] fzf
- [x] lazygit
- [x] delta
- [x] tmux
- [x] ghostty
- [x] Atuin
- [x] tldr
- [x] yazi
- [x] Nushell
- [x] Lazydocker
- [x] mise
- [x] difftastic
- [x] xh
- [x] yq
- [x] gh (GitHub CLI)
- [x] duf
- [x] ncdu
- [x] glow
- [x] tree
- [x] neovim
- [x] uv
- [x] opencode
- [ ] httpie (已安装 xh 替代)
- [ ] lf
- [ ] k9s
- [ ] direnv
- [ ] hyperfine
