以下是 Factory Droid 截至 2026 年 2 月的完整模型列表及费用倍率信息：

## 模型栈排名与费用倍率

| 排名  | 模型                        | 费用倍率      | 最高推理等级             |
| --- | ------------------------- | --------- | ------------------ |
| 1   | Claude Opus 4.6           | 2x        | **Max**            |
| 2   | Claude Opus 4.6 Fast      | 12×       | **Max**            |
| 3   | Claude Opus 4.5           | —         | High               |
| 4   | GPT-5.1-Codex-Max         | —         | **Extra High**     |
| 5   | Claude Sonnet 4.5         | —         | High               |
| 6   | GPT-5.3-Codex             | —         | **Extra High**     |
| 7   | GPT-5.2-Codex             | —         | **Extra High**     |
| 8   | GPT-5.1-Codex             | —         | High               |
| 9   | GPT-5.1                   | —         | High               |
| 10  | GPT-5.2                   | —         | **Extra High**     |
| 11  | Claude Haiku 4.5          | —         | High               |
| 12  | Gemini 3.1 Pro            | —         | High               |
| 13  | Gemini 3 Pro              | —         | High               |
| 14  | Gemini 3 Flash            | **0.2×**  | High               |
| 15  | Droid Core (MiniMax M2.5) | **0.12×** | High（Low/Med/High） |
| 16  | Droid Core (GLM-5)        | **0.4×**  | 无推理（None only）     |
| 17  | Droid Core (GLM-4.7)      | **0.25×** | 无推理（None only）     |
| 18  | Droid Core (Kimi K2.5)    | **0.25×** | 无推理（None only）     |

> **注意**：倍率（multiplier）是相对于基准价格的费用比例，仅 Droid Core 系列和部分模型有明确标注。未标注的模型按各自提供商定价收费。

---

## 推理等级详解

每个模型支持不同的推理努力等级，等级越高消耗越多 token ：

- **Opus 4.6 / Opus 4.6 Fast**：Off → Low → Medium → High → **Max**（默认 High）
    
- **Opus 4.5 / Sonnet 4.5 / Haiku 4.5**：Off / Low / Medium / High（默认 Off）
    
- **GPT-5.1-Codex-Max / GPT-5.2 / GPT-5.2-Codex / GPT-5.3-Codex**：支持 **Extra High**（默认 Medium）
    
- **Gemini 3 Flash**：Minimal / Low / Medium / High（默认 High）
    
- **MiniMax M2.5**：Low / Medium / High（是 Droid Core 中**唯一支持推理**的模型，默认 High）
    
- **GLM-5 / GLM-4.7 / Kimi K2.5**：无推理支持
    

---

## 按使用场景推荐

- **复杂规划 / 架构设计** → Claude Opus 4.6（推理 Max）
    
- **日常编码循环** → Claude Sonnet 4.5 或 GPT-5.1-Codex（性价比最优）
    
- **CI/CD 自动化** → Claude Haiku 4.5 或 Droid Core MiniMax M2.5（成本最低）
    
- **高隐私/离线环境** → Droid Core 系列（通过 BYOK + Ollama 本地部署）
    

---

## 特别说明

- **Droid Core (MiniMax M2.5)** 是**最便宜的模型**（0.12× 倍率），且是 Droid Core 系列中唯一支持推理（Low/Medium/High）的模型
    
- **Gemini 3 Flash** 以 0.2× 倍率提供高性价比，适合大批量任务
    
- **GLM-5、GLM-4.7、MiniMax M2.5** 均**不支持图片输入**；如需处理图片，应选择 Claude、GPT 或 Kimi K2.5 系列
    
- 可在会话中随时通过 `/model` 指令或 `Shift+Tab → Settings` 切换模型，不会丢失聊天历史