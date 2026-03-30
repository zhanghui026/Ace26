---
title: 产品经理技能学习指南
date: 2026-03-26
tags:
  - learning
  - product-management
  - career
source: https://github.com/phuryn/pm-skills
author: Paweł Huryn (Product Compass Newsletter)
status: in-progress
---

# 产品经理技能学习指南

> [!abstract] 概览
> 基于 [phuryn/pm-skills](https://github.com/phuryn/pm-skills) 仓库的系统学习路线。
> 覆盖 **8 大模块、65 个技能、36 个工作流**，对应产品经理的完整能力模型。

---

## 一、PM 能力全景图

```mermaid
graph TD
    PM[产品经理核心能力] --> D[发现 Discovery]
    PM --> S[策略 Strategy]
    PM --> E[执行 Execution]
    PM --> MR[市场研究 Research]
    PM --> GTM[上市 Go-to-Market]
    PM --> G[增长 Growth]
    PM --> DA[数据分析 Analytics]
    PM --> TK[工具箱 Toolkit]

    D --> D1[客户访谈]
    D --> D2[假设验证]
    D --> D3[机会发现]
    D --> D4[功能优先级]

    S --> S1[产品愿景]
    S --> S2[商业模式]
    S --> S3[定价策略]
    S --> S4[竞争分析]

    E --> E1[PRD撰写]
    E --> E2[OKR制定]
    E --> E3[路线图]
    E --> E4[Sprint管理]

    MR --> MR1[用户画像]
    MR --> MR2[市场规模]
    MR --> MR3[用户旅程]

    GTM --> GTM1[上市策略]
    GTM --> GTM2[增长飞轮]
    GTM --> GTM3[竞争战报]

    G --> G1[营销创意]
    G --> G2[产品定位]
    G --> G3[北极星指标]

    DA --> DA1[SQL查询]
    DA --> DA2[群组分析]
    DA --> DA3[A/B测试]
```

---

## 二、学习路线（由浅入深）

### Phase 1: 基础认知 — "PM 到底做什么？"

> [!tip] 学习目标
> 理解 PM 的核心职责：**发现正确的问题，定义正确的解决方案，交付正确的价值**。

| 序号 | 技能 | 来源 | 核心方法论 | 学了什么 |
|:---:|------|------|-----------|---------|
| 1 | 产品愿景 | `pm-product-strategy/skills/product-vision` | 愿景=方向感 | 好产品始于清晰愿景 |
| 2 | 价值主张 | `pm-product-strategy/skills/value-proposition` | JTBD 6 要素 | 用户雇佣产品完成什么任务 |
| 3 | 用户画像 | `pm-market-research/skills/user-personas` | 研究驱动画像 | 不是拍脑袋，而是数据支撑 |
| 4 | 客户访谈 | `pm-product-discovery/skills/interview-script` | Mom Test | 问用户的生活，不要推销你的想法 |

> [!quote] 关键认知
> PM 不是"功能经理"。PM 的核心是 ==发现值得解决的问题==，而不是管理需求列表。

**核心方法论：Jobs to Be Done (JTBD)**

```
当 [情境] 时，我想要 [动机]，这样我就能 [期望结果]。
```

例："当我早上通勤时，我想要快速了解行业动态，这样我就能在晨会上言之有物。"

---

### Phase 2: 策略思维 — "做什么 & 不做什么"

> [!tip] 学习目标
> 学会用框架分析市场、制定策略、评估商业模式。**PM 最重要的能力是说"不"。**

| 序号 | 技能 | 来源 | 核心框架 |
|:---:|------|------|---------|
| 5 | 产品策略画布 | `pm-product-strategy/skills/product-strategy` | 9 段式策略（愿景→防御壁垒）|
| 6 | 精益画布 | `pm-product-strategy/skills/lean-canvas` | Ash Maurya 精益创业 |
| 7 | 商业模式画布 | `pm-product-strategy/skills/business-model` | Strategyzer 9 构件 |
| 8 | 竞争分析 | `pm-market-research/skills/competitor-analysis` | 优劣势 + 差异化 |
| 9 | 市场规模估算 | `pm-market-research/skills/market-sizing` | TAM / SAM / SOM |
| 10 | SWOT 分析 | `pm-product-strategy/skills/swot-analysis` | 内外部环境评估 |
| 11 | Porter 五力 | `pm-product-strategy/skills/porters-five-forces` | 行业竞争格局 |
| 12 | PESTLE 分析 | `pm-product-strategy/skills/pestle-analysis` | 宏观环境扫描 |

**策略工具选择指南：**

```
新产品/创业？ → 精益画布 + 创业画布
成熟产品？   → 商业模式画布 + 产品策略画布
进入新市场？ → SWOT + PESTLE + Porter 五力 + Ansoff 矩阵
```

> [!important] 策略的本质
> 策略 = ==有意识的取舍==。好的策略不是面面俱到，而是明确"我们选择不做什么"。

---

### Phase 3: 发现与验证 — "怎么确认方向对？"

> [!tip] 学习目标
> 掌握持续发现的方法：提出假设 → 设计实验 → 快速验证 → 迭代。

| 序号 | 技能 | 来源 | 核心方法论 |
|:---:|------|------|-----------|
| 13 | 头脑风暴（新产品）| `pm-product-discovery/skills/brainstorm-ideas-new` | PM+设计师+工程师三人组 |
| 14 | 识别假设 | `pm-product-discovery/skills/identify-assumptions-new` | 8 大风险类别 |
| 15 | 假设优先级 | `pm-product-discovery/skills/prioritize-assumptions` | 影响 × 风险矩阵 |
| 16 | 设计实验 | `pm-product-discovery/skills/brainstorm-experiments-new` | Alberto Savoia 预型 |
| 17 | 机会解决方案树 | `pm-product-discovery/skills/opportunity-solution-tree` | Teresa Torres OST |
| 18 | 访谈总结 | `pm-product-discovery/skills/summarize-interview` | JTBD 提炼 |
| 19 | 指标仪表盘 | `pm-product-discovery/skills/metrics-dashboard` | 北极星 + 输入指标 |

**Teresa Torres 的机会解决方案树 (OST)：**

```
期望成果 (Outcome)
├── 机会 1 (Opportunity / 用户痛点)
│   ├── 方案 A (Solution)
│   │   ├── 实验 1
│   │   └── 实验 2
│   └── 方案 B
│       └── 实验 3
└── 机会 2
    └── 方案 C
        └── 实验 4
```

**8 大假设风险类别：**

| 风险类型 | 核心问题 |
|---------|---------|
| 价值风险 | 用户会用吗？解决了真问题吗？ |
| 可用性风险 | 用户能搞明白怎么用吗？ |
| 可行性风险 | 我们能做出来吗？ |
| 商业可行性 | 这门生意赚钱吗？ |
| 伦理风险 | 这样做对吗？ |
| 上市风险 | 用户能发现我们吗？ |
| 策略风险 | 符合公司长期方向吗？ |
| 团队风险 | 我们有能力做吗？ |

> [!warning] 最大的陷阱
> 没有验证的"好主意"是最危险的。==越是"显而易见"的需求，越需要验证==。

---

### Phase 4: 执行与交付 — "怎么把想法变成现实？"

> [!tip] 学习目标
> 掌握从 PRD → 用户故事 → Sprint → 发布的全流程。

| 序号 | 技能 | 来源 | 核心模板 |
|:---:|------|------|---------|
| 20 | 撰写 PRD | `pm-execution/skills/create-prd` | 8 段式 PRD |
| 21 | 制定 OKR | `pm-execution/skills/brainstorm-okrs` | 团队级 OKR |
| 22 | 成果导向路线图 | `pm-execution/skills/outcome-roadmap` | 从功能列表→成果导向 |
| 23 | 用户故事 | `pm-execution/skills/user-stories` | 3C + INVEST |
| 24 | 工作故事 | `pm-execution/skills/job-stories` | When/I want/So I can |
| 25 | 功能优先级排序 | `pm-product-discovery/skills/prioritize-features` | RICE / ICE / Opportunity Score |
| 26 | Sprint 计划 | `pm-execution/skills/sprint-plan` | 容量 + 风险评估 |
| 27 | 回顾会 | `pm-execution/skills/retro` | 结构化回顾 |
| 28 | 事前验尸 | `pm-execution/skills/pre-mortem` | 老虎/纸老虎/大象 |
| 29 | 干系人地图 | `pm-execution/skills/stakeholder-map` | 权力 × 利益矩阵 |
| 30 | 发布说明 | `pm-execution/skills/release-notes` | 面向用户的发布文案 |

**9 大优先级排序框架速查：**

| 框架 | 公式/方法 | 适用场景 |
|------|----------|---------|
| **RICE** | Reach × Impact × Confidence / Effort | 通用，数据驱动 |
| **ICE** | Impact × Confidence × Ease | 快速评估 |
| **Opportunity Score** | Importance + (Importance - Satisfaction) | 用户研究驱动 |
| **MoSCoW** | Must/Should/Could/Won't | 需求分类 |
| **Kano** | Basic/Performance/Delighter | 用户满意度 |
| **Value vs Effort** | 2×2 矩阵 | 可视化优先级 |
| **Story Mapping** | 用户旅程横轴 × 优先级纵轴 | 全局视图 |
| **Weighted Scoring** | 自定义权重评分 | 多因素评估 |
| **Buy a Feature** | 虚拟货币投票 | 干系人对齐 |

**PRD 8 段式模板：**

```
1. 问题陈述 — 我们要解决什么问题？
2. 目标与成功指标 — 怎么衡量成功？
3. 用户故事与场景 — 谁在什么时候需要？
4. 解决方案概述 — 我们怎么解决？
5. 功能需求 — 具体做什么？
6. 非功能需求 — 性能、安全、可扩展性？
7. 里程碑与时间线 — 什么时候交付？
8. 风险与依赖 — 可能出什么问题？
```

---

### Phase 5: 上市与增长 — "怎么让用户发现并持续使用？"

> [!tip] 学习目标
> 掌握从 0 到 1 的 GTM 策略，以及从 1 到 N 的增长飞轮。

| 序号 | 技能 | 来源 | 核心概念 |
|:---:|------|------|---------|
| 31 | GTM 策略 | `pm-go-to-market/skills/gtm-strategy` | 渠道 + 消息 + 指标 |
| 32 | 滩头市场 | `pm-go-to-market/skills/beachhead-segment` | 先打下一个细分市场 |
| 33 | 理想客户画像 | `pm-go-to-market/skills/ideal-customer-profile` | ICP 定义 |
| 34 | 增长飞轮 | `pm-go-to-market/skills/growth-loops` | 可持续增长循环 |
| 35 | GTM 模式 | `pm-go-to-market/skills/gtm-motions` | PLG / SLG / MLG |
| 36 | 竞争战报 | `pm-go-to-market/skills/competitive-battlecard` | 销售对话中的武器 |
| 37 | 北极星指标 | `pm-marketing-growth/skills/north-star-metric` | 一个数字驱动全局 |
| 38 | 产品定位 | `pm-marketing-growth/skills/positioning-ideas` | 差异化定位 |
| 39 | 定价策略 | `pm-product-strategy/skills/pricing-strategy` | 定价模型 + 支付意愿 |

**GTM 模式对比：**

| 模式 | 特点 | 典型产品 |
|------|------|---------|
| **PLG** (产品驱动) | 用户自助上手、免费试用转化 | Slack, Figma, Notion |
| **SLG** (销售驱动) | 销售团队推动、企业级决策 | Salesforce, Oracle |
| **MLG** (营销驱动) | 内容/活动获客、培育转化 | HubSpot |
| **CLG** (社区驱动) | 社区口碑、开发者生态 | GitHub, dbt |

**增长飞轮示例：**

```
用户创建内容 → 内容被搜索引擎索引 → 新用户通过搜索发现
    ↑                                           |
    └───────── 新用户注册并创建更多内容 ←────────┘
```

---

### Phase 6: 数据驱动 — "怎么用数据做决策？"

> [!tip] 学习目标
> 用数据验证假设、衡量成果、指导迭代。

| 序号 | 技能 | 来源 | 核心方法 |
|:---:|------|------|---------|
| 40 | SQL 查询 | `pm-data-analytics/skills/sql-queries` | 自然语言→SQL |
| 41 | 群组分析 | `pm-data-analytics/skills/cohort-analysis` | 留存曲线、功能采用 |
| 42 | A/B 测试分析 | `pm-data-analytics/skills/ab-test-analysis` | 统计显著性、决策建议 |
| 43 | 用户旅程地图 | `pm-market-research/skills/customer-journey-map` | 触点、情绪、痛点 |
| 44 | 情感分析 | `pm-market-research/skills/sentiment-analysis` | 用户反馈大规模分析 |
| 45 | 市场细分 | `pm-market-research/skills/market-segments` | 行为/JTBD 细分 |

**好指标的 4 个标准（Lean Analytics）：**

| 标准 | 含义 |
|------|------|
| **可理解** | 团队任何人看了都懂 |
| **可比较** | 能跨时间/跨群组对比 |
| **是比率** | 不是绝对数，而是转化率/留存率 |
| **能改变行为** | 看了数据后知道该做什么 |

---

## 三、PM 进阶：从合格到卓越

### 合格 PM vs 卓越 PM

| 维度 | 合格 PM | 卓越 PM |
|------|--------|--------|
| **问题定义** | 接受需求 | ==挑战需求，追问"为什么"== |
| **优先级** | 用直觉排序 | 用框架 + 数据排序 |
| **沟通** | 传递信息 | 对齐共识，影响决策 |
| **交付** | 按时上线 | 交付成果（outcome），不只是产出（output）|
| **失败** | 避免失败 | ==快速失败，快速学习== |
| **策略** | 执行老板的策略 | 参与制定策略 |
| **数据** | 事后看数据 | 事前定义成功指标 |

### PM 的 T 型能力结构

```
┌─────────────────────────────────────────────┐
│  广度：策略 | 设计 | 技术 | 数据 | 营销 | 商业  │  ← 什么都懂一点
├─────────────────────────────────────────────┤
│              │                               │
│              │  深度                          │  ← 至少一个领域很深
│              │  (你的专长)                    │
│              │                               │
│              ▼                               │
└─────────────────────────────────────────────┘
```

---

## 四、推荐学习顺序

> [!success] 30 天学习计划

**Week 1 — 理解用户**
- [ ] 学习 JTBD 框架（`value-proposition` skill）
- [ ] 掌握 Mom Test 访谈法（`interview-script` skill）
- [ ] 练习创建用户画像（`user-personas` skill）
- [ ] 了解用户旅程地图（`customer-journey-map` skill）

**Week 2 — 策略与商业**
- [ ] 用精益画布分析一个产品（`lean-canvas` skill）
- [ ] 做一次 SWOT 分析（`swot-analysis` skill）
- [ ] 学习市场规模估算（`market-sizing` skill）
- [ ] 研究竞品（`competitor-analysis` skill）

**Week 3 — 发现与执行**
- [ ] 学习机会解决方案树（`opportunity-solution-tree` skill）
- [ ] 写一份 PRD（`create-prd` skill）
- [ ] 练习 RICE 优先级排序（`prioritize-features` skill）
- [ ] 制定 OKR（`brainstorm-okrs` skill）

**Week 4 — 增长与数据**
- [ ] 定义北极星指标（`north-star-metric` skill）
- [ ] 设计增长飞轮（`growth-loops` skill）
- [ ] 学习 A/B 测试分析（`ab-test-analysis` skill）
- [ ] 了解群组分析（`cohort-analysis` skill）

---

## 五、经典书单（按重要性排序）

1. **Inspired** — Marty Cagan（产品管理圣经）
2. **Continuous Discovery Habits** — Teresa Torres（持续发现方法论）
3. **The Mom Test** — Rob Fitzpatrick（用户访谈）
4. **Lean Analytics** — Alistair Croll（数据驱动）
5. **Escaping the Build Trap** — Melissa Perri（成果导向）
6. **The Right It** — Alberto Savoia（快速验证）
7. **Strategize** — Roman Pichler（产品策略）
8. **Sprint** — Jake Knapp（Google Ventures 设计冲刺）
9. **Measure What Matters** — John Doerr（OKR）
10. **Obviously Awesome** — April Dunford（产品定位）

---

## 六、本仓库快速参考

### 按场景查找技能

| 我想要... | 用这个命令 | 对应 plugin |
|-----------|-----------|-------------|
| 做产品发现 | `/discover` | pm-product-discovery |
| 头脑风暴 | `/brainstorm` | pm-product-discovery |
| 制定策略 | `/strategy` | pm-product-strategy |
| 分析商业模式 | `/business-model` | pm-product-strategy |
| 写 PRD | `/write-prd` | pm-execution |
| 规划 Sprint | `/sprint` | pm-execution |
| 做竞品分析 | `/competitive-analysis` | pm-market-research |
| 制定上市策略 | `/plan-launch` | pm-go-to-market |
| 定义北极星 | `/north-star` | pm-marketing-growth |
| 写 SQL 查询 | `/write-query` | pm-data-analytics |
| 分析 A/B 测试 | `/analyze-test` | pm-data-analytics |

### 仓库结构

```
pm-skills/
├── pm-product-discovery/   # 13 skills, 5 commands — 发现与验证
├── pm-product-strategy/    # 12 skills, 5 commands — 策略与商业模式
├── pm-execution/           # 15 skills, 10 commands — 执行与交付
├── pm-market-research/     #  7 skills, 3 commands — 市场研究
├── pm-data-analytics/      #  3 skills, 3 commands — 数据分析
├── pm-go-to-market/        #  6 skills, 3 commands — 上市策略
├── pm-marketing-growth/    #  5 skills, 2 commands — 营销增长
└── pm-toolkit/             #  4 skills, 5 commands — 实用工具
```

---

> [!quote] 最后一句
> 好的 PM 不是什么都会做的人，而是 ==知道什么值得做== 的人。
