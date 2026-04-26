# X-Browser — X.com 浏览器自动化

基于 [camofox-browser](https://github.com/jo-inc/camofox-browser) 的 X.com 全功能操作套件。

## 文件结构

```
x-browser/
├── x.js              # 统一入口
├── clip.js           # 推文剪辑（完整提取）
├── search.js         # 搜索
├── timeline.js       # 时间线
├── profile.js        # 个人资料
├── tweet.js          # 发帖/互动
├── start.sh          # 启动脚本
├── SKILL.md          # Skill 定义
└── lib/
    └── helpers.js    # 共享工具
```

## 快速开始

### 1. 启动 Camofox

```bash
~/2026/Skills/scripts/x-browser/start.sh
```

### 2. 剪辑推文

```bash
# 单条
node x.js clip <url> --save

# 批量
node x.js clip url1 url2 url3 --save

# 直接使用
node clip.js <url> --save
```

## 脚本说明

| 脚本 | 功能 |
|------|------|
| `clip.js` | 完整推文剪辑（文字、图片、视频、Thread、评论） |
| `search.js` | 搜索推文/用户/趋势 |
| `timeline.js` | 浏览时间线/通知/线程 |
| `profile.js` | 查看资料/关注/取关 |
| `tweet.js` | 发帖/点赞/转发/回复 |

## clip.js 输出

- ✅ 完整推文正文
- ✅ 图片链接（高清）
- ✅ 视频封面
- ✅ Thread 续文（含链接）
- ✅ 精选评论
- ✅ 互动数据
- ✅ 原文链接

保存位置：
- 单条：`~/2026/Clippings/<slug>-<handle>.md`
- 日汇总：`~/2026/Inbox/Unread/X/Bookmarks/YYYY-MM-DD.md`

## 依赖

- Node.js 22+
- camofox-browser
- Cookie 文件：`~/.camofox/cookies/cookie.txt`
