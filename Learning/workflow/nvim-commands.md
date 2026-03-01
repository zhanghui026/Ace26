---
aliases: [Nvim Commands, Neovim Cheatsheet]
tags: [nvim, reference, commands, cheatsheet]
created: 2026-01-27
updated: 2026-01-27
---

# Nvim Commands Quick Reference

> 基于 Vibe Coding Workflow 的 Neovim 命令速查表

---

## 基础移动 (Motion)

```vim
" 字符级移动
h           " 左移
j           " 下移
k           " 上移
l           " 右移

" 单词级移动
w           " 下一个词首
b           " 上一个词首
e           " 下一个词尾
W/B/E       " 同上，但以空格分词

" 行内移动
0           " 行首（包括空格）
^           " 行首第一个非空字符
$           " 行尾
g_          " 行尾最后一个非空字符

" 文件级移动
gg          " 文件首行
G           " 文件末行
:42         " 跳转到第 42 行
42G         " 跳转到第 42 行

" 精确跳转
f{char}     " 向后跳到字符
F{char}     " 向前跳到字符
t{char}     " 向后跳到字符前
T{char}     " 向前跳到字符前
;           " 重复上次 f/t
,           " 反向重复上次 f/t

" 括号匹配
%           " 跳转到匹配的括号

" 屏幕移动
H           " 屏幕顶部
M           " 屏幕中间
L           " 屏幕底部
zt          " 当前行移到屏幕顶部
zz          " 当前行移到屏幕中间
zb          " 当前行移到屏幕底部
```

---

## 编辑命令 (Edit)

```vim
" 进入插入模式
i           " 光标前插入
a           " 光标后插入
I           " 行首插入
A           " 行尾插入
o           " 下方新行插入
O           " 上方新行插入

" 删除 (Delete)
x           " 删除光标字符
X           " 删除光标前字符
dd          " 删除整行
D           " 删除到行尾
d + motion  " 删除 motion 范围
dw          " 删除到下个词
d$          " 删除到行尾
d0          " 删除到行首
dgg         " 删除到文件首
dG          " 删除到文件末

" 修改 (Change)
cc          " 修改整行
C           " 修改到行尾
c + motion  " 修改 motion 范围
cw          " 修改到下个词
ct"         " 修改到引号前
ci"         " 修改引号内容
ca"         " 修改包括引号

" 复制 (Yank)
yy          " 复制整行
Y           " 复制整行
y + motion  " 复制 motion 范围
yiw         " 复制当前词
yap         " 复制当前段落

" 粘贴 (Paste)
p           " 光标后粘贴
P           " 光标前粘贴
]p          " 粘贴并调整缩进

" 撤销/重做
u           " 撤销
Ctrl-r      " 重做
.           " 重复上次操作

" 缩进
>>          " 右缩进
<<          " 左缩进
==          " 自动缩进
>ap         " 段落右缩进
<ap         " 段落左缩进
```

---

## 搜索和替换

```vim
" 搜索
/pattern    " 向下搜索
?pattern    " 向上搜索
n           " 下一个匹配
N           " 上一个匹配
*           " 搜索光标下的词（向下）
#           " 搜索光标下的词（向上）
gd          " 跳转到局部定义
gD          " 跳转到全局定义

" 替换
:s/old/new        " 替换当前行第一个
:s/old/new/g      " 替换当前行所有
:%s/old/new/g     " 替换全文所有
:%s/old/new/gc    " 替换全文所有（确认）
:'<,'>s/old/new/g " 替换选中区域

" 大小写
~           " 切换大小写
gu + motion " 转小写
gU + motion " 转大写
guw         " 词转小写
gUw         " 词转大写
```

---

## Visual 模式

```vim
" 进入 Visual 模式
v           " 字符选择
V           " 行选择
Ctrl-v      " 块选择
gv          " 重新选择上次选区

" 选择后操作
d           " 删除选区
c           " 修改选区
y           " 复制选区
>           " 右缩进
<           " 左缩进
=           " 自动缩进

" 文本对象 (在 Visual 或 Operator 后使用)
iw          " 内部词
aw          " 词（含空格）
is          " 内部句子
as          " 句子（含空格）
ip          " 内部段落
ap          " 段落（含空行）
i" / a"     " 引号内/含引号
i( / a(     " 括号内/含括号
i{ / a{     " 花括号内/含花括号
it / at     " 标签内/含标签
```

---

## 窗口和缓冲区

