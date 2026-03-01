#!/usr/bin/env python3
"""
TTS 主流水线

功能：
1. 读取配置
2. 文本预处理和分段
3. 调用 Fish Speech API 生成音频
4. 拼接输出最终文件
"""

import argparse
import logging
import shutil
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import List, Optional, Tuple

import httpx
import ormsgpack
import yaml

from text_processor import process_file, preprocess_text, smart_segment
from audio_merger import merge_audio_files

# 日志配置
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def load_config(config_path: Optional[str] = None) -> dict:
    """加载配置文件"""
    if config_path is None:
        config_path = Path(__file__).parent / 'config.yaml'
    else:
        config_path = Path(config_path)

    if not config_path.exists():
        raise FileNotFoundError(f"配置文件不存在: {config_path}")

    with open(config_path, 'r', encoding='utf-8') as f:
        return yaml.safe_load(f)


def generate_segment_audio(
    text: str,
    config: dict,
    output_path: Path
) -> bool:
    """
    调用 Fish Speech API 生成单段音频

    使用 ormsgpack 格式发送请求（Fish Speech S1-mini 要求）
    """
    fish_config = config['fish_speech']

    # 构建请求参数（兼容 Fish Speech S1-mini）
    payload = {
        "text": text,
        "reference_id": fish_config.get('reference_id'),
        "references": [],  # 空列表，使用 reference_id
        "format": "wav",
        "chunk_length": fish_config.get('chunk_length', 300),
        "max_new_tokens": fish_config.get('max_new_tokens', 1024),
        "top_p": fish_config.get('top_p', 0.8),
        "repetition_penalty": fish_config.get('repetition_penalty', 1.1),
        "temperature": fish_config.get('temperature', 0.8),
        "streaming": False,
        "use_memory_cache": fish_config.get('use_memory_cache', 'on'),
        "seed": None,
    }

    try:
        response = httpx.post(
            fish_config['endpoint'],
            content=ormsgpack.packb(payload),
            headers={"Content-Type": "application/msgpack"},
            timeout=fish_config.get('timeout', 180),
        )

        if response.status_code == 200:
            output_path.write_bytes(response.content)
            return True
        else:
            logger.error(f"API 错误: {response.status_code} - {response.text}")
            return False

    except httpx.TimeoutException:
        logger.error(f"请求超时: {text[:30]}...")
        return False
    except Exception as e:
        logger.error(f"生成失败: {e}")
        return False


def generate_all_segments(
    segments: List[str],
    config: dict,
    temp_dir: Path
) -> Tuple[List[Path], List[int]]:
    """
    生成所有段落的音频

    返回：(成功的音频文件列表, 失败的段落索引列表)
    """
    audio_files = []
    failed_segments = []

    retry_config = config.get('retry', {})
    max_retries = retry_config.get('max_retries', 1)
    retry_delay = retry_config.get('retry_delay', 2)

    total = len(segments)

    for i, text in enumerate(segments):
        segment_file = temp_dir / f"segment_{i:04d}.wav"
        logger.info(f"生成段落 [{i + 1}/{total}] ({len(text)}字)")

        success = False
        for attempt in range(max_retries + 1):
            if attempt > 0:
                logger.info(f"重试第 {attempt} 次...")
                time.sleep(retry_delay)

            if generate_segment_audio(text, config, segment_file):
                success = True
                break

        if success:
            audio_files.append(segment_file)
            logger.info(f"  ✓ 完成")
        else:
            failed_segments.append(i)
            logger.warning(f"  ✗ 失败（段落 {i + 1}）")
            # 创建占位文件以保持顺序
            audio_files.append(None)

    return audio_files, failed_segments


def get_output_filename(input_path: Optional[Path], config: dict) -> str:
    """生成输出文件名"""
    date_str = datetime.now().strftime('%Y-%m-%d')

    if input_path:
        # 从输入文件名提取标题
        title = input_path.stem
    else:
        title = "clipboard"

    output_format = config.get('audio', {}).get('output_format', 'm4a')
    return f"{date_str}-{title}.{output_format}"


