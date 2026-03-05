# 配置变更：默认模型改为 MiniMax M2.5

**时间**: 2026-03-03 17:38
**类型**: 配置变更
**状态**: ✅ 成功

---

## 任务描述

将 Droid 的默认模型从 GLM-5 改为 MiniMax M2.5，以降低成本并增加推理能力。

## 变更内容

**配置文件**: `~/.factory/settings.json`

**变更前**:
```json
{
  "sessionDefaultSettings": {
    "model": "glm-5",
    "autonomyMode": "normal",
    "reasoningEffort": "none",
    "specModeReasoningEffort": "high"
  }
}
```

**变更后**:
```json
{
  "sessionDefaultSettings": {
    "model": "minimax-m2.5",
    "autonomyMode": "normal",
    "reasoningEffort": "high",
    "specModeReasoningEffort": "high"
  }
}
```

## 对比分析

| 属性 | GLM-5 | MiniMax M2.5 | 改进 |
|------|-------|--------------|------|
| **费用倍率** | 0.4x | **0.12x** | ✅ 降低 3.3 倍 |
| **推理能力** | ❌ None | ✅ High | ✅ 增加推理 |
| **默认 Reasoning** | none | high | ✅ 更强 |
| **图片输入** | ❌ 不支持 | ❌ 不支持 | — |

## 理由

1. **成本更低**: MiniMax M2.5 费用仅为 GLM-5 的 1/3.3
2. **支持推理**: GLM-5 无推理能力，MiniMax M2.5 支持 High 推理
3. **Droid Core 最优**: MiniMax M2.5 是 Droid Core 系列中唯一支持推理的模型

## 相关决策

随后制定了 7 种模型策略和升级决策树：
- 90% 任务用 MiniMax M2.5（默认）
- 仅在必要时升级到 Opus 4.6 或 GPT-5.3-Codex

## 备注

- 这是重要的成本优化决策
- 后续制定了完整的模型升级决策树
- 记录在 `~/2026/Tools/Droid-Usage.md`
