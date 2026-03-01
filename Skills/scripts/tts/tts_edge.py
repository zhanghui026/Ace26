#!/usr/bin/env python3
"""
Edge TTS 版本的语音生成模块

使用微软 Edge TTS API，支持高质量中文语音合成
"""

import asyncio
import logging
from pathlib import Path
from typing import Optional

import edge_tts

logger = logging.getLogger(__name__)

# 推荐的中文音色
VOICES = {
    "male-calm": "zh-CN-YunyangNeural",      # 沉稳男声（新闻播报风格）
    "male-passion": "zh-CN-YunjianNeural",   # 激情男声（体育/小说）
    "male-lively": "zh-CN-YunxiNeural",      # 活泼男声
    "female-warm": "zh-CN-XiaoxiaoNeural",   # 温暖女声
    "female-lively": "zh-CN-XiaoyiNeural",   # 活泼女声
}

DEFAULT_VOICE = "zh-CN-YunyangNeural"  # 沉稳男声


async def generate_audio_async(
    text: str,
    output_path: Path,
    voice: str = DEFAULT_VOICE,
    rate: str = "+0%",
    volume: str = "+0%",
) -> bool:
    """
    异步生成单段音频

    参数：
    - text: 要转换的文本
    - output_path: 输出文件路径
    - voice: 音色名称
    - rate: 语速调整（如 "+10%", "-5%"）
    - volume: 音量调整
    """
    try:
        communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
        await communicate.save(str(output_path))
        return True
    except Exception as e:
        logger.error(f"生成失败: {e}")
        return False


def generate_audio(
    text: str,
    output_path: Path,
    voice: str = DEFAULT_VOICE,
    rate: str = "+0%",
    volume: str = "+0%",
) -> bool:
    """同步版本的音频生成"""
    return asyncio.run(generate_audio_async(text, output_path, voice, rate, volume))


async def generate_segments_async(
    segments: list[str],
    output_dir: Path,
    voice: str = DEFAULT_VOICE,
    rate: str = "+0%",
) -> tuple[list[Path], list[int]]:
    """
    批量生成多个段落的音频

    返回：(成功的文件列表, 失败的段落索引)
    """
    output_dir.mkdir(parents=True, exist_ok=True)

    audio_files = []
    failed_segments = []

    total = len(segments)

    for i, text in enumerate(segments):
        output_file = output_dir / f"segment_{i:04d}.mp3"
        logger.info(f"生成段落 [{i + 1}/{total}] ({len(text)}字)")

        success = await generate_audio_async(text, output_file, voice, rate)

        if success and output_file.exists():
            audio_files.append(output_file)
            logger.info(f"  ✓ 完成")
        else:
            failed_segments.append(i)
            logger.warning(f"  ✗ 失败")
            audio_files.append(None)

    return audio_files, failed_segments


def generate_segments(
    segments: list[str],
    output_dir: Path,
    voice: str = DEFAULT_VOICE,
    rate: str = "+0%",
) -> tuple[list[Path], list[int]]:
    """同步版本的批量生成"""
    return asyncio.run(generate_segments_async(segments, output_dir, voice, rate))


if __name__ == "__main__":
    # 测试
    import sys

    logging.basicConfig(level=logging.INFO)

    test_text = "你好，这是一段测试文本。今天天气不错，适合出门散步。"
    output = Path("/tmp/test_edge_tts.mp3")

    print(f"测试文本: {test_text}")
    print(f"输出文件: {output}")
    print(f"音色: {DEFAULT_VOICE}")

    if generate_audio(test_text, output):
        print(f"✓ 生成成功! 文件大小: {output.stat().st_size / 1024:.1f} KB")
        print(f"  播放: afplay {output}")
    else:
        print("✗ 生成失败")
        sys.exit(1)
