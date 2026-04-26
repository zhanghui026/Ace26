---
tags: [clipping, x]
source: https://x.com/karminski3/status/2044952808886272314
author: "@karminski3"
created: 2026-04-17
status: unread
---

# Qwen3.6-35B-A3B 2bit 量化都这么猛吗?

> [!info] 来源
> 推文：[@karminski3](https://x.com/karminski3/status/2044952808886272314) · 下午6:35 · 2026年4月16日

## 推文正文

Qwen3.6-35B-A3B 2bit 量化都这么猛吗?

Unsloth 团队(当然他们只有哥俩)刚光速放出了量化版本的 Qwen3.6-35B-A3B, 然后他们做这个测试把我惊呆了... 2bit 能完成 30 多次工具调用???

我是真不信的.. 因为我之前测 Qwen3.5-35B-A3B 8bit (mlx 格式哈) 大概只能 4-5 次工具调用就不行了, 大概只能做做整理邮件这种简单工作, 但凡让它整理完邮件做个统计记录到 Notion / Obsidian 上就炸了.

要知道 unsloth 的 2bit 动态量化这个模型只有12.3GB, 激活只有1G! 32G 的 Mac 可以轻松跑起来了.

我赶紧测一下试试, 稍后给大家带来实测效果.

https://x.com/UnslothAI/status/2044858346948464743…

![图像](https://pbs.twimg.com/media/HGEhtQrbUAAWH1n?format=png&name=large)

## 引用推文

> **prayag sonar** ([@prayag_sonar](https://x.com/prayag_sonar/status/2045004779420807294)) · 2026-04-17
>
> 🚨 I just ran a Qwen3.6 35B model on a 6GB GPU was able to create this website in secs even with 2-bit quant. 
> 
>  > 10-12 tokens/sec. Local. Free. No cloud.
> 
> > Here’s how this is even possible 👇
> 
> > Qwen3.6 35B uses a Mixture-of-Experts (MoE) architecture.
> 
> > 35B total parameters

---

### 🧵 Thread 1

应该不太行, 因为系统会吃一部分内存, 可以开大 swap 试试

## 互动数据

| 指标 | 数量 |
|------|------|
| 回复 | 22 |
| 转帖 | 23 |
| 喜欢 | 272 |
| 书签 | 214 |
| 观看 | 23669 |

## 精选评论

**[@JackNowDoIt](https://x.com/JackNowDoIt)** (Jack)：
> 马克一下，难道我16g的mini也能跑了吗

**[@prayag_sonar](https://x.com/prayag_sonar)** (prayag sonar)：
> i was too able to run
> 🚨 I just ran a Qwen3.6 35B model on a 6GB GPU was able to create this website in secs even with 2-bit quant. 
> 
>  > 10-12 tokens/sec. Local. Free. No cloud.
> 
> > Here’s how this is even possible 👇
> 
> > Qwen3.6 35B uses a Mixture-of-Experts (MoE) architecture.
> 
> > 35B total parameters

**[@Baeveii](https://x.com/Baeveii)** (路明非)：
> 之前是因为mlx量化的bug，gguf没有这个问题

## 关联

- [[Learning/skills/x-clipping]]