```vim
" 窗口分割
:split / :sp      " 水平分割
:vsplit / :vs     " 垂直分割
Ctrl-w s          " 水平分割
Ctrl-w v          " 垂直分割

" 窗口切换
Ctrl-w h          " 切换到左窗口
Ctrl-w j          " 切换到下窗口
Ctrl-w k          " 切换到上窗口
Ctrl-w l          " 切换到右窗口
Ctrl-w w          " 循环切换

" 窗口调整
Ctrl-w =          " 均分窗口
Ctrl-w _          " 最大化高度
Ctrl-w |          " 最大化宽度
Ctrl-w +          " 增加高度
Ctrl-w -          " 减少高度
Ctrl-w >          " 增加宽度
Ctrl-w <          " 减少宽度

" 窗口移动
Ctrl-w H/J/K/L    " 移动窗口到边缘

" 缓冲区
:bn / :bnext      " 下一个缓冲区
:bp / :bprev      " 上一个缓冲区
:bd               " 关闭缓冲区
:ls / :buffers    " 列出所有缓冲区
:b {name}         " 跳转到缓冲区
```

## 文件浏览和目录树

### 1. Telescope（推荐 - 已安装）

Telescope 是当前配置的主要文件查找工具，使用 `<leader>`（空格键）作为前缀：

```vim
" 文件搜索
<leader>sf        " [S]earch [F]iles - 搜索文件名
<leader>sg        " [S]earch by [G]rep - 全文搜索
<leader>sw        " [S]earch current [W]ord - 搜索当前词
<leader>sr        " [S]earch [R]esume - 恢复上次搜索
<leader>s.        " [S]earch Recent Files - 最近文件
<leader><leader>  " [ ] Find existing buffers - 打开的文件列表

" 其他搜索
<leader>sh        " [S]earch [H]elp - 帮助标签
<leader>sk        " [S]earch [K]eymaps - 快捷键列表
<leader>sd        " [S]earch [D]iagnostics - 诊断信息
<leader>ss        " [S]earch [S]elect Telescope - Telescope 内置功能
<leader>/         " 搜索当前缓冲区内容
<leader>s/        " 搜索打开的文件

" Git 相关（custom/plugins 中配置）
<leader>gs        " Git [S]tatus - 变更文件列表
<leader>gb        " Git [B]ranches - 分支列表
<leader>gl        " Git [L]og - 提交日志
```

#### 在 Telescope 结果中操作：

| 按键 | 功能 |
|------|------|
| `Ctrl-n` / `Ctrl-p` | 上下移动选择 |
| `Enter` | 打开文件 |
| `Ctrl-x` | 水平分割打开 |
| `Ctrl-v` | 垂直分割打开 |
| `Ctrl-t` | 新标签页打开 |
| `Ctrl-q` | 发送到 quickfix |
| `Esc` | 退出 Telescope |

---

### 2. Neo-tree（已启用）

Neo-tree 是侧边栏目录树插件，配置在 `~/.config/nvim/lua/kickstart/plugins/neo-tree.lua`。

```vim
" Neo-tree 快捷键
\\                " 打开/关闭目录树（反斜杠键）
```

#### Neo-tree 操作：

| 按键 | 功能 |
|------|------|
| `Enter` | 打开文件/展开目录 |
| `\\` | 关闭目录树窗口 |
| `a` | 创建文件/目录 |
| `d` | 删除 |
| `r` | 重命名 |
| `c` | 复制 |
| `x` | 剪切 |
| `p` | 粘贴 |

---

### 3. Netrw（Nvim 内置文件浏览器）

无需插件，随时可用：

```vim
:Explore / :Ex        " 打开目录树 (当前目录)
:Sexplore            " 水平分割打开目录树
:Vexplore            " 垂直分割打开目录树
:E                   " 打开当前文件所在目录的树
```

#### Netrw 操作：

| 按键 | 功能 |
|------|------|
| `Enter` | 打开文件或进入目录 |
| `-` | 返回上级目录 |
| `i` | 切换显示方式 (tree/list) |
| `v` | 垂直分割打开文件 |
| `o` | 水平分割打开文件 |
| `t` | 新标签页打开文件 |
| `d` | 创建新目录 |
| `%` | 创建新文件 |
| `D` | 删除文件/目录 |
| `R` | 重命名文件/目录 |

---

## 快速参考：打开文件的几种方式

```vim
" 方式1：Telescope（最常用）
<leader>sf          " 按文件名搜索，Enter 打开

" 方式2：Neo-tree
\\                   " 打开目录树，j/k 移动，Enter 打开

" 方式3：Netrw
:Ex                 " 打开目录树，j/k 移动，Enter 打开

" 方式4：直接编辑
:e <filepath>       " 编辑指定文件
:vs <filepath>      " 垂直分割打开文件
:sp <filepath>      " 水平分割打开文件
```

---

## Git 操作（Diffview + Telescope）

### Diffview 快捷键

