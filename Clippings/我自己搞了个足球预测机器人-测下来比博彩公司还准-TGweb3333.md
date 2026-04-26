---
tags: [clipping, x]
source: https://x.com/TGweb3333/status/2044715398042624133
author: "@TGweb3333"
created: 2026-04-16
status: unread
---

# 我自己搞了个足球预测机器人，测下来比博彩公司还准。

> [!info] 来源
> 推文：[@TGweb3333](https://x.com/TGweb3333/status/2044715398042624133) · 上午2:51 · 2026年4月16日

## 推文正文

我自己搞了个足球预测机器人，测下来比博彩公司还准。

信息来源有三个：自己跑的模型、Bet365的赔率、还有Polymarket。关键是这三个一旦出现分歧，就意味着有搞头。

我拿了英超、西甲、德甲五个赛季的数据，一共7600多场比赛，每场的进球、射门、控球、角球、黄牌、赔率全都录进去了。

ELO评分用的是FIFA那套算法，考虑了对手强弱、净胜球和主场优势。不只看谁赢谁输，还会琢磨赢球背后的门道。

预期进球数（xG）我算了个近似值：射正次数×30% + 射偏次数×3%。如果一个队最近得分太高，那离回调也就不远了。

另外还加了五场比赛的滚动平均分、疲劳程度、历史交锋、周几踢球这些因素。再用Claude的API读一些模型看不到的东西，比如球队的斗志、压力、是不是德比战。

模型本身是XGBoost、随机森林和逻辑回归三个凑一块的集成。回测用的是前瞻式做法，不是随机切数据。

举个例子：某场主队，博彩公司给55%胜率，Polymarket只有48%，我模型算出来52%。三个来源越不一致（看KL散度），信号就越强。如果三方意见统一，我就不碰，没优势。二对一的话，就跟着多数那方下。

仓位用凯利公式算，背后的逻辑让Claude来解释。

[![视频封面](https://pbs.twimg.com/amplify_video_thumb/2044715180261871616/img/v-fBRmI2rsgv3dtf.jpg)](https://x.com/TGweb3333/status/2044715398042624133)

---

### 🧵 Thread 1

2026年的超级赛道，普通人的机会— Polymarket

和3年前的meme币一样，看得懂的人已经冲了

现在抓紧注册，扎进去研究👇

Polymarket官方注册链接：https://polymarket.com/zh/?r=TGweb333

加入我的PolyMarket电报群：https://t.me/TGweb3PM

Polymarket官方跟单机器人PolyCop：

## 互动数据

| 指标 | 数量 |
|------|------|
| 回复 | 27 |
| 转帖 | 30 |
| 喜欢 | 213 |
| 书签 | 252 |
| 观看 | 31996 |

## 精选评论

**[@Oddsflow_Nat](https://x.com/Oddsflow_Nat)** (Oddsflow)：
> 可以做深度交流吗？我这边有历史数据，不同的联赛， 我这边也可以帮你上架你的模型。

**[@heisiyaowoming](https://x.com/heisiyaowoming)** (宝贝)：
> 比菠菜还准？菠菜是狗庄 你比他还准还的了😂

**[@yudianzi2666](https://x.com/yudianzi2666)** (雨点子)：
> 监控面板是？

## 链接

- https://polymarket.com/zh/?r=TGweb333
- https://t.me/TGweb3PM
- https://t.me/PolyCop_BOT?start=ref_3DNXHDJK

## 关联

- [[Learning/skills/x-clipping]]