def run_pipeline(
    input_path: Optional[str] = None,
    input_text: Optional[str] = None,
    output_path: Optional[str] = None,
    config_path: Optional[str] = None,
    vault_root: Optional[str] = None
) -> dict:
    """
    运行完整的 TTS 流水线

    参数：
    - input_path: 输入文件路径（.txt 或 .md）
    - input_text: 直接输入的文本（与 input_path 二选一）
    - output_path: 输出文件路径（可选，默认自动生成）
    - config_path: 配置文件路径（可选）
    - vault_root: Obsidian vault 根目录（可选）

    返回：
    - 结果字典，包含输出路径、统计信息等
    """
    start_time = time.time()

    # 加载配置
    config = load_config(config_path)
    logger.info("配置加载完成")

    # 确定 vault 根目录
    if vault_root:
        vault_root = Path(vault_root)
    else:
        # 默认使用脚本所在目录的上三级
        vault_root = Path(__file__).parent.parent.parent.parent

    # 准备临时目录
    temp_dir = Path(config.get('output', {}).get('temp_dir', '/tmp/tts-segments'))
    temp_dir.mkdir(parents=True, exist_ok=True)

    # 清理旧的临时文件
    for f in temp_dir.glob('segment_*.wav'):
        f.unlink()

    # 获取文本并分段
    if input_path:
        input_path = Path(input_path)
        logger.info(f"处理文件: {input_path}")
        segments = process_file(str(input_path), config)
    elif input_text:
        logger.info("处理输入文本")
        processed = preprocess_text(input_text)
        seg_config = config.get('segmentation', {})
        segments = smart_segment(
            processed,
            min_chars=seg_config.get('min_chars', 180),
            max_chars=seg_config.get('max_chars', 320)
        )
    else:
        raise ValueError("必须提供 input_path 或 input_text")

    total_chars = sum(len(s) for s in segments)
    logger.info(f"文本分段完成: {len(segments)} 段, 共 {total_chars} 字")

    # 生成所有段落音频
    audio_files, failed_segments = generate_all_segments(segments, config, temp_dir)

    # 过滤掉失败的段落
    valid_audio_files = [f for f in audio_files if f is not None]

    if not valid_audio_files:
        raise RuntimeError("所有段落生成失败，无法生成输出")

    # 确定输出路径
    if output_path:
        final_output = Path(output_path)
    else:
        output_dir = vault_root / config.get('output', {}).get('dir', 'Daily/TTS-Output')
        output_dir.mkdir(parents=True, exist_ok=True)
        filename = get_output_filename(
            Path(input_path) if input_path else None,
            config
        )
        final_output = output_dir / filename

    # 拼接音频
    logger.info("拼接音频...")
    audio_config = config.get('audio', {})
    merge_audio_files(
        audio_files=valid_audio_files,
        output_path=final_output,
        crossfade_ms=audio_config.get('crossfade_ms', 0),
        silence_between_ms=audio_config.get('silence_between_ms', 1000),
        bitrate=audio_config.get('bitrate', '128k')
    )

    # 清理临时文件
    shutil.rmtree(temp_dir, ignore_errors=True)

    elapsed_time = time.time() - start_time

    # 生成日志文件
    log_path = final_output.with_suffix('.log')
    log_content = [
        f"TTS 生成日志",
        f"生成时间: {datetime.now().isoformat()}",
        f"输入: {input_path or '剪贴板'}",
        f"输出: {final_output}",
        f"",
        f"统计:",
        f"  总字数: {total_chars}",
        f"  总段数: {len(segments)}",
        f"  成功: {len(valid_audio_files)}",
        f"  失败: {len(failed_segments)}",
        f"  耗时: {elapsed_time:.1f} 秒",
        f"",
    ]

    if failed_segments:
        log_content.append("失败段落:")
        for idx in failed_segments:
            log_content.append(f"  段落 {idx + 1}: {segments[idx][:50]}...")

    log_path.write_text('\n'.join(log_content), encoding='utf-8')

    result = {
        'output_path': str(final_output),
        'log_path': str(log_path),
        'total_chars': total_chars,
        'total_segments': len(segments),
        'success_segments': len(valid_audio_files),
        'failed_segments': failed_segments,
        'elapsed_time': elapsed_time
    }

    logger.info(f"完成! 输出: {final_output}")
    logger.info(f"耗时: {elapsed_time:.1f} 秒")

    if failed_segments:
        logger.warning(f"有 {len(failed_segments)} 个段落生成失败，详见日志: {log_path}")

    return result


def main():
    """命令行入口"""
    parser = argparse.ArgumentParser(
        description='中文长文本转语音工具',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
  %(prog)s input.md                    # 处理 markdown 文件
  %(prog)s input.txt -o output.m4a     # 指定输出路径
  %(prog)s --clipboard                 # 从剪贴板读取
        """
    )

    parser.add_argument(
        'input',
        nargs='?',
        help='输入文件路径 (.txt 或 .md)'
    )

    parser.add_argument(
        '-o', '--output',
        help='输出文件路径'
    )

    parser.add_argument(
        '-c', '--config',
        help='配置文件路径'
    )

    parser.add_argument(
        '--clipboard',
        action='store_true',
        help='从剪贴板读取文本'
    )

    parser.add_argument(
        '--vault',
        help='Obsidian vault 根目录'
    )

    parser.add_argument(
        '-v', '--verbose',
        action='store_true',
        help='显示详细日志'
    )

    args = parser.parse_args()

    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)

    input_text = None

    if args.clipboard:
        # 从剪贴板读取
        try:
            import subprocess
            result = subprocess.run(
                ['pbpaste'],
                capture_output=True,
                text=True,
                check=True
            )
            input_text = result.stdout
            if not input_text.strip():
                print("错误: 剪贴板为空", file=sys.stderr)
                sys.exit(1)
        except Exception as e:
            print(f"错误: 无法读取剪贴板 - {e}", file=sys.stderr)
            sys.exit(1)
    elif not args.input:
        parser.print_help()
        sys.exit(1)

    try:
        result = run_pipeline(
            input_path=args.input,
            input_text=input_text,
            output_path=args.output,
            config_path=args.config,
            vault_root=args.vault
        )

        print(f"\n✓ 生成完成!")
        print(f"  输出: {result['output_path']}")
        print(f"  字数: {result['total_chars']}")
        print(f"  段数: {result['total_segments']}")
        print(f"  耗时: {result['elapsed_time']:.1f} 秒")

        if result['failed_segments']:
            print(f"\n⚠ 有 {len(result['failed_segments'])} 个段落生成失败")
            print(f"  详见日志: {result['log_path']}")

    except FileNotFoundError as e:
        print(f"错误: {e}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        logger.exception("运行失败")
        print(f"错误: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
