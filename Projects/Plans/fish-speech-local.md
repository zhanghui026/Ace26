---
tags: [project, tts, ai, speech-synthesis, apple-silicon, mlx]
created: 2026-03-15
status: planning
---

# Project: Fish Speech 本地应用

**Status**: Planning
**Priority**: P1
**Created**: 2026-03-15

---

## Overview

**Goal**: 通过 mlx-audio 在 Mac 本地运行 Fish Audio S2-Pro，探索语音合成能力并构建实用工具

**Why**: 掌握 SOTA TTS 技术，为后续产品化（语音助手、内容创作、多语言配音）打下基础

**Success Criteria**:
- [ ] 本地能运行 Fish Speech 推理并生成高质量语音
- [ ] 能用参考音频克隆声音
- [ ] 能用情感标签控制语音表达
- [ ] 有一个可用的 API 服务

---

## 本机环境

| 属性 | 值 |
|------|-----|
| 机型 | MacBook Pro (Mac16,8) |
| 芯片 | Apple M4 Pro |
| 内存 | 24 GB 统一内存 |
| 磁盘可用 | ~53 GB |
| Python | 3.12.12 |
| 包管理 | conda + uv |
| ffmpeg | 7.1.1 ✅ |

> [!warning] 内存约束
> 24GB 统一内存需要 CPU/GPU 共享。S2-Pro BF16 模型 ~11GB，加载后剩余 ~13GB 给系统和推理 KV cache。可行但需关注内存压力。量化版本（INT8 ~5.5GB / INT4 ~3GB）会更从容。

---

## 技术路线选择

### ❌ 方案 A：原版 PyTorch + MPS（弃用）

原本计划 clone fish-speech 仓库用 PyTorch MPS 跑，但：
- MPS 算子不完整，大量 fallback CPU
- 不支持 `compile` 优化
- 3 步 CLI 流程繁琐
- 性能远不如原生 MLX

### ✅ 方案 B：mlx-audio（采用）