```vim
<leader>gd        " Git [D]iffview - 查看所有未提交修改
<leader>gh        " Git file [H]istory - 当前文件提交历史
<leader>gH        " Git repo [H]istory - 整个仓库提交历史
<leader>gc        " Git diffview [C]lose - 关闭 Diffview
```

### Telescope Git 扩展

```vim
<leader>gl        " Git [L]og - 查看提交日志
<leader>gs        " Git [S]tatus - 查看变更文件列表
<leader>gb        " Git [B]ranches - 查看分支列表
```

### 使用示例

| 你想做什么 | 按什么键 |
|-----------|---------|
| 看最近提交记录 | `<leader>gl` |
| 看某次提交改了哪些文件 | `<leader>gl` → 选提交 → `Enter` |
| 看上次提交的文件 | `<leader>gH` |
| 看当前文件的历史修改 | `<leader>gh` |
| 看有哪些文件被修改了 | `<leader>gs` |
| 对比未提交的修改 | `<leader>gd` |

---

## Harpoon 文件标记

Harpoon 用于在多个文件之间快速切换，适合在开发一个功能时频繁跳转的场景。

### 快捷键

```vim
<leader>a         " [A]dd - 将当前文件添加到标记列表
<leader>e         " m[E]nu - 打开标记菜单
<leader>1         " 跳转到标记 1
<leader>2         " 跳转到标记 2
<leader>3         " 跳转到标记 3
<leader>4         " 跳转到标记 4
```

### 使用流程

1. 打开文件，按 `<leader>a` 添加到标记
2. 重复步骤1，标记2-4个相关文件
3. 按 `<leader>1/2/3/4` 在标记文件间快速跳转
4. 按 `<leader>e` 查看/管理标记列表

### 使用场景

开发一个功能时，通常有2-4个核心文件需要反复修改：
- 组件文件 `<leader>1`
- 样式文件 `<leader>2`
- 测试文件 `<leader>3`
- 类型定义 `<leader>4`

---

## LSP 快捷键

```vim
" 导航
gd                " 跳转到定义 (Go to Definition)
gr                " 查看引用 (Go to References)
gI                " 跳转到实现 (Go to Implementation)
gD                " 跳转到声明 (Go to Declaration)

" 文档和信息
K                 " 悬浮文档 (Hover)
<leader>D         " 类型定义

" 代码操作
<leader>rn        " 重命名 (Rename)
<leader>ca        " 代码操作 (Code Action)
<leader>ds        " 文档符号 (Document Symbols)
<leader>ws        " 工作区符号 (Workspace Symbols)

" 诊断
[d                " 上一个诊断
]d                " 下一个诊断
<leader>e         " 显示诊断浮窗
<leader>q         " 设置诊断到 location list
```

---

## Git 操作 (gitsigns + diffview)

```vim
" 查看变更
<leader>gs        " Git Status（变更文件列表）
<leader>gd        " 打开 Diffview
<leader>gc        " 关闭 Diffview
<leader>gh        " 当前文件历史
<leader>gH        " 仓库历史
<leader>gb        " Git 分支列表
<leader>gl        " Git 提交日志

" Hunk 操作
]c                " 下一个变更 (Next Hunk)
[c                " 上一个变更 (Previous Hunk)
<leader>hp        " 预览 Hunk
<leader>hs        " 暂存 Hunk (Stage)
<leader>hr        " 还原 Hunk (Reset)
<leader>hS        " 暂存整个文件
<leader>hR        " 还原整个文件
<leader>hd        " Diff 当前文件
<leader>hD        " Diff 相对于 index
<leader>hb        " 显示行的 Blame
<leader>tb        " 切换 Blame 显示
```

---

## Harpoon 文件标记

```vim
<leader>a         " 添加当前文件到标记
<leader>e         " 打开 Harpoon 标记菜单
<leader>1         " 跳转到标记 1
<leader>2         " 跳转到标记 2
<leader>3         " 跳转到标记 3
<leader>4         " 跳转到标记 4
```

---

## 宏 (Macro)

```vim
q{register}       " 开始录制宏到 register
q                 " 停止录制
@{register}       " 执行宏
@@                " 重复上次宏
{count}@{register}" 执行宏 count 次

" 示例
qa                " 开始录制到 a
... 操作 ...
q                 " 停止录制
@a                " 执行宏 a
5@a               " 执行宏 a 5次
```

---

## 寄存器 (Register)

