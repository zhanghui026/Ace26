---
aliases: [Fish Audio S2, Fish TTS]
tags: [learning, tts, ai, speech-synthesis, apple-silicon]
skill: fish-speech
category: development
status: explored
source: official
learned: 2026-03-15
updated: 2026-03-15
---

# Fish Speech 深度分析

> SOTA 开源 TTS 系统，采用 Dual-AR 架构，支持 50+ 语言、情感控制、声音克隆

---

## 项目概览

| 属性 | 值 |
|------|-----|
| 仓库 | [fishaudio/fish-speech](https://github.com/fishaudio/fish-speech) |
| 最新版本 | S2-Pro (2026-03-09) |
| Stars | 27.4k |
| 许可证 | Fish Audio Research License（非标准开源，商用需授权） |
| 模型参数 | Slow AR 4B + Fast AR 400M |
| 训练数据 | 1000万+ 小时音频，~50 种语言 |
| 技术报告 | [arXiv 2603.08823](https://arxiv.org/html/2603.08823) / [arXiv 2411.01156](https://arxiv.org/html/2411.01156v1) |

---

## 核心架构：Dual-AR（双自回归）

### 音频 Tokenizer（446M 参数）

```
原始音频 (44.1kHz)
  → DAC Encoder (512× 下采样)
  → ConvNeXt V2 (额外 4× 下采样)
  → 总计 2048× 下采样，~21 Hz 帧率
  → 10 层 RVQ (Residual Vector Quantization)
      - Codebook 0: 语义层（从 w2v-BERT 2.0 layer-16 蒸馏）
      - Codebook 1-9: 逐层更精细的声学细节
  → EVA-GAN Decoder 重建音频
```

### Slow AR（4B 参数，基于 Qwen3-4B）

- 沿**时间轴**自回归预测 Codebook 0（语义 token）
- 负责语言规划、韵律结构、情感表达
- 标准 decoder-only Transformer，可复用所有 LLM 推理优化
- 词表：原始文本词表 + 4096 语义 token + 控制 token
- 多 Codebook 融合（MCF）：N 个 codebook embedding 求和作为下一时间步输入

### Fast AR（~400M 参数，4 层 Transformer）

- 给定 Slow AR 的语义 token，沿**深度轴**生成 Codebook 1-9
- Slow AR hidden state 线性投影为条件输入
- 每个时间步独立生成 9 个残差 codebook
- 训练时 codebook loss 权重渐进衰减

### 架构图

```
时间轴 →
┌─────────────────────────────────┐
│  Slow AR (4B): Codebook 0       │  ← 语义/韵律
│  c₀₁  c₀₂  c₀₃  c₀₄  ...      │
└─────────────────────────────────┘
         ↓ hidden states (线性投影)
┌─────────────────────────────────┐
│  Fast AR (400M): Codebook 1-9   │  ← 声学细节
│  每个时间步独立生成 9 层 codebook   │
└─────────────────────────────────┘
         ↓
┌─────────────────────────────────┐
│  EVA-GAN Vocoder → 波形输出      │
└─────────────────────────────────┘
```

> [!info] 架构核心洞察
> Dual-AR 与标准 LLM 结构同构，可直接复用 SGLang 的 continuous batching、paged KV cache、CUDA graph replay、RadixAttention prefix caching，无需重写推理引擎。

---

## 训练方法论

### 数据管线（3 阶段）

| 阶段 | 功能 | 工具 |
|------|------|------|
| Stage 1 | 人声分离 + VAD 分段 | 声源分离模型 |
| Stage 2 | 质量过滤（SNR、说话人一致性、录音质量、清晰度） | w2v-BERT + MLP 打分 |
| Stage 3 | Rich-transcription ASR + 情感/韵律标注 | 微调 Qwen3-Omni-30B |

> [!tip] 数据管线复用
> Stage 2/3 的质量模型和 ASR 模型在预训练时做数据过滤，在 RL 阶段直接复用为 reward model，避免了单独训练 reward model 的成本。

### 预训练

- 1000万+ 小时原始音频，~80 种语言
- 两阶段渐进式上下文扩展：8192 → 16384 tokens
- FSDP 分布式训练 + 差异化学习率
- Warmup-Stable-Decay 学习率调度

### GRPO 强化学习对齐（S2 核心升级）

```
对每个 prompt 生成 G 个候选输出
  → 3 维度奖励评分：
     1. 语义准确性（ASR 置信度 + 指令违反惩罚）
     2. 声学质量偏好（语音质量模型打分）
     3. 音色相似度（声纹余弦相似度）
  → 组内相对优势：A_i = R_i - R̄（去除标准差归一化，防止样本难度偏差）
  → 策略梯度更新 + KL 散度约束（Schulman estimator）
  → 异步评分架构防止计算瓶颈
  → LoRA weight-swap（rank 16, α=64）减少 KL 计算 VRAM
```

---

## 核心特性

### 情感与韵律控制

- 支持 15,000+ 自然语言内联标签
- 从全局 prompt（S1）升级为句中**定点控制**（S2）

```
输入: "I can't believe [whisper] you actually did it [/whisper],
       that's [super happy] amazing!"

标签类型：
- 情感: [laugh], [angry], [sad], [excited]
- 语调: [whisper], [shouting], [sarcastic]
- 节奏: [slow], [fast], [pause]
- 音量: [soft], [loud]
```

### 声音克隆

- 10-30 秒参考音频即可克隆
- S2 将参考音频**前置到 system prompt**（S1 是追加到末尾）
- masked loss 防止记忆化

### 多说话人

- `<|speaker:i|>` token 切换说话人
- 多轮对话上下文提升表现力

---

## 性能基准

### 推理性能（H200 GPU）

| 指标 | 数值 |
|------|------|
| RTF (实时因子) | 0.195 |
| 首音频延迟 | ~100ms |
| 吞吐量 | 3000+ acoustic tokens/s |
| Prefix cache 命中率 | 86.4%（峰值 90%+） |

### 质量评测

| 评测 | Fish S2 | 备注 |
|------|---------|------|
| Seed-TTS WER (中文) | **0.54%** | 最优 |
| Seed-TTS WER (英文) | **0.99%** | 最优 |
| Seed-TTS WER (中文 Hard) | 5.99% | — |
| CV3-Eval 平均错误率 | 3.01 | 比次优低 23.9% |
| Audio Turing Test | 0.515 | 超越 SOTA 30% |
| EmergentTTS 总胜率 | **81.88%** | 副语言学 91.61% |
| Fish Instruction TAR | 98.4% (中) / 88.1% (英) | — |
| Fish Instruction 质量 | 4.51/5.0 | — |
| 多语言 WER 最优 | 11/24 语言 | — |
| 多语言相似度最优 | 17/24 语言 | — |
| Long-TTS WER (英) | 4.38% | 低方差 |

---

## Apple Silicon 优化分析

### 官方支持现状

| 能力 | 状态 |
|------|------|
| CPU 推理 | ✅ 支持 |
| MPS GPU 推理 | ✅ 基本支持（需 `PYTORCH_ENABLE_MPS_FALLBACK=1`） |
| 训练/微调 | ❌ 不支持 |
| SGLang 高性能推理 | ❌ 仅限 CUDA |

官方 macOS 文档：https://speech.fish.audio/#macos

### 优化方案对比

| 方案 | 难度 | 速度 | 质量 | 适用场景 |
|------|------|------|------|---------|
| MPS 直接跑 | ⭐ | 慢（RTF ~2） | 完整 | 开发测试 |
| INT4/INT8 量化 | ⭐⭐ | 中等 | 轻微损失 | 离线批量生成 |
| MLX 移植 | ⭐⭐⭐⭐ | 快（RTF <1？） | 完整 | 本地高性能推理 |
| CoreML 转换 | ⭐⭐⭐⭐ | 中等 | 完整 | iOS/macOS App 嵌入 |
| 远程 GPU | ⭐⭐ | 最快 | 完整 | 生产部署 |

### 方案 1：MPS 直接运行

```bash
export PYTORCH_ENABLE_MPS_FALLBACK=1
export PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.0  # 避免 OOM
fish-speech infer --text "你好" --reference ref.wav --device mps
```

- M4 Pro/Max 预估 RTF 1.0-3.0，首音频 1-5 秒
- MPS 部分算子未实现会 fallback CPU

### 方案 2：模型量化

| 量化方案 | 模型大小 | 统一内存需求 | 质量影响 |
|---------|---------|-------------|---------|
| FP16 | ~8GB | 16GB+ | 无 |
| INT8 | ~4GB | 8GB+ | 极小 |
| INT4 (Q4_K_M) | ~2.5GB | 6GB+ | 轻微 |

Slow AR 基于 Qwen3-4B，支持标准 GPTQ/AWQ/bitsandbytes 量化。

### 方案 3：MLX 移植（最优但需开发）

```
Slow AR = Qwen3-4B → MLX 已有 LLM 支持 ✅
Fast AR = 4 层 Transformer → 结构简单 ✅
Audio Tokenizer = Conv + RVQ → 需自定义 ⚠️
EVA-GAN Vocoder → 需自定义 ⚠️
```

参考项目：[mlx-audio v0.4.1](https://github.com/Blaizzy/mlx-audio)（2026-03-14 发布）**已原生支持 Fish Audio S2-Pro**。

MLX 模型：[mlx-community/fish-audio-s2-pro-bf16](https://huggingface.co/mlx-community/fish-audio-s2-pro-bf16)（BF16, ~11GB）

```bash
# 安装
pip install -U mlx-audio

# CLI 推理
python -m mlx_audio.tts.generate \
  --model mlx-community/fish-audio-s2-pro-bf16 \
  --text "Hello from Apple Silicon!"

# Python API
from mlx_audio.tts.utils import load_model
from mlx_audio.tts.generate import generate_audio

model = load_model("mlx-community/fish-audio-s2-pro-bf16")
generate_audio(model=model, text="你好世界", ref_audio="ref.wav", file_prefix="output")
```

### 方案 4：CoreML

- 可利用 Apple Neural Engine (ANE)，M4 最高 38 TOPS
- 自回归生成对 ANE 不友好（ANE 擅长批量运算，不擅长逐 token 生成）

### 方案 5：远程 GPU + Mac 客户端

- Mac 做前端，GPU 服务器跑推理
- 选项：自建 (RTX 4090/H100)、Cloud (RunPod/Vast.ai)、官方 fish.audio API

> [!tip] Mac 统一内存优势
> Apple Silicon CPU/GPU 共享内存（M4 Max 最高 128GB），无 PCIe 传输瓶颈。4B 模型 FP16 仅需 ~8GB，M4 Pro 16GB 可放下。瓶颈在计算吞吐而非显存。

---

## Resources

- [GitHub 仓库](https://github.com/fishaudio/fish-speech)
- [官方文档](https://speech.fish.audio/)
- [Fish Audio S2 技术报告](https://arxiv.org/html/2603.08823)
- [Fish Speech 初代技术报告](https://arxiv.org/html/2411.01156v1)
- [Fish Audio 官网](https://fish.audio/s2/)
- [mlx-audio (Apple Silicon TTS)](https://github.com/Blaizzy/mlx-audio)
- [macOS 支持讨论](https://github.com/fishaudio/fish-speech/issues/356)
- [HuggingFace 模型](https://huggingface.co/fishaudio/fish-speech-1.5)

---

## Changelog

| 日期 | 变更 |
|------|------|
| 2026-03-15 | 初次深度分析，含架构、训练、Apple Silicon 优化方案 |

---

*Back to [[Learning/Skills Mastery]]*
