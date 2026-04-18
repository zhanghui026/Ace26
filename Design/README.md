---
aliases: [Design, UI, Assets]
tags: [moc, design, ui, 2026]
created: 2026-04-18
updated: 2026-04-18
---

# Design

> UI 设计稿、AI 生成图、系统设计图的集中存放点。

---

## 结构

```
Design/
├── README.md        # 本文件
├── UI/              # 界面稿：截图、Figma 链接、布局草图
├── AI-Gen/          # AI 生成图
│   ├── YYYY-MM/     # 按月分组
│   └── Prompts/     # 常用 Prompts 模板
├── System/          # 架构图、时序图、canvas、C4
└── assets/          # 通用图片 / 字体 / 配色样例
```

---

## AI 生图工具

### mmx image generate

使用 MiniMax Image-01 模型生成图片：

```bash
mmx image generate --prompt "你的描述" --aspect-ratio 16:9 --out-dir ./output --out-prefix "name"
```

**常用参数：**

| 参数 | 说明 | 示例 |
|------|------|------|
| `--prompt` | 图片描述 | 必须 |
| `--aspect-ratio` | 宽高比 | `16:9`, `1:1`, `9:16` |
| `--n` | 生成数量 | 默认 1 |
| `--out-dir` | 输出目录 | `./images` |
| `--out-prefix` | 文件名前缀 | `my-image` |
| `--quiet` | 静默模式 | 不显示进度 |

### 常用命令示例

```bash
# 生成一张 16:9 图片
mmx image generate --prompt "..." --aspect-ratio 16:9 --out-dir . --out-prefix "01" --quiet

# 生成正方形图片
mmx image generate --prompt "..." --aspect-ratio 1:1 --out-dir . --out-prefix "avatar" --quiet

# 生成竖版图片
mmx image generate --prompt "..." --aspect-ratio 9:16 --out-dir . --out-prefix "poster" --quiet
```

---

## AI 生图项目

### 史诗剪影叙事海报 (epic-silhouette)

**签名：** coeus  
**工具：** mmx image generate (MiniMax Image-01)  
**风格：** 电影海报 × 梦幻水彩融合  
**签名：** coeus

**生成参数：**
- 宽高比：16:9
- 主题：叙事史诗、宏大叙事、诗意氛围

**查看详情：** [[Prompts/image/epic-silhouette-v2]]

**生成记录：**
- [[Design/AI-Gen/2026-04/2026-04-18-epic-silhouette]] - 12 主题首批生成

---

## 约定

### 命名系统

| 类型 | 格式 | 示例 |
|------|------|------|
| UI | `<project>-<screen>-<variant>.png` | `english-helper-login-v2.png` |
| AI-Gen | `<slug>-<timestamp>.jpg` | `epic-silhouette-20260418.jpg` |
| 专题 | `<index>-<slug>_001.jpg` | `01-ancient-civilization-dawn_001.jpg` |

### 元数据记录

每个生成批次需创建元数据文件：

```
Design/AI-Gen/YYYY-MM/
├── 01-theme_001.jpg
├── 02-theme_002.jpg
└── YYYY-MM-DD-<project>.md  ← 元数据
```

元数据内容：
- prompt 完整内容
- 使用的工具和参数
- 生成时间和模型
- 所有生成文件的对应关系

---

## 引用规范

- Vault 内用 `![[Design/AI-Gen/2026-04/xxx.jpg]]`
- Prompts 统一放在 `Prompts/image/` 维护
- 项目文档引用 Design 里的资产，**不要复制**

---

## 聚合视图

### 最近设计资产
```dataview
TABLE file.mtime as "Modified"
FROM "Design"
WHERE file.name != "README"
SORT file.mtime DESC
LIMIT 15
```

---

*Back to [[Home]]*
