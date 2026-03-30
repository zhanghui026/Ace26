---
aliases: [x-clip, twitter-clipping, X Clipping, Tweet Saver]
tags: [skill, learning, productivity, browser, x, twitter, obsidian, clipping]
skill: x-clipping
category: productivity
status: practiced
source: self
learned: 2026-03-18
updated: 2026-03-18
---

# X/Twitter Clipping Skill

将 X/Twitter 推文或长文（X Article）完整保存到 Obsidian vault 的标准工作流。
基于 **chrome-cdp-skill**，继承真实 Chrome 登录态，无需额外认证。

---

## 自动化脚本

核心提取逻辑已封装为 `clip_tweet.js`，支持 CLI 和模块两种调用方式：

```bash
# CLI: 提取并保存到 Clippings/
node ~/2026/Skills/scripts/clip_tweet.js <targetId> <tweetUrl> --save

# CLI: 仅输出 JSON（不保存）
node ~/2026/Skills/scripts/clip_tweet.js <targetId> <tweetUrl>
```

bookmarks 同步脚本直接复用此模块：
```bash
node ~/.agents/skills/x-bookmarks-inbox/scripts/sync_x_bookmarks_cdp.js --days=10
```

## 工具链

| 工具 | 用途 |
|------|------|
| `clip_tweet.js` | 封装了以下全部提取逻辑的共享模块 |
| `chrome-cdp snap` | 抓取完整正文 + 回复（accessibility tree） |
| `chrome-cdp eval` + `querySelectorAll` | 提取页面内嵌图片 URL、视频封面、外链 |
| `chrome-cdp eval` scroll + `snap` | 加载并抓取懒加载回复 |
| `curl -sI -w '%{redirect_url}'` | 解析 t.co 短链 → 真实 URL |

```bash
CDP=~/.agents/skills/chrome-cdp/scripts/cdp.mjs
```

---

## 完整工作流

### Step 1：确认 Tab

```bash
node $CDP list | grep x.com
# 记录目标 tab 的 targetId，例如 814A78A0
```

### Step 2：抓取正文和初始评论

```bash
node $CDP snap <targetId>
# 输出 accessibility tree，包含：
# - [article] 主帖全文（[StaticText] 节点已去除 HTML 实体）
# - [heading] 章节标题（X Article 专有）
# - [group] 互动数据：X 回复、X 次转帖、X 喜欢、X 书签、X 次观看
# - [link] 发布时间戳
# - [article] 回复列表（初始可见部分）
```

### Step 3：提取图片 URL

```bash
node $CDP eval <targetId> \
  'JSON.stringify([...document.querySelectorAll("article img")].map(i=>({src:i.src,alt:i.alt})))'
# 返回 JSON 数组，按 DOM 顺序排列
# 第 0 个通常是作者头像，从第 1 个开始是正文图片
# 将 URL 中 name=medium 替换为 name=large 获得更高分辨率
```

> **图片顺序映射**：`snap` 中 `[image] 图像` 节点与 `querySelectorAll` 结果按 DOM 索引一一对应，直接顺序嵌入各章节。

### Step 3.5：解析外链真实 URL

X 页面中所有外链 href 均为 `t.co` 短链，显示文本也可能被截断（末尾 `…`）。需解析还原。

```bash
# 提取推文中所有 t.co 外链
node $CDP eval <targetId> \
  'JSON.stringify([...document.querySelectorAll("article a[href*=\"t.co\"]")].map(a=>({displayed:a.textContent, href:a.href})))'
# 返回如：[{"displayed":"github.com/unslothai/unsl…","href":"https://t.co/2kXqhhvLsb"}]

# 用 curl 跟随 301 重定向获取真实 URL
curl -sI -o /dev/null -w '%{redirect_url}' 'https://t.co/xxxxx'
# 返回如：https://github.com/unslothai/unsloth

# 批量解析（多个链接用换行分隔）
for url in <t.co_url_1> <t.co_url_2>; do
  echo "$url -> $(curl -sI -o /dev/null -w '%{redirect_url}' "$url")"
done
```

> **注意**：保存到 Clipping 时必须用解析后的真实 URL，不要保留 t.co 短链或截断的显示文本。

### Step 3.6：提取视频封面和引用推文 URL

```bash
# 提取视频 poster（封面图）
node $CDP eval <targetId> \
  'JSON.stringify([...document.querySelectorAll("video")].map(v=>({poster:v.poster})))'
# poster URL 格式：https://pbs.twimg.com/amplify_video_thumb/<mediaId>/img/<hash>.jpg

# 提取引用推文 URL（引用推文无直接 href，需点击后读取 URL）
# 方法一：点击引用推文 div 触发导航，然后读取 window.location.href
node $CDP eval <targetId> \
  '(()=>{const el=document.querySelector("[data-testid=\"UserAvatar-Container-<quotedUser>\"]")?.closest("div[role=\"link\"]"); if(el){el.click(); return "clicked"} return "not_found"})()'
# 等待 2 秒后获取跳转后的 URL
node $CDP eval <targetId> 'window.location.href'
# 然后 nav 回原推文页面

# 方法二：通过 time 元素的 datetime 和作者 handle 搜索定位
```

