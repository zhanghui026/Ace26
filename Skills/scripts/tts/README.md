# TTS Skill - 文字转语音工具

使用 Fish Speech S1-mini + 语音克隆，将中文文本转换为自然流畅的有声书音频。

## 快速开始

### 1. 启动服务器（首次使用或重启后）

```bash
cd ~/2026/Skills/scripts
./tts.sh --start-server
```

保持此终端窗口运行，服务器会在 `http://127.0.0.1:8080` 监听。

### 2. 生成有声书（另开终端）

```bash
cd ~/2026/Skills/scripts
./tts.sh 文章.txt
```

输出默认保存到 `~/2026/Daily/TTS-Output/` 目录。

## 高级用法

### 指定输出路径

```bash
./tts.sh 文章.txt -o ~/Desktop/audiobook.m4a
```

### 更换参考音色

1. 准备 3-10 秒的清晰音频（.wav）
2. 准备对应的文本标注（.lab）
3. 放入 `tts/fish-speech-src/references/<音色名>/` 目录
4. 编辑 `tts/config.yaml`，修改 `reference_id`

### 调整参数

编辑 `tts/config.yaml`：

```yaml
# 语速控制（通过分段长度调整）
segmentation:
  min_chars: 50    # 最小字数/段
  max_chars: 100   # 最大字数/段

# 段间停顿
audio:
  silence_between_ms: 500  # 毫秒

# 音频质量
  bitrate: "128k"          # 比特率
```

## 性能基准（Mac M1/M2 MPS）

| 项目 | 数值 |
|------|------|
| 语速 | ~4.9 字/秒 |
| 生成速度 | ~1.3x 实时（1分钟音频需 1.3分钟生成）|
| 10,000 字 | 约 34 分钟音频，45 分钟生成 |

## 目录结构

```
tts/
├── tts.sh                    # 主入口脚本
├── tts_pipeline.py           # 流水线
├── config.yaml               # 配置文件
├── text_processor.py         # 文本预处理
├── audio_merger.py           # 音频拼接
├── fish-speech-src/          # Fish Speech 源码
│   ├── checkpoints/          # 模型文件（3.3GB）
│   └── references/           # 参考音色
│       └── narrator-male/    # 沉稳男声
└── venv/                     # Python 虚拟环境
```

## 故障排除

**服务器未运行**
```bash
./tts.sh --start-server
```

**声音不对**
- 检查 `config.yaml` 中的 `reference_id`
- 确保参考音频清晰、无背景音乐

**生成失败**
- 确保服务器正在运行
- 检查输入文件编码（需 UTF-8）
