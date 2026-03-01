#!/bin/bash
# TTS Skill - 文字转语音工具
# 使用 Fish Speech + 语音克隆生成本地有声书

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TTS_DIR="$SCRIPT_DIR/tts"

# 激活虚拟环境
source "$TTS_DIR/venv/bin/activate"

# 检查参数
if [ $# -eq 0 ]; then
    echo "用法: tts.sh <输入文件.txt|md> [输出文件.m4a]"
    echo ""
    echo "示例:"
    echo "  tts.sh article.txt              # 输出到 Daily/TTS-Output/"
    echo "  tts.sh article.txt -o book.m4a # 指定输出路径"
    echo "  tts.sh --start-server          # 启动 Fish Speech 服务器"
    exit 1
fi

# 特殊命令
if [ "$1" = "--start-server" ]; then
    echo "启动 Fish Speech 服务器..."
    cd "$TTS_DIR/fish-speech-src"
    exec python -m tools.api_server \
        --listen 127.0.0.1:8080 \
        --llama-checkpoint-path "checkpoints/openaudio-s1-mini" \
        --decoder-checkpoint-path "checkpoints/openaudio-s1-mini/codec.pth" \
        --decoder-config-name modded_dac_vq \
        --device mps
fi

# 检查服务器是否运行
if ! curl -s http://127.0.0.1:8080/ > /dev/null 2>&1; then
    echo "错误: Fish Speech 服务器未运行"
    echo "请先运行: tts.sh --start-server"
    exit 1
fi

# 处理输出路径
if [ "$2" = "-o" ] && [ -n "$3" ]; then
    OUTPUT="$3"
else
    # 默认输出到 Obsidian vault
    OUTPUT=""
fi

# 运行 TTS
cd "$TTS_DIR"
python tts_pipeline.py "$1" ${OUTPUT:+-o "$OUTPUT"}