> **视频处理**：X 视频使用 MSE blob URL，无法直接获取 mp4 链接。保存时用 `[![视频封面](poster_url)](quoted_tweet_url)` 格式，点击封面图即可跳转到原推文观看视频。

### Step 4：加载并抓取全部回复

```bash
# 滚动到底部触发懒加载
node $CDP eval <targetId> 'window.scrollTo(0, document.body.scrollHeight); "ok"'
# 等待约 2 秒后再次 snap
node $CDP snap <targetId>
# 新增的 [article] 节点即为加载出的回复
```

---

## Clipping 文件格式

保存路径：`~/2026/Clippings/<slug>.md`

### 普通推文模板

```markdown
---
tags: [clipping, <topic-tags>]
source: https://x.com/<user>/status/<id>
author: "@<handle>"
created: YYYY-MM-DD
status: read
---

# <推文标题或首句>

> [!info] 来源
> 推文：[@<handle>](<url>) · YYYY-MM-DD HH:MM

## 推文正文

<正文内容>

## 互动数据

| 指标 | 数量 |
|------|------|
| 回复 | N |
| 转帖 | N |
| 喜欢 | N |
| 书签 | N |
| 观看 | N |

## 引用推文（如有）

> **作者名** ([@handle](https://x.com/<handle>/status/<id>)) · YYYY-MM-DD
>
> 引用推文正文
>
> [![视频封面](https://pbs.twimg.com/amplify_video_thumb/<mediaId>/img/<hash>.jpg)](https://x.com/<handle>/status/<id>)

## 精选评论

**[@handle](url)**：
> 评论内容

## 关联

- [[相关笔记]]
- #tag1 #tag2
```

### X Article（长文）模板

在普通模板基础上：
- 每个 `[heading]` 节点 → `##` 或 `###` 章节标题
- 每个 `[image] 图像` → `![caption](https://pbs.twimg.com/media/<id>?format=jpg&name=large)`
- 视频：`[![视频封面](poster_url)](tweet_url)` 可点击封面跳转观看
- 外部视频链接直接保留为 `https://youtu.be/...`
- 作者在主帖下的回复（`@自己`）也属于内容的一部分，一并保存

---

## 两类内容对比

| 特征 | 普通推文 | X Article（长文）|
|------|----------|-----------------|
| accessibility tree 标志 | `[heading] 帖子` | `[heading] 文章` + 多个 `[heading]` 章节 |
| 图片数量 | 0-4 张 | 可达 10+ 张，按章节分布 |
| 正文长度 | 140-280 字符 | 无限制，通常数千字 |
| 回复位置 | snap 直接可见 | 需滚动加载 |

---

## 已知限制

- `snap` 的 `[image]` 节点 alt 通常为 `图像`（无语义），需靠周边 `[StaticText]` caption 推断含义
- 视频 mp4 无法直接获取（X 使用 MSE blob URL），改用 `[![视频封面](poster)](tweet_url)` 可点击封面图跳转观看
- 引用推文无直接 href 属性，需点击 `div[role="link"]` 触发导航后读取 `window.location.href`，再 `nav` 回原页面
- 超过屏幕可见区域的回复需要滚动后再次 snap
- 所有外链 href 均为 `t.co` 短链，显示文本可能被截断（`…`），必须 `curl -sI` 解析后再保存
- pbs.twimg.com 图片链接为临时 CDN，长期存档建议下载到本地

---

## 实战案例

| 文件 | 类型 | 主题 |
|------|------|------|
| `Clippings/rtk-token-optimization-axiaisacat.md` | 普通推文 | rtk 终端输出压缩工具 |
| `Clippings/notebooklm-quick-start-philip-van.md` | X Article | NotebookLM 快速上手教程（14张图 + 8条评论）|
| `Clippings/marketing-skills-v1.4.0-berryxia.md` | 普通推文+引用+视频 | Marketing Skills v1.4.0（含视频封面可点击跳转）|
| `Clippings/unsloth-studio-launch-unslothai.md` | Thread+视频+图片 | Unsloth Studio 发布（thread + 视频封面 + 图片）|

---

## 关联

- [[Learning/skills/chrome-cdp-skill]] — 底层工具
- [[Learning/architecture/browser-tools-architecture]] — 浏览器工具选型
