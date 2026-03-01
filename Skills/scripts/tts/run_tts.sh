#!/bin/bash
#
# TTS 入口脚本
# 用法:
#   ./run_tts.sh input.md              # 处理文件
#   ./run_tts.sh input.md -o out.m4a   # 指定输出
#   ./run_tts.sh --clipboard           # 从剪贴板读取
#

set -e

# 脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Obsidian vault 根目录（脚本上三级）
VAULT_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

# Python 路径（优先使用 venv）
if [ -f "$SCRIPT_DIR/venv/bin/python" ]; then
    PYTHON="$SCRIPT_DIR/venv/bin/python"
elif command -v python3 &> /dev/null; then
    PYTHON="python3"
else
    echo "错误: 未找到 Python3"
    exit 1
fi

# 检查依赖
check_dependencies() {
    local missing=()

    # 检查 Python 包
    if ! $PYTHON -c "import msgpack" 2>/dev/null; then
        missing+=("msgpack")
    fi
    if ! $PYTHON -c "import httpx" 2>/dev/null; then
        missing+=("httpx")
    fi
    if ! $PYTHON -c "import yaml" 2>/dev/null; then
        missing+=("pyyaml")
    fi

    # 检查 ffmpeg
    if ! command -v ffmpeg &> /dev/null; then
        echo "错误: ffmpeg 未安装"
        echo "安装: brew install ffmpeg"
        exit 1
    fi

    if [ ${#missing[@]} -gt 0 ]; then
        echo "缺少 Python 依赖: ${missing[*]}"
        echo "安装: pip install ${missing[*]}"
        exit 1
    fi
}

# 检查 Fish Speech 服务
check_fish_speech() {
    local endpoint
    endpoint=$(grep -A1 "fish_speech:" "$SCRIPT_DIR/config.yaml" | grep "endpoint" | awk -F'"' '{print $2}')

    if [ -z "$endpoint" ]; then
        endpoint="http://127.0.0.1:8080/v1/tts"
    fi

    # 尝试连接
    if ! curl -s --connect-timeout 2 "${endpoint%/v1/tts}/health" > /dev/null 2>&1; then
        echo "警告: Fish Speech 服务可能未运行"
        echo "端点: $endpoint"
        echo ""
        echo "启动服务:"
        echo "  docker start fish-speech"
        echo "或:"
        echo "  docker run -d --name fish-speech -p 8080:8080 fishaudio/fish-speech:latest"
        echo ""
        read -p "是否继续? [y/N] " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

# 显示帮助
show_help() {
    cat << EOF
TTS 文字转语音工具 (Fish Speech)

用法:
  $(basename "$0") <input_file>          处理文件 (.md 或 .txt)
  $(basename "$0") --clipboard           从剪贴板读取
  $(basename "$0") -h, --help            显示帮助

选项:
  -o, --output FILE    指定输出文件路径
  -c, --config FILE    指定配置文件路径
  -v, --verbose        显示详细日志
  --clipboard          从剪贴板读取文本

示例:
  $(basename "$0") ~/Documents/article.md
  $(basename "$0") ~/Documents/novel.txt -o ~/Music/novel.m4a
  $(basename "$0") --clipboard

输出:
  默认输出到: $VAULT_ROOT/Daily/TTS-Output/
  文件名格式: YYYY-MM-DD-<原文件名>.m4a

配置:
  配置文件: $SCRIPT_DIR/config.yaml
  参考音频: $SCRIPT_DIR/voices/narrator-male/
EOF
}

# 主函数
main() {
    # 解析参数
    local input=""
    local output=""
    local config=""
    local verbose=""
    local clipboard=""

    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -o|--output)
                output="$2"
                shift 2
                ;;
            -c|--config)
                config="$2"
                shift 2
                ;;
            -v|--verbose)
                verbose="-v"
                shift
                ;;
            --clipboard)
                clipboard="--clipboard"
                shift
                ;;
            -*)
                echo "未知选项: $1"
                show_help
                exit 1
                ;;
            *)
                input="$1"
                shift
                ;;
        esac
    done

    # 检查参数
    if [ -z "$input" ] && [ -z "$clipboard" ]; then
        show_help
        exit 1
    fi

    # 检查依赖
    check_dependencies

    # 检查服务
    check_fish_speech

    # 构建命令
    local cmd=("$PYTHON" "$SCRIPT_DIR/tts_pipeline.py")

    if [ -n "$input" ]; then
        # 处理相对路径
        if [[ ! "$input" = /* ]]; then
            input="$(pwd)/$input"
        fi
        cmd+=("$input")
    fi

    if [ -n "$clipboard" ]; then
        cmd+=("$clipboard")
    fi

    if [ -n "$output" ]; then
        cmd+=("-o" "$output")
    fi

    if [ -n "$config" ]; then
        cmd+=("-c" "$config")
    fi

    if [ -n "$verbose" ]; then
        cmd+=("$verbose")
    fi

    cmd+=("--vault" "$VAULT_ROOT")

    # 执行
    echo "=== TTS 文字转语音 ==="
    echo ""
    "${cmd[@]}"
}

main "$@"