[mlx-audio v0.4.1](https://github.com/Blaizzy/mlx-audio)（2026-03-14 发布）已原生支持 Fish Audio S2-Pro：
- 专为 Apple Silicon 优化的 MLX 框架
- 一行命令即可推理
- 模型已转换为 MLX 格式：[mlx-community/fish-audio-s2-pro-bf16](https://huggingface.co/mlx-community/fish-audio-s2-pro-bf16)
- 支持量化（3-bit 到 8-bit）
- 内置 OpenAI 兼容 REST API
- 无需处理 MPS fallback 等兼容性问题

---

## Phase 1: 环境搭建与首次推理

**目标**: 5 分钟内跑通 Fish Speech

### 步骤

- [ ] **1.1 安装 mlx-audio**
  ```bash
  # 方式一：pip（推荐用 conda 环境）
  conda create -n mlx-tts python=3.12
  conda activate mlx-tts
  pip install -U mlx-audio

  # 方式二：uv（CLI 工具模式，更轻量）
  uv tool install --force mlx-audio --prerelease=allow
  ```

- [ ] **1.2 首次推理（CLI）**
  ```bash
  # 模型首次运行会自动从 HuggingFace 下载 (~11GB)
  python -m mlx_audio.tts.generate \
    --model mlx-community/fish-audio-s2-pro-bf16 \
    --text "你好，欢迎使用 Fish Speech。这是在 Mac 上原生运行的语音合成。"
  ```

- [ ] **1.3 首次推理（Python API）**
  ```python
  from mlx_audio.tts.utils import load_model
  from mlx_audio.tts.generate import generate_audio

  model = load_model("mlx-community/fish-audio-s2-pro-bf16")
  generate_audio(
      model=model,
      text="Hello, this is Fish Speech running natively on Apple Silicon!",
      file_prefix="test_output",
  )
  ```

- [ ] **1.4 验证输出**
  - 播放生成的 wav 文件确认音质
  - 记录生成耗时和 RTF
  - 用 `Activity Monitor` 观察内存峰值

---

## Phase 2: 功能探索

**目标**: 掌握声音克隆、情感控制、多语言能力

- [ ] **2.1 声音克隆**
  ```python
  generate_audio(
      model=model,
      text="这段话使用了克隆的声音",
      ref_audio="path_to_reference.wav",  # 10-30 秒清晰参考音频
      file_prefix="clone_test",
  )
  ```
  - 准备自己的参考音频（安静环境录制，10-30 秒）
  - 测试不同长度参考音频的效果差异

- [ ] **2.2 情感控制实验**
  ```python
  # 同一句话，不同情感
  texts = [
      "I can't believe you did it.",                          # 无标签
      "[excited] I can't believe you did it!",                # 兴奋
      "[whisper] I can't believe you did it.",                 # 低语
      "[sad] I can't believe you did it.",                     # 悲伤
      "[laughing] I can't believe you did it!",                # 笑着说
      "[professional broadcast tone] I can't believe you did it.", # 播音腔
  ]
  for i, text in enumerate(texts):
      generate_audio(model=model, text=text, file_prefix=f"emotion_{i}")
  ```

- [ ] **2.3 多语言测试**
  ```python
  multilingual = [
      ("zh", "今天天气真不错，我们去公园散步吧。"),
      ("en", "The weather is beautiful today, let's take a walk in the park."),
      ("ja", "今日はいい天気ですね、公園を散歩しましょう。"),
      ("ko", "오늘 날씨가 정말 좋네요, 공원에서 산책합시다."),
  ]
  for lang, text in multilingual:
      generate_audio(model=model, text=text, file_prefix=f"lang_{lang}")
  ```

- [ ] **2.4 跨语言克隆**
  - 中文参考音频 → 英文/日文输出
  - 验证音色保持度

---

## Phase 3: 性能优化

**目标**: 在 24GB 内存下优化体验

- [ ] **3.1 量化测试**
  ```bash
  # 查看是否有预量化版本
  # mlx-audio 支持 3-bit 到 8-bit 量化
  # INT8: ~5.5GB（推荐，24GB 内存最佳平衡点）
  # INT4: ~3GB（更快但质量可能下降）
  ```

- [ ] **3.2 性能基准记录**

  | 配置 | 模型大小 | 内存占用 | RTF | 首音频延迟 | 音质评价 |
  |------|---------|---------|-----|----------|---------|
  | BF16 | 11GB | ? | ? | ? | ? |
  | INT8 | ~5.5GB | ? | ? | ? | ? |
  | INT4 | ~3GB | ? | ? | ? | ? |

- [ ] **3.3 与其他 MLX TTS 模型对比**
  ```bash
  # Kokoro（82M，极轻量）
  python -m mlx_audio.tts.generate \
    --model mlx-community/Kokoro-82M-bf16 \
    --text "对比测试" --voice af_heart

  # Qwen3-TTS（阿里巴巴）
  python -m mlx_audio.tts.generate \
    --model mlx-community/Qwen3-TTS \
    --text "对比测试"
  ```

---

## Phase 4: 应用集成

**目标**: 构建实用服务

- [ ] **4.1 OpenAI 兼容 API 服务**
  ```bash
  # mlx-audio 内置 OpenAI 兼容 REST API
  # 启动后可用标准 OpenAI TTS 客户端调用
  python -m mlx_audio.server \
    --model mlx-community/fish-audio-s2-pro-bf16 \
    --port 8080
  ```

- [ ] **4.2 应用场景**（选做）
  - 播客/有声书自动生成脚本
  - Obsidian 笔记 → 语音播报 skill
  - 多语言内容配音工具
  - Claude Code skill：文本 → 语音输出

---

## Resources

- 深度分析笔记: [[Learning/fish-speech-deep-dive]]
- [mlx-audio GitHub](https://github.com/Blaizzy/mlx-audio)
- [mlx-audio PyPI](https://pypi.org/project/mlx-audio/)
- [Fish S2-Pro MLX 模型](https://huggingface.co/mlx-community/fish-audio-s2-pro-bf16)
- [Fish Speech 官方文档](https://speech.fish.audio/)
- [Fish Speech GitHub](https://github.com/fishaudio/fish-speech)
- [技术报告](https://arxiv.org/html/2603.08823)

---

## Notes & Decisions

- **选择 mlx-audio 而非原版 PyTorch**：原生 MLX 优化 >> PyTorch MPS fallback，且 v0.4.1 刚发布支持 Fish S2-Pro
- **24GB 内存策略**：BF16 (11GB) 可行但紧张，优先尝试 BF16，如果内存压力大则切 INT8
- **磁盘空间**：模型 ~11GB + 环境 ~2GB，53GB 可用空间充足
- **商用注意**：Fish Audio Research License，个人研究免费，商用需联系 business@fish.audio

---

## Blockers & Dependencies

- [x] ~~确认 Mac 机型和内存大小~~ → M4 Pro 24GB ✅
- [ ] HuggingFace 模型下载速度（国内可能需要镜像或代理）
- [ ] 24GB 内存下 BF16 模型是否稳定（需实测）

---

**Last Updated**: 2026-03-15
