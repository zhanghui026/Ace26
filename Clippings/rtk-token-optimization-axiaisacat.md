---
tags: [clipping, ai-coding, token-optimization, tools, rust]
source: https://x.com/axiaisacat/status/2034068299172970756
author: "@axiaisacat"
created: 2026-03-18
status: read
---

# rtk：终端输出压缩工具，省 LLM Token 60%-90%

> [!info] 来源
> 推文：[@axiaisacat](https://x.com/axiaisacat/status/2034068299172970756) · 2026-03-18 08:44
> GitHub：[rtk-ai/rtk](https://github.com/rtk-ai/rtk) · [中文 README](https://github.com/rtk-ai/rtk/blob/master/README_zh.md)
```embed
title: "GitHub - rtk-ai/rtk: CLI proxy that reduces LLM token consumption by 60-90% on common dev commands. Single Rust binary, zero dependencies"
image: "https://avatars.githubusercontent.com/u/52030887?v=4&size=40"
description: "CLI proxy that reduces LLM token consumption by 60-90% on common dev commands. Single Rust binary, zero dependencies - rtk-ai/rtk"
url: "https://github.com/rtk-ai/rtk"
favicon: ""
aspectRatio: "100"
```

## 推文正文

今天给大家分享一个省 token 的技巧。

如果你平时在用 Claude Code、Cursor 或其他 AI Coding 工具，应该都有一个共同感受：
真正烧 token 的，很多时候不是你写的 prompt，
而是 git diff、测试日志、终端输出这些上下文垃圾。

最近看到一个开源项目 **rtk**，我觉得很值得关注。
它的思路很简单：

> 在终端输出进入 LLM 之前，先做过滤、压缩、去重。

但效果不简单，README 给出的数据是：
- LLM token 消耗可降低 **60%-90%**
- 一个 30 分钟 Claude Code 会话样例里，整体节省大约 **80%**

这个项目最有价值的地方，不只是"省钱"。

更关键的是，它在帮模型**减少无效信息干扰**。
因为很多时候 AI Coding 效果不稳定，不一定是模型不够强，而是你喂进去的上下文太乱了。

rtk 优化的也都是高频场景：

```
git status
git diff
rg
cat
cargo test
npm test
```

README 里甚至提到，测试输出压缩可以做到 **-90%**。

而且它本身非常轻：
- 单个 Rust 二进制、零依赖、额外开销 `<10ms`
- 支持通过 `rtk init --global` 给 Claude Code 装 hook，直接接入日常工作流

我的理解是：

省 token，只是表面收益。
真正的收益，是**让上下文更干净，让模型把注意力放在真正重要的信息上**。

## 互动数据

| 指标 | 数量 |
|------|------|
| 回复 | 4 |
| 转帖 | 7 |
| 喜欢 | 52 |
| 书签 | 102 |
| 观看 | 10,683 |

## 精选回复

**[@simon_aking](https://x.com/simon_aking)**（SimonAKing）：
> 真正吃 token 的确实是 context 而不是 prompt。我之前在 mana 里做过测量，一次完整的 agent loop 里 prompt 占不到 15%，剩下全是 diff、日志、工具输出。压缩这部分比优化 prompt 有效得多。

**[@axiaisacat](https://x.com/axiaisacat)** 回复：
> of course

**[@byCanen](https://x.com/byCanen)**（Canen）：
> 感谢分享 学习一下

## 关联

- [[Learning/skills/claude-code-keybindings]] — Claude Code 工作流优化
- #token-optimization #ai-coding #rust #tools