```vim
"{register}       " 使用指定寄存器

" 特殊寄存器
""                " 默认寄存器
"0                " 复制专用寄存器
"1-9              " 删除历史
"+                " 系统剪贴板
"*                " 选择缓冲区
"_                " 黑洞寄存器（不保存）
"%                " 当前文件名
":                " 上次命令
"/                " 上次搜索

" 使用示例
"+yy              " 复制到系统剪贴板
"+p               " 从系统剪贴板粘贴
"ayy              " 复制到寄存器 a
"ap               " 粘贴寄存器 a
:reg              " 查看所有寄存器
```

---

## 标记 (Mark)

```vim
m{a-z}            " 设置本地标记
m{A-Z}            " 设置全局标记
'{mark}           " 跳转到标记行首
`{mark}           " 跳转到标记精确位置
''                " 跳回上次位置（行首）
``                " 跳回上次位置（精确）
'.                " 跳到上次修改位置
:marks            " 查看所有标记
:delmarks!        " 删除所有小写标记
```

---

## Fold 折叠

```vim
zo                " 打开折叠
zc                " 关闭折叠
za                " 切换折叠
zR                " 打开所有折叠
zM                " 关闭所有折叠
zj                " 移到下一个折叠
zk                " 移到上一个折叠
```

---

## 命令模式技巧

```vim
" 命令行编辑
Ctrl-p / Ctrl-n   " 历史命令
Ctrl-r "          " 插入寄存器内容
Ctrl-r %          " 插入当前文件名
Ctrl-w            " 删除上一个词
Ctrl-u            " 删除整行

" 范围命令
:1,10d            " 删除 1-10 行
:%y               " 复制全文
:'<,'>            " 选中区域（自动）
:.,$              " 当前行到末尾
:g/pattern/d      " 删除匹配行
:v/pattern/d      " 删除不匹配行

" 文件操作
:e filename       " 打开文件
:e!               " 强制重载文件
:w                " 保存
:w filename       " 另存为
:q                " 退出
:q!               " 强制退出
:wq / :x / ZZ     " 保存并退出
:wa               " 保存所有
:qa               " 退出所有

" 其他
:!command         " 执行外部命令
:r !command       " 插入命令输出
:checktime        " 检查文件变化
:source %         " 重载当前配置文件
```

---

## 组合技巧

```vim
" Operator + Motion 模式
d2w               " 删除 2 个词
c3j               " 修改当前行及下 3 行
y4k               " 复制当前行及上 4 行
>5j               " 缩进当前行及下 5 行

" Text Object 模式
diw               " 删除内部词
ciw               " 修改内部词
yi"               " 复制引号内容
ca{               " 修改花括号及内容
vi(               " 选择括号内容
vat               " 选择标签及内容

" 重复操作
.                 " 重复上次修改
;                 " 重复上次 f/t
@:                " 重复上次命令
&                 " 重复上次替换
```

---

## 实用工作流

### Claude Code 协作流程

```vim
1. <leader>gs     " 查看 Claude 修改的文件
2. 选择文件进入
3. ]c / [c        " 跳转到变更位置
4. <leader>hp     " 预览变更详情
5. <leader>gd     " （可选）打开完整 diff
6. <leader>hs     " 暂存认可的变更
7. <leader>hr     " 还原不需要的变更
```

### 快速定位代码

```vim
1. <leader>sg     " 搜索函数名/变量
2. gd             " 跳转到定义
3. gr             " 查看所有引用
4. <leader>a      " 添加到 Harpoon 标记
5. <leader>1-4    " 在标记的文件间快速切换
```

### 多文件审查

```vim
1. <leader>a      " 标记第一个文件
2. 打开第二个文件
3. <leader>a      " 标记第二个文件
4. <leader>1      " 跳回第一个文件
5. <leader>2      " 跳回第二个文件
6. <leader>e      " 管理所有标记
```

---

## 配置文件

```bash
# Neovim 配置
~/.config/nvim/init.lua
~/.config/nvim/lua/custom/plugins/init.lua
~/.config/nvim/lua/kickstart/plugins/

# 查看配置
:echo stdpath('config')     " 配置目录
:echo stdpath('data')       " 数据目录
:Lazy                       " 插件管理器
:Mason                      " LSP 管理器
:checkhealth                " 健康检查
```

---

## 相关资源

- [[Learning/Vibe-Coding-Workflow|Vibe Coding Workflow]] - 完整学习路径
- [[Learning/Skills Quick Reference|Skills Quick Reference]] - 其他技能速查
- [Kickstart.nvim](https://github.com/nvim-lua/kickstart.nvim) - 配置基础
- [vim-tmux-navigator](https://github.com/christoomey/vim-tmux-navigator) - tmux 集成
- [diffview.nvim](https://github.com/sindrets/diffview.nvim) - Git diff 视图

---

*Created: 2026-01-27*
*Based on: [[Learning/Vibe-Coding-Workflow]]*
